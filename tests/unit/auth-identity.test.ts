import { beforeEach, describe, expect, it, vi } from "vitest";
import { authenticateVerifiedIdentity, getAuthSettings } from "@/services/auth.service";

const db = vi.hoisted(() => ({
  systemSetting: { findUnique: vi.fn() },
  user: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
}));
const createSession = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/prisma", () => ({ getPrisma: () => db, isDatabaseConfigured: () => true }));
vi.mock("@/lib/auth/session", () => ({ createUserSession: createSession, mapPrismaRole: vi.fn(), mapPrismaStatus: vi.fn() }));
const identity = { subject: "subject-1", email: "student@pwioi.com", emailVerified: true, fullName: "Test Student" };

beforeEach(() => {
  vi.resetAllMocks();
  db.systemSetting.findUnique.mockResolvedValue({ value: { allowedEmailDomains: ["pwioi.com"], requireEmailVerification: false } });
});

describe("Verified identity and domain policy", () => {
  it("requires verified email even when a legacy setting says otherwise", async () => {
    await expect(authenticateVerifiedIdentity({ ...identity, emailVerified: false })).rejects.toThrow("verify your college email");
    expect(createSession).not.toHaveBeenCalled();
  });

  it("refuses another OIDC subject for an already bound email", async () => {
    db.user.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: "user-1", email: identity.email, oidcSubject: "other-subject", role: "ADMIN" });
    await expect(authenticateVerifiedIdentity(identity)).rejects.toThrow("does not match the existing account");
    expect(db.user.update).not.toHaveBeenCalled();
    expect(createSession).not.toHaveBeenCalled();
  });

  it("preserves an explicitly empty saved domain list", async () => {
    vi.stubEnv("ALLOWED_EMAIL_DOMAINS", "pwioi.com");
    try {
      db.systemSetting.findUnique.mockResolvedValue({ value: { allowedEmailDomains: [] } });
      expect(await getAuthSettings()).toEqual({ allowedEmailDomains: [], requireEmailVerification: true });
    } finally { vi.unstubAllEnvs(); }
  });

  it("does not widen the allowed domain policy if the database read fails", async () => {
    vi.stubEnv("ALLOWED_EMAIL_DOMAINS", "pwioi.com");
    try {
      db.systemSetting.findUnique.mockRejectedValue(new Error("Database unavailable"));
      expect(await getAuthSettings()).toEqual({ allowedEmailDomains: [], requireEmailVerification: true });
    } finally { vi.unstubAllEnvs(); }
  });
});
