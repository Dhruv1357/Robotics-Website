import { NextResponse, type NextRequest } from "next/server";
import {
  OIDC_TX_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  SESSION_EXPIRY_SECONDS,
} from "@/lib/constants";
import {
  exchangeOidcCodeAndVerify,
  verifyOidcTransactionCookie,
} from "@/lib/auth/oidc";
import { AppError, UnauthorizedError } from "@/lib/errors";
import { authenticateVerifiedIdentity } from "@/services/auth.service";

function redirectWithAuthError(request: NextRequest, message: string) {
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("authError", message);
  const response = NextResponse.redirect(loginUrl);
  response.cookies.delete(OIDC_TX_COOKIE_NAME);
  return response;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const providerError = searchParams.get("error");
  if (providerError) {
    return redirectWithAuthError(
      request,
      "College SSO sign-in was cancelled or denied."
    );
  }

  const code = searchParams.get("code")?.trim() || "";
  const state = searchParams.get("state")?.trim() || "";
  const txCookie = request.cookies.get(OIDC_TX_COOKIE_NAME)?.value;

  if (!code || !state || !txCookie) {
    return redirectWithAuthError(
      request,
      "Missing or expired authentication state. Please try signing in again."
    );
  }

  try {
    const tx = await verifyOidcTransactionCookie(txCookie);
    const identity = await exchangeOidcCodeAndVerify({ code, state, tx });

    const { sessionToken } = await authenticateVerifiedIdentity(identity, {
      ipAddress:
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null,
      userAgent: request.headers.get("user-agent") || null,
    });

    const response = NextResponse.redirect(new URL("/dashboard", request.url));
    response.cookies.delete(OIDC_TX_COOKIE_NAME);
    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_EXPIRY_SECONDS,
    });

    return response;
  } catch (error) {
    const message =
      error instanceof AppError
        ? error.message
        : error instanceof UnauthorizedError
          ? error.message
          : "Unable to complete college SSO sign-in.";
    return redirectWithAuthError(request, message);
  }
}
