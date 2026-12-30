import { describe, expect, it } from "vitest";
import { assertDevAuthEnabled, isDevAuthEnabled } from "@/lib/auth/dev-auth";
import { generatePkcePair } from "@/lib/auth/oidc";
import { hashSessionToken, mapPrismaRole } from "@/lib/auth/session";
import { ForbiddenError } from "@/lib/errors";

describe("Development Auth Isolation & OIDC/Session Primitives", () => {
  it("disables development auth in production even when ENABLE_DEV_AUTH is true", () => {
    expect(
      isDevAuthEnabled({
        NODE_ENV: "production",
        ENABLE_DEV_AUTH: "true",
      })
    ).toBe(false);

    expect(
      isDevAuthEnabled({
        NODE_ENV: "development",
        VERCEL_ENV: "production",
        ENABLE_DEV_AUTH: "true",
      })
    ).toBe(false);

    expect(() =>
      assertDevAuthEnabled({
        NODE_ENV: "production",
        ENABLE_DEV_AUTH: "true",
      })
    ).toThrow(ForbiddenError);
  });

  it("requires explicit ENABLE_DEV_AUTH=true in non-production environments", () => {
    expect(isDevAuthEnabled({ ENABLE_DEV_AUTH: "true" })).toBe(false);
    expect(isDevAuthEnabled({ NODE_ENV: "test", ENABLE_DEV_AUTH: "true" })).toBe(false);
    expect(
      isDevAuthEnabled({
        NODE_ENV: "development",
        ENABLE_DEV_AUTH: undefined,
      })
    ).toBe(false);

    expect(
      isDevAuthEnabled({
        NODE_ENV: "development",
        ENABLE_DEV_AUTH: "false",
      })
    ).toBe(false);

    expect(
      isDevAuthEnabled({
        NODE_ENV: "development",
        ENABLE_DEV_AUTH: "true",
      })
    ).toBe(true);
  });

  it("generates distinct PKCE verifier and S256 challenge", () => {
    const first = generatePkcePair();
    const second = generatePkcePair();

    expect(first.codeVerifier.length).toBeGreaterThanOrEqual(32);
    expect(first.codeChallenge).not.toBe(first.codeVerifier);
    expect(first.codeVerifier).not.toBe(second.codeVerifier);
  });

  it("hashes session tokens deterministically using SHA-256 hex", () => {
    const hashA = hashSessionToken("sample-raw-token");
    const hashB = hashSessionToken("sample-raw-token");
    const hashC = hashSessionToken("different-raw-token");

    expect(hashA).toHaveLength(64);
    expect(hashA).toBe(hashB);
    expect(hashA).not.toBe(hashC);
  });

  it("maps Prisma UserRole enums to lowercase application roles", () => {
    expect(mapPrismaRole("MEMBER")).toBe("member");
    expect(mapPrismaRole("COORDINATOR")).toBe("coordinator");
    expect(mapPrismaRole("ADMIN")).toBe("admin");
  });
});
