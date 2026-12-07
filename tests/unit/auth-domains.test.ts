import { describe, expect, it } from "vitest";
import {
  extractEmailDomain,
  isEmailDomainAllowed,
  normalizeDomain,
  parseAllowedDomainsEnv,
} from "@/lib/auth/domains";

describe("College Email Domain Validation", () => {
  it("normalizes domains by trimming, lowercasing, and stripping leading @", () => {
    expect(normalizeDomain("  @College.EDU ")).toBe("college.edu");
    expect(normalizeDomain("Robotics.Ac.In")).toBe("robotics.ac.in");
  });

  it("extracts domain safely from valid email addresses", () => {
    expect(extractEmailDomain("Student@College.Edu")).toBe("college.edu");
    expect(extractEmailDomain("invalid-email")).toBeNull();
    expect(extractEmailDomain("@college.edu")).toBeNull();
    expect(extractEmailDomain("student@")).toBeNull();
  });

  it("parses comma-separated env domains into a deduplicated normalized list", () => {
    expect(
      parseAllowedDomainsEnv(" @College.edu , uni.ac.in, college.edu , ")
    ).toEqual(["college.edu", "uni.ac.in"]);
    expect(parseAllowedDomainsEnv(undefined)).toEqual([]);
  });

  it("fails closed when allowedDomains is empty", () => {
    expect(isEmailDomainAllowed("student@college.edu", [])).toBe(false);
  });

  it("allows matching institutional domains and rejects unapproved domains", () => {
    const allowed = ["college.edu", "eng.college.edu"];
    expect(isEmailDomainAllowed("alice@college.edu", allowed)).toBe(true);
    expect(isEmailDomainAllowed("BOB@ENG.COLLEGE.EDU", allowed)).toBe(true);
    expect(isEmailDomainAllowed("attacker@gmail.com", allowed)).toBe(false);
    expect(isEmailDomainAllowed("spoof@notcollege.edu", allowed)).toBe(false);
  });
});
