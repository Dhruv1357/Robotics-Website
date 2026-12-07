import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function MembersDirectoryPage() {
  await requirePageSession("coordinator");
  return (
    <PhasePlaceholder
      title="Members Directory"
      phase="Phase 2"
      description="Coordinator and administrator view of registered members and borrowing history."
    />
  );
}
