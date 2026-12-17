import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { revokeSessionByToken } from "@/lib/auth/session";
import { toErrorResponse } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);

    const rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (rawToken) {
      await revokeSessionByToken(rawToken);
    }

    const response = NextResponse.json({ success: true }, { status: 200 });
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return response;
  } catch (error) {
    return toErrorResponse(error);
  }
}
