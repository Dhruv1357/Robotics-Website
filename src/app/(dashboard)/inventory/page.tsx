import type { Metadata } from "next";
import { hasMinRole } from "@/lib/auth/rbac";
import { requirePageSession } from "@/lib/auth/session";
import { listCategories } from "@/services/category.service";
import { listEquipment } from "@/services/equipment.service";
import { EquipmentCatalogClient } from "@/components/inventory/EquipmentCatalogClient";

export const metadata: Metadata = {
  title: "Equipment Catalog",
};

export const dynamic = "force-dynamic";

export default async function InventoryPage() {
  const user = await requirePageSession("member");
  const canManage = hasMinRole(user.role, "coordinator");

  const [equipment, categories] = await Promise.all([
    listEquipment({ includeInactive: canManage }),
    listCategories({ includeInactive: canManage }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-foreground"
        >
          Equipment Catalog
        </h1>
        <p className="mt-1 text-sm text-muted">
          Browse robotics equipment, tracking modes, and stock verification
          status.
        </p>
      </div>

      <EquipmentCatalogClient
        initialEquipment={equipment}
        categories={categories}
        canManage={canManage}
      />
    </div>
  );
}
