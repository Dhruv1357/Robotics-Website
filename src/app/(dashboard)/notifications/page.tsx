import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  await requirePageSession("member");
  return (
    <PhasePlaceholder
      title="Notifications"
      phase="Phase 6"
      description="Automated email and SMS reminder delivery status and history."
    />
  );
}
