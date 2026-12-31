import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DashboardView } from "@/components/dashboard/DashboardView";
import type { SessionUser } from "@/types/domain";
import type { MemberDashboardData, OperationsDashboardData } from "@/services/dashboard.service";

const base: SessionUser = {
  id: "test", fullName: "Test Member", email: "test@example.test", emailVerified: true,
  role: "member", status: "active", studentId: null, photoUrl: null,
};
const member: MemberDashboardData = {
  kind: "member", myActiveBorrowings: 0, myPendingRequests: 0, myOverdueItems: 0,
  activeEquipmentCount: 0, activeStorageBoxesCount: 0, myRecentActivity: [],
};
const operations: OperationsDashboardData = {
  kind: "operations", totalEquipmentItems: 0, unverifiedEquipmentCount: 0,
  verifiedAvailableQty: 0, issuedQty: 0, pendingRequests: 0, overdueBorrowings: 0,
  activeStorageBoxes: 0, activeCategories: 0, totalUsersCount: null,
  attentionItems: [], recentActivity: [],
};

describe("role-aware dashboard presentation", () => {
  it("shows honest member empty states and only member quick access", () => {
    const html = renderToStaticMarkup(<DashboardView user={base} summary={member} />);
    expect(html).toContain("Lab inventory has not been populated yet");
    expect(html).toContain('href="/inventory"');
    expect(html).toContain('href="/storage"');
    expect(html).not.toContain('href="/admin/');
    expect(html).not.toContain("Laboratory overview");
  });
  it("keeps admin-only actions out of the coordinator dashboard", () => {
    const html = renderToStaticMarkup(<DashboardView user={{ ...base, role: "coordinator" }} summary={operations} />);
    expect(html).toContain('href="/members"');
    expect(html).toContain('href="/requests"');
    expect(html).not.toContain('href="/admin/');
    expect(html).toContain("No catalog items yet");
    expect(html).not.toContain('role="progressbar"');
  });
  it("shows admin links, real verification ratio, attention and audit details", () => {
    const summary: OperationsDashboardData = {
      ...operations, totalEquipmentItems: 4, unverifiedEquipmentCount: 1,
      verifiedAvailableQty: 7, totalUsersCount: 2,
      attentionItems: [{ id: "fixture-equipment", name: "Test equipment", categoryName: "Test category", trackingType: "QUANTITY", stockVerified: false, availableQty: 0, minStockThreshold: 0, unit: "pcs" }],
      recentActivity: [{ id: "fixture-audit", action: "EQUIPMENT_CREATED", entityType: "Equipment", entityId: "fixture-equipment", actorName: "Test Member", reason: null, createdAt: "2026-12-31T00:00:00Z" }],
    };
    const html = renderToStaticMarkup(<DashboardView user={{ ...base, role: "admin" }} summary={summary} />);
    expect(html).toContain('href="/admin/categories"');
    expect(html).toContain('href="/admin/users"');
    expect(html).toContain('aria-valuenow="75"');
    expect(html).toContain("3 of 4 types verified");
    expect(html).toContain('href="/inventory/fixture-equipment"');
    expect(html).toContain("Unverified stock");
    expect(html).toContain("EQUIPMENT_CREATED");
    expect(html).toContain("2 registered user(s)");
  });
});
