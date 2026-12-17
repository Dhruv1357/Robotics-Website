import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function InventoryHistoryPage() {
  await requirePageSession("coordinator");
  return (
    <PhasePlaceholder
      title="Inventory History"
      phase="Phase 3"
      description="Append-only inventory transaction ledger, stock adjustments, box transfers, and discrepancy audit trails."
    />
  );
}
