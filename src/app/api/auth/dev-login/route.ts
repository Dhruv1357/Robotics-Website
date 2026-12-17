import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, SESSION_EXPIRY_SECONDS } from "@/lib/constants";
import { assertDevAuthEnabled } from "@/lib/auth/dev-auth";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { devLoginSchema } from "@/schemas/auth";
import { authenticateVerifiedIdentity } from "@/services/auth.service";

export async function POST(request: NextRequest) {
  try {
    assertDevAuthEnabled();
    assertSameOrigin(request);

    const body = await request.json().catch(() => null);
    const parsed = devLoginSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid development sign-in input.",
        parsed.error.flatten()
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const { sessionToken, user } = await authenticateVerifiedIdentity(
      {
        subject: `dev:${email}`,
        email,
        emailVerified: true,
        fullName: parsed.data.fullName || email.split("@")[0] || "Dev Member",
        studentId: parsed.data.studentId ?? null,
      },
      {
        ipAddress:
          request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
        userAgent: request.headers.get("user-agent") || null,
      },
      {
        fullName: parsed.data.fullName,
        studentId: parsed.data.studentId,
        department: parsed.data.department,
        academicYear: parsed.data.academicYear,
      }
    );

    const response = NextResponse.json({ user }, { status: 200 });
    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_EXPIRY_SECONDS,
    });
    return response;
  } catch (error) {
    return toErrorResponse(error);
  }
}
