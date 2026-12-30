import crypto from "node:crypto";
import { createRemoteJWKSet, jwtVerify, SignJWT } from "jose";
import { ConfigurationError, UnauthorizedError } from "@/lib/errors";
import { OIDC_TX_EXPIRY_SECONDS } from "@/lib/constants";
import type { OidcIdentity } from "@/types/domain";

if (typeof window !== "undefined") {
  throw new Error("OIDC server helpers must never be imported in client code.");
}

export interface OidcConfig {
  issuer: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  scopes: string;
}

export interface OidcDiscoveryMetadata {
  issuer: string;
  authorization_endpoint: string;
  token_endpoint: string;
  jwks_uri: string;
  userinfo_endpoint?: string;
}

export interface OidcTransactionState {
  state: string;
  nonce: string;
  codeVerifier: string;
}

interface CachedDiscovery {
  metadata: OidcDiscoveryMetadata;
  fetchedAt: number;
}

const discoveryCache = new Map<string, CachedDiscovery>();
const DISCOVERY_TTL_MS = 15 * 60 * 1000;

export function getOidcConfig(): OidcConfig | null {
  const issuer = process.env.OIDC_ISSUER?.trim();
  const clientId = process.env.OIDC_CLIENT_ID?.trim();
  const clientSecret = process.env.OIDC_CLIENT_SECRET?.trim();
  if (!issuer || !clientId || !clientSecret) {
    return null;
  }

  const appBaseUrl = (
    process.env.APP_BASE_URL?.trim() || "http://localhost:3000"
  ).replace(/\/$/, "");
  const redirectUri =
    process.env.OIDC_REDIRECT_URI?.trim() ||
    `${appBaseUrl}/api/auth/oidc/callback`;
  const scopes = process.env.OIDC_SCOPES?.trim() || "openid profile email";

  return {
    issuer,
    clientId,
    clientSecret,
    redirectUri,
    scopes,
  };
}

export function isOidcConfigured(): boolean {
  return getOidcConfig() !== null;
}

export function requireOidcConfig(): OidcConfig {
  const cfg = getOidcConfig();
  if (!cfg) {
    throw new ConfigurationError(
      "College OIDC SSO provider is not configured yet. Set OIDC_ISSUER, OIDC_CLIENT_ID, and OIDC_CLIENT_SECRET."
    );
  }
  return cfg;
}

function getTxSigningKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new ConfigurationError(
      "SESSION_SECRET (at least 32 characters) must be configured for OIDC state signing."
    );
  }
  return new TextEncoder().encode(secret);
}

export function generatePkcePair(): {
  codeVerifier: string;
  codeChallenge: string;
} {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");
  return { codeVerifier, codeChallenge };
}

