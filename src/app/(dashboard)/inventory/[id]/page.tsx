import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Box, Cpu, ShieldAlert } from "lucide-react";
import { hasMinRole } from "@/lib/auth/rbac";
import { requirePageSession } from "@/lib/auth/session";
import { NotFoundError } from "@/lib/errors";
import { getEquipmentById } from "@/services/equipment.service";
import { listStorageBoxes } from "@/services/storage-box.service";
import { StockOperations } from "@/components/inventory/StockOperations";
import { AssetOperations } from "@/components/inventory/AssetOperations";
import { RoboticsArtwork } from "@/components/layout/RoboticsArtwork";
import { equipmentArtKind, equipmentArtVariant } from "@/lib/equipment-art";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Equipment Details",
};

export const dynamic = "force-dynamic";

export default async function EquipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageSession("member");
  const { id } = await params;
  const includeInactive = hasMinRole(user.role, "coordinator");

  let item;
  try {
    item = await getEquipmentById(id, includeInactive);
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  const canManageStock = includeInactive && item.isActive;
  const boxes = canManageStock ? await listStorageBoxes() : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/inventory"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Equipment Catalog</span>
          </Link>
          <h1
            tabIndex={-1}
            className="text-2xl font-bold tracking-tight text-foreground"
          >
            {item.name}
          </h1>
          <p className="text-sm text-muted">
            {item.categoryName} ·{" "}
            {item.trackingType === "QUANTITY"
              ? "Quantity-based tracking"
              : "Individual asset tracking"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!item.stockVerified ? (
            <Badge variant="warning">Unverified / Unknown Stock</Badge>
          ) : (
            <Badge variant="success">Verified Stock</Badge>
          )}
          <Badge variant={item.isActive ? "success" : "neutral"}>
            {item.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      </div>

      {!item.stockVerified ? (
        <Card className="border-warning/40 bg-warning/5">
          <CardContent className="flex items-start gap-3 py-4 text-sm">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-warning"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-foreground">
                Stock quantity has not been physically verified
              </p>
              <p className="mt-0.5 text-muted">
                This item is recorded as unknown stock rather than zero
                available stock. A coordinator can record the complete physical count or verify every registered individual asset.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Cpu className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>Catalog Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <RoboticsArtwork kind={equipmentArtKind(item.name, item.categoryName)} variant={equipmentArtVariant(item.name)} recordMark={item.id} className="robotics-art--detail" />
            <div>
              <p className="text-xs uppercase tracking-wider text-muted">
                Description
              </p>
              <p className="mt-1 text-foreground">
                {item.description || "No description provided."}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted">
                  Unit
                </p>
                <p className="mt-1 font-mono text-foreground">{item.unit}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted">
                  Low-Stock Threshold
                </p>
                <p className="mt-1 font-mono text-foreground">
                  {item.minStockThreshold}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider text-muted">
                  Image Reference
                </p>
                <p className="mt-1 break-all text-muted">
                  {item.imageRef || "—"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Inventory Breakdown</CardTitle>
            <CardDescription>
              {item.stockVerified
                ? `Verified counts (${item.unit})`
                : "Pending physical stock verification"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {item.stockVerified ? (
              <>
                <div className="flex justify-between">
                  <span className="text-muted">Total Verified</span>
                  <span className="font-mono font-semibold text-foreground">
                    {item.totalVerifiedQty}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Available</span>
                  <span className="font-mono text-success">
                    {item.availableQty}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Issued</span>
                  <span className="font-mono text-foreground">
                    {item.issuedQty}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Project Allocated</span>
                  <span className="font-mono text-foreground">
                    {item.projectAllocatedQty}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Damaged / Lost / Repair</span>
                  <span className="font-mono text-muted">
                    {item.damagedQty} / {item.lostQty} / {item.underRepairQty}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-muted">
                Unknown stock. Do not treat this item as 0 verified units or
                eligible for checkout.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {canManageStock ? item.trackingType === "QUANTITY" ? <StockOperations key={item.updatedAt} item={item} boxes={boxes} /> : <AssetOperations key={item.updatedAt} item={item} boxes={boxes} /> : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Box className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>
              {item.trackingType === "QUANTITY"
                ? "Associated Storage Locations"
                : "Registered Individual Assets"}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted">
          {item.trackingType === "QUANTITY" ? (
            item.locations.length === 0 ? (
              <p>
                No verified storage quantities recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {item.locations.map((loc) => (
                  <li
                    key={loc.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                  >
                    <div>
                      <Link
                        href={`/storage/${loc.storageBoxId}`}
                        className="font-medium text-foreground hover:text-accent hover:underline"
                      >
                        {loc.boxCode} — {loc.boxName}
                      </Link>
                      <p className="text-xs text-muted">
                        {loc.physicalLocation}
                      </p>
                    </div>
                    <Badge variant={loc.stockVerified ? "success" : "warning"}>
                      {loc.stockVerified
                        ? `${loc.quantityAvailable} ${item.unit}`
                        : "Unverified"}
                    </Badge>
                  </li>
                ))}
              </ul>
            )
          ) : item.assets.length === 0 ? (
            <p>
              No individual serialized assets registered yet.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {item.assets.map((asset) => (
                <li
                  key={asset.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <p className="font-mono font-medium text-foreground">
                      {asset.assetTag}
                    </p>
                    <p className="text-xs text-muted">
                      {asset.serialNumber || "No serial number"}
                      {asset.boxCode ? ` · ${asset.boxCode}` : ""}
                    </p>
                    {asset.notes && includeInactive ? <p className="mt-1 text-xs text-muted">{asset.notes}</p> : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={asset.condition === "DAMAGED" ? "danger" : "neutral"}>{asset.condition}</Badge>
                    <Badge variant={asset.status === "AVAILABLE" ? "success" : asset.status === "DAMAGED" || asset.status === "LOST" ? "danger" : asset.status === "UNDER_REPAIR" || asset.status === "UNVERIFIED" ? "warning" : "neutral"}>{asset.status.replaceAll("_", " ")}</Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
