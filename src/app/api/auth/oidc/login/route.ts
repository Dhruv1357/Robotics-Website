import { NextResponse } from "next/server";
import { OIDC_TX_COOKIE_NAME, OIDC_TX_EXPIRY_SECONDS } from "@/lib/constants";
import { createOidcAuthorizationRequest } from "@/lib/auth/oidc";
import { toErrorResponse } from "@/lib/errors";

export async function GET() {
  try {
    const { authorizationUrl, txCookieValue } =
      await createOidcAuthorizationRequest();

    const response = NextResponse.redirect(authorizationUrl);
    response.cookies.set(OIDC_TX_COOKIE_NAME, txCookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: OIDC_TX_EXPIRY_SECONDS,
    });
    return response;
  } catch (error) {
    return toErrorResponse(error);
  }
}
