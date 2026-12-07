import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function BorrowingPage() {
  await requirePageSession("member");
  return (
    <PhasePlaceholder
      title="Borrowing & Returns"
      phase="Phase 4"
      description="Active loans, project allocations, deadline extensions, and verified returns."
    />
  );
}
