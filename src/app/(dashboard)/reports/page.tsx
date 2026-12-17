import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  await requirePageSession("coordinator");
  return (
    <PhasePlaceholder
      title="Reports & Analytics"
      phase="Phase 6"
      description="Equipment utilization analytics, CSV bulk import, and operational exports."
    />
  );
}