export function generateRandomOidcValue(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export async function signOidcTransactionCookie(
  tx: OidcTransactionState
): Promise<string> {
  return new SignJWT({
    state: tx.state,
    nonce: tx.nonce,
    codeVerifier: tx.codeVerifier,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${OIDC_TX_EXPIRY_SECONDS}s`)
    .sign(getTxSigningKey());
}

export async function verifyOidcTransactionCookie(
  token: string
): Promise<OidcTransactionState> {
  try {
    const { payload } = await jwtVerify(token, getTxSigningKey(), {
      algorithms: ["HS256"],
    });
    if (
      typeof payload.state !== "string" ||
      typeof payload.nonce !== "string" ||
      typeof payload.codeVerifier !== "string"
    ) {
      throw new Error("Malformed OIDC transaction state.");
    }
    return {
      state: payload.state,
      nonce: payload.nonce,
      codeVerifier: payload.codeVerifier,
    };
  } catch {
    throw new UnauthorizedError(
      "Authentication session state expired or is invalid. Please try signing in again."
    );
  }
}

export async function discoverOidcMetadata(
  issuer: string
): Promise<OidcDiscoveryMetadata> {
  const discoveryBase = issuer.replace(/\/$/, "");
  const cached = discoveryCache.get(issuer);
  if (cached && Date.now() - cached.fetchedAt < DISCOVERY_TTL_MS) {
    return cached.metadata;
  }

  const discoveryUrl = `${discoveryBase}/.well-known/openid-configuration`;
  const response = await fetch(discoveryUrl, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new ConfigurationError(
      `Failed to fetch OIDC discovery metadata from ${discoveryUrl}.`
    );
  }

  const doc = (await response.json()) as Partial<OidcDiscoveryMetadata>;
  if (
    !doc.issuer ||
    !doc.authorization_endpoint ||
    !doc.token_endpoint ||
    !doc.jwks_uri
  ) {
    throw new ConfigurationError(
      "OIDC discovery document is missing required endpoints."
    );
  }

  if (doc.issuer !== issuer) {
    throw new ConfigurationError("OIDC discovery issuer does not match the configured issuer.");
  }

  const metadata: OidcDiscoveryMetadata = {
    issuer: doc.issuer,
    authorization_endpoint: doc.authorization_endpoint,
    token_endpoint: doc.token_endpoint,
    jwks_uri: doc.jwks_uri,
    userinfo_endpoint: doc.userinfo_endpoint,
  };

  discoveryCache.set(issuer, { metadata, fetchedAt: Date.now() });
  return metadata;
}

export async function createOidcAuthorizationRequest(): Promise<{
  authorizationUrl: string;
  txCookieValue: string;
}> {
  const config = requireOidcConfig();
  const metadata = await discoverOidcMetadata(config.issuer);

  const state = generateRandomOidcValue();
  const nonce = generateRandomOidcValue();
  const { codeVerifier, codeChallenge } = generatePkcePair();

  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: config.scopes,
    state,
    nonce,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });

  const authorizationUrl = `${metadata.authorization_endpoint}?${params.toString()}`;
  const txCookieValue = await signOidcTransactionCookie({
    state,
    nonce,
    codeVerifier,
  });

  return { authorizationUrl, txCookieValue };
}

export async function exchangeOidcCodeAndVerify(params: {
  code: string;
  state: string;
  tx: OidcTransactionState;
}): Promise<OidcIdentity> {
  if (!params.state || params.state !== params.tx.state) {
    throw new UnauthorizedError("OIDC state mismatch. Authentication aborted.");
  }

  const config = requireOidcConfig();
  const metadata = await discoverOidcMetadata(config.issuer);

  const tokenBody = new URLSearchParams({
    grant_type: "authorization_code",
    code: params.code,
    redirect_uri: config.redirectUri,
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code_verifier: params.tx.codeVerifier,
  });

  const tokenRes = await fetch(metadata.token_endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: tokenBody.toString(),
    cache: "no-store",
  });

  if (!tokenRes.ok) {
    throw new UnauthorizedError(
      "Failed to exchange authorization code with the identity provider."
    );
  }

  const tokenPayload = (await tokenRes.json()) as {
    id_token?: string;
    access_token?: string;
  };

  if (!tokenPayload.id_token) {
    throw new UnauthorizedError("Identity provider did not return an ID token.");
  }

  const jwks = createRemoteJWKSet(new URL(metadata.jwks_uri));
  let verifiedClaims: Record<string, unknown>;
  try {
    const { payload } = await jwtVerify(tokenPayload.id_token, jwks, {
      issuer: config.issuer,
      audience: config.clientId,
      requiredClaims: ["exp", "sub", "nonce"],
    });
    verifiedClaims = payload as Record<string, unknown>;
  } catch {
    throw new UnauthorizedError("ID token signature or claim verification failed.");
  }

  if (verifiedClaims.nonce !== params.tx.nonce) {
    throw new UnauthorizedError("ID token nonce mismatch.");
  }

  const subject =
    typeof verifiedClaims.sub === "string" ? verifiedClaims.sub : "";
  if (!subject) {
    throw new UnauthorizedError("ID token is missing subject identifier.");
  }

  let email =
    typeof verifiedClaims.email === "string"
      ? verifiedClaims.email.trim().toLowerCase()
      : "";
  let emailVerified = verifiedClaims.email_verified === true;
  let fullName =
    typeof verifiedClaims.name === "string" ? verifiedClaims.name.trim() : "";
  let picture =
    typeof verifiedClaims.picture === "string" ? verifiedClaims.picture : null;

  // Fallback to OIDC userinfo endpoint if email was omitted from the ID token
  if ((!email || !fullName) && metadata.userinfo_endpoint && tokenPayload.access_token) {
    const userInfoRes = await fetch(metadata.userinfo_endpoint, {
      headers: {
        Authorization: `Bearer ${tokenPayload.access_token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });
    if (userInfoRes.ok) {
      const info = (await userInfoRes.json()) as Record<string, unknown>;
      if (info.sub !== subject) {
        throw new UnauthorizedError("OIDC userinfo subject does not match the ID token.");
      }
      const infoEmail = typeof info.email === "string" ? info.email.trim().toLowerCase() : "";
      if (!email && infoEmail) {
        email = infoEmail;
      }
      if (!emailVerified && infoEmail && infoEmail === email && info.email_verified === true) {
        emailVerified = true;
      }
      if (!fullName && typeof info.name === "string") {
        fullName = info.name.trim();
      }
      if (!picture && typeof info.picture === "string") {
        picture = info.picture;
      }
    }
  }

  if (!email) {
    throw new UnauthorizedError(
      "Authenticated college identity did not include an email address."
    );
  }

  return {
    subject,
    email,
    emailVerified,
    fullName: fullName || email.split("@")[0] || "Member",
    picture,
  };
}
