import { describe, expect, it } from "vitest";
import {
  canRoleAccessPath,
  getNavItemsForRole,
  getRequiredRoleForPath,
  hasAnyRole,
  hasMinRole,
} from "@/lib/auth/rbac";

describe("Role-Based Access Control (RBAC)", () => {
  it("enforces hierarchical role ordering", () => {
    expect(hasMinRole("member", "member")).toBe(true);
    expect(hasMinRole("member", "coordinator")).toBe(false);
    expect(hasMinRole("member", "admin")).toBe(false);

    expect(hasMinRole("coordinator", "member")).toBe(true);
    expect(hasMinRole("coordinator", "coordinator")).toBe(true);
    expect(hasMinRole("coordinator", "admin")).toBe(false);

    expect(hasMinRole("admin", "member")).toBe(true);
    expect(hasMinRole("admin", "coordinator")).toBe(true);
    expect(hasMinRole("admin", "admin")).toBe(true);
  });

  it("checks explicit allowed role lists", () => {
    expect(hasAnyRole("member", ["coordinator", "admin"])).toBe(false);
    expect(hasAnyRole("coordinator", ["coordinator", "admin"])).toBe(true);
    expect(hasAnyRole("admin", ["admin"])).toBe(true);
  });

  it("filters sidebar navigation items per role", () => {
    const memberLinks = getNavItemsForRole("member").map((i) => i.href);
    expect(memberLinks).toContain("/dashboard");
    expect(memberLinks).toContain("/inventory");
    expect(memberLinks).toContain("/storage");
    expect(memberLinks).toContain("/members/profile");
    expect(memberLinks).not.toContain("/members");
    expect(memberLinks).not.toContain("/inventory/history");
    expect(memberLinks).not.toContain("/reports");
    expect(memberLinks).not.toContain("/admin/categories");
    expect(memberLinks).not.toContain("/admin/users");
    expect(memberLinks).not.toContain("/admin/settings");

    const coordLinks = getNavItemsForRole("coordinator").map((i) => i.href);
    expect(coordLinks).toContain("/members");
    expect(coordLinks).toContain("/inventory/history");
    expect(coordLinks).toContain("/reports");
    expect(coordLinks).not.toContain("/admin/categories");
    expect(coordLinks).not.toContain("/admin/users");

    const adminLinks = getNavItemsForRole("admin").map((i) => i.href);
    expect(adminLinks).toContain("/admin/categories");
    expect(adminLinks).toContain("/admin/users");
    expect(adminLinks).toContain("/admin/settings");
  });

  it("protects route prefixes correctly (including /members/profile vs /members and /inventory/history vs /inventory)", () => {
    expect(getRequiredRoleForPath("/members/profile")).toBe("member");
    expect(getRequiredRoleForPath("/members")).toBe("coordinator");
    expect(getRequiredRoleForPath("/inventory")).toBe("member");
    expect(getRequiredRoleForPath("/inventory/history")).toBe("coordinator");
    expect(getRequiredRoleForPath("/admin/categories")).toBe("admin");
    expect(getRequiredRoleForPath("/admin/settings")).toBe("admin");

    expect(canRoleAccessPath("member", "/members/profile")).toBe(true);
    expect(canRoleAccessPath("member", "/members")).toBe(false);
    expect(canRoleAccessPath("member", "/inventory")).toBe(true);
    expect(canRoleAccessPath("member", "/inventory/history")).toBe(false);
    expect(canRoleAccessPath("member", "/reports")).toBe(false);
    expect(canRoleAccessPath("member", "/admin/categories")).toBe(false);
    expect(canRoleAccessPath("member", "/admin/users")).toBe(false);

    expect(canRoleAccessPath("coordinator", "/members")).toBe(true);
    expect(canRoleAccessPath("coordinator", "/inventory/history")).toBe(true);
    expect(canRoleAccessPath("coordinator", "/reports")).toBe(true);
    expect(canRoleAccessPath("coordinator", "/admin/users")).toBe(false);

    expect(canRoleAccessPath("admin", "/admin/categories")).toBe(true);
    expect(canRoleAccessPath("admin", "/admin/users")).toBe(true);
  });
});
