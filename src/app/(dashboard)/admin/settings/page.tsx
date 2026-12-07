import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requirePageSession("admin");
  return (
    <PhasePlaceholder
      title="System Settings"
      phase="Phase 2"
      description="Configure lab branding, allowed college email domains, and reminder policies."
    />
  );
}
