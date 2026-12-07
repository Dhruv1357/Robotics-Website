import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, SESSION_EXPIRY_SECONDS } from "@/lib/constants";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { sessionExchangeSchema } from "@/schemas/auth";
import { syncUserAndCreateSession } from "@/services/auth.service";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const body = await request.json().catch(() => null);
    const parsed = sessionExchangeSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid authentication request.",
        parsed.error.flatten()
      );
    }

    const { sessionCookie, user } = await syncUserAndCreateSession(parsed.data);

    const response = NextResponse.json({ user }, { status: 200 });
    response.cookies.set(SESSION_COOKIE_NAME, sessionCookie, {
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
