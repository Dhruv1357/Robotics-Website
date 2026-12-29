import type { Metadata } from "next";
import { hasMinRole } from "@/lib/auth/rbac";
import { requirePageSession } from "@/lib/auth/session";
import { listStorageBoxes } from "@/services/storage-box.service";
import { StorageBoxesClient } from "@/components/storage/StorageBoxesClient";

export const metadata: Metadata = {
  title: "Storage Boxes",
};

export const dynamic = "force-dynamic";

export default async function StoragePage() {
  const user = await requirePageSession("member");
  const canManage = hasMinRole(user.role, "coordinator");
  const boxes = await listStorageBoxes({ includeInactive: canManage });

  return (
    <div className="space-y-6">
      <div>
        <h1
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-foreground"
        >
          Storage Boxes
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage physical storage boxes, shelf locations, and quantity
          verification status.
        </p>
      </div>

      <StorageBoxesClient initialBoxes={boxes} canManage={canManage} />
    </div>
  );
}
