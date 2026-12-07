import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requirePageSession("admin");
  return (
    <PhasePlaceholder
      title="User & Role Management"
      phase="Phase 2"
      description="Assign Member, Coordinator, and Administrator roles and manage account status."
    />
  );
}
