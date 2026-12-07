import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  await requirePageSession("member");
  return (
    <PhasePlaceholder
      title="My Profile"
      phase="Phase 2"
      description="Manage member details, phone verification, and notification channel preferences."
    />
  );
}
