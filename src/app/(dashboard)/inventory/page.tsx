import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  await requirePageSession("member");
  return (
    <PhasePlaceholder
      title="Equipment Catalog"
      phase="Phase 2"
      description="Searchable equipment inventory, tracking modes, and storage box locations."
    />
  );
}
