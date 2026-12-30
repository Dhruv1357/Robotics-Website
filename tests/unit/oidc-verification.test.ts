import { afterEach, describe, expect, it, vi } from "vitest";
import { exportJWK, generateKeyPair, SignJWT } from "jose";
import { discoverOidcMetadata, exchangeOidcCodeAndVerify } from "@/lib/auth/oidc";

const tx = { state: "test-state", nonce: "test-nonce", codeVerifier: "test-verifier" };
const clientId = "phase2-test-client";

function metadata(issuer: string) {
  return {
    issuer,
    authorization_endpoint: `${issuer}/authorize`,
    token_endpoint: `${issuer}/token`,
    jwks_uri: `${issuer}/jwks`,
    userinfo_endpoint: `${issuer}/userinfo`,
  };
}

async function mockProvider(name: string, options: { exp?: boolean; userInfo?: Record<string, unknown> } = {}) {
  const issuer = `https://${name}.example.invalid`;
  vi.stubEnv("OIDC_ISSUER", issuer);
  vi.stubEnv("OIDC_CLIENT_ID", clientId);
  vi.stubEnv("OIDC_CLIENT_SECRET", "mock-client-secret");
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const jwk = { ...await exportJWK(publicKey), kid: "mock-key", alg: "RS256" };
  let signed = new SignJWT({ nonce: tx.nonce, email: "student@pwioi.com", email_verified: false })
    .setProtectedHeader({ alg: "RS256", kid: "mock-key" })
    .setIssuer(issuer).setAudience(clientId).setSubject("student-subject").setIssuedAt();
  if (options.exp !== false) signed = signed.setExpirationTime("5m");
  const token = await signed.sign(privateKey);
  vi.stubGlobal("fetch", vi.fn(async (input: string | URL | Request) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url.endsWith("/.well-known/openid-configuration")) return Response.json(metadata(issuer));
    if (url.endsWith("/token")) return Response.json({ id_token: token, access_token: "mock-access-token" });
    if (url.endsWith("/jwks")) return Response.json({ keys: [jwk] });
    if (url.endsWith("/userinfo")) return Response.json(options.userInfo ?? { sub: "student-subject" });
    throw new Error("Unexpected mocked OIDC URL");
  }));
}

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("Provider-independent OIDC verification", () => {
  it("rejects discovery metadata for a different issuer", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Response.json(metadata("https://other.example.invalid"))));
    await expect(discoverOidcMetadata("https://configured.example.invalid")).rejects.toThrow("issuer does not match");
  });

  it("requires expiry on a signed ID token", async () => {
    await mockProvider("no-expiry", { exp: false });
    await expect(exchangeOidcCodeAndVerify({ code: "mock", state: tx.state, tx })).rejects.toThrow("claim verification failed");
  });

  it("rejects a userinfo response for another subject", async () => {
    await mockProvider("different-subject", { userInfo: { sub: "other-subject", email: "student@pwioi.com", email_verified: true } });
    await expect(exchangeOidcCodeAndVerify({ code: "mock", state: tx.state, tx })).rejects.toThrow("userinfo subject does not match");
  });

  it("does not accept verification for a different email", async () => {
    await mockProvider("different-email", { userInfo: { sub: "student-subject", email: "other@pwioi.com", email_verified: true } });
    const identity = await exchangeOidcCodeAndVerify({ code: "mock", state: tx.state, tx });
    expect(identity.email).toBe("student@pwioi.com");
    expect(identity.emailVerified).toBe(false);
  });

  it("accepts verified userinfo for the same subject and email", async () => {
    await mockProvider("matching-userinfo", { userInfo: { sub: "student-subject", email: "student@pwioi.com", email_verified: true } });
    const identity = await exchangeOidcCodeAndVerify({ code: "mock", state: tx.state, tx });
    expect(identity.emailVerified).toBe(true);
  });
});
