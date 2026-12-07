import { requirePageSession } from "@/lib/auth/session";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const dynamic = "force-dynamic";

export default async function StoragePage() {
  await requirePageSession("member");
  return (
    <PhasePlaceholder
      title="Storage Boxes"
      phase="Phase 2"
      description="Box labels, shelf/rack locations, box contents, and stock transfers."
    />
  );
}
