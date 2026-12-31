import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PublicDashboardPreview, PUBLIC_PREVIEW_VIEWS } from "@/components/dashboard/PublicDashboardPreview";

describe("public dashboard design preview", () => {
  it("renders a data-free, explicitly read-only preview and all three role choices", () => {
    const html = renderToStaticMarkup(<PublicDashboardPreview labName="Robotics Lab" />);
    expect(html).toContain("No sign-in");
    expect(html).toContain("Design preview only");
    expect(html).toContain("Operations overview");
    expect(html).toContain("Member");
    expect(html).toContain("Coordinator");
    expect(html).toContain("Administrator");
    expect(html).toContain("Not live data");
    expect(html).not.toContain("href=");
    expect(html).not.toContain('action=');
  });

  it("matches role-specific design labels without revealing private records or granting roles", () => {
    expect(PUBLIC_PREVIEW_VIEWS.member.actions.map(item => item.label)).toEqual(["Browse equipment", "View storage"]);
    expect(PUBLIC_PREVIEW_VIEWS.coordinator.actions.map(item => item.label)).toEqual(["Manage equipment", "Manage storage"]);
    expect(PUBLIC_PREVIEW_VIEWS.admin.actions.map(item => item.label)).toEqual(["Manage categories", "Users & roles"]);
    for (const view of Object.values(PUBLIC_PREVIEW_VIEWS)) {
      expect(view.metrics.every(item => !("value" in item))).toBe(true);
      expect(view.nav.every(item => !("href" in item))).toBe(true);
    }
  });
});
