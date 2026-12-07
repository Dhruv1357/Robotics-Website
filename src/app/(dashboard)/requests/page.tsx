import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function RequestsPage() {
  await requirePageSession("member");
  return (
    <PhasePlaceholder
      title="Equipment Requests"
      phase="Phase 4"
      description="Submit equipment requests and process coordinator Approve & Issue actions."
    />
  );
}
