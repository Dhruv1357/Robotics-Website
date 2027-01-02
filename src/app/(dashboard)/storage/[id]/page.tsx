import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Box, MapPin, ShieldAlert } from "lucide-react";
import { hasMinRole } from "@/lib/auth/rbac";
import { requirePageSession } from "@/lib/auth/session";
import { NotFoundError } from "@/lib/errors";
import { getStorageBoxById } from "@/services/storage-box.service";
import { VerifyBoxForm } from "@/components/storage/VerifyBoxForm";
import { storageArtVariant } from "@/lib/equipment-art";
import { RoboticsArtwork } from "@/components/layout/RoboticsArtwork";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Storage Box Details",
};

export const dynamic = "force-dynamic";

export default async function StorageBoxDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requirePageSession("member");
  const { id } = await params;
  const includeInactive = hasMinRole(user.role, "coordinator");

  let box;
  try {
    box = await getStorageBoxById(id, includeInactive);
  } catch (error) {
    if (error instanceof NotFoundError) {
      notFound();
    }
    throw error;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/storage"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Storage Boxes</span>
          </Link>
          <h1
            tabIndex={-1}
            className="text-2xl font-bold tracking-tight text-foreground"
          >
            {box.code} — {box.name}
          </h1>
          <p className="inline-flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{box.physicalLocation}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge
            variant={
              box.quantityVerificationStatus === "VERIFIED"
                ? "success"
                : "warning"
            }
          >
            {box.quantityVerificationStatus === "VERIFIED"
              ? "Quantities Verified"
              : "Quantities Unverified"}
          </Badge>
          <Badge variant={box.isActive ? "success" : "neutral"}>
            {box.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      </div>

      {box.quantityVerificationStatus !== "VERIFIED" ? (
        <Card className="border-warning/40 bg-warning/5">
          <CardContent className="flex items-start gap-3 py-4 text-sm">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0 text-warning"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-foreground">
                Whole-box contents have not been verified
              </p>
              <p className="mt-0.5 text-muted">
                Verified item counts below are real recorded counts; the entire box has not been certified. Open an equipment item to verify or transfer its stock.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Box className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>Box Metadata</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-2">
          <RoboticsArtwork kind="storage" variant={storageArtVariant(box.name, box.code)} recordMark={box.code} className="robotics-art--detail sm:col-span-2" />
          <div>
            <p className="text-xs uppercase tracking-wider text-muted">
              Description
            </p>
            <p className="mt-1 text-foreground">
              {box.description || "No description provided."}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted">Notes</p>
            <p className="mt-1 text-foreground">{box.notes || "—"}</p>
          </div>
        </CardContent>
      </Card>

      {includeInactive && box.isActive && box.quantityVerificationStatus !== "VERIFIED" ? <VerifyBoxForm key={box.updatedAt} box={box} /> : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quantity-Based Contents</CardTitle>
            <CardDescription>
              Bulk equipment stock locations linked to this box
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted">
            {box.locations.length === 0 ? (
              <p>
                No bulk stock locations assigned yet. Record a count from the equipment details page.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {box.locations.map((loc) => (
                  <li
                    key={loc.id}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <Link
                      href={`/inventory/${loc.equipmentId}`}
                      className="font-medium text-foreground hover:text-accent hover:underline"
                    >
                      {loc.equipmentName}
                    </Link>
                    <Badge variant={loc.stockVerified ? "success" : "warning"}>
                      {loc.stockVerified
                        ? `${loc.quantityAvailable} ${loc.unit}`
                        : "Unverified"}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Individual Assets</CardTitle>
            <CardDescription>
              Serialized assets physically assigned to this box
            </CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted">
            {box.assets.length === 0 ? (
              <p>No serialized assets placed in this box yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {box.assets.map((asset) => (
                  <li
                    key={asset.id}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <div>
                      <p className="font-mono font-medium text-foreground">
                        {asset.assetTag}
                      </p>
                      <p className="text-xs text-muted">
                        {asset.equipmentName}
                      </p>
                    </div>
                    <Badge variant={asset.status === "AVAILABLE" ? "success" : asset.status === "DAMAGED" || asset.status === "LOST" ? "danger" : asset.status === "UNDER_REPAIR" || asset.status === "UNVERIFIED" ? "warning" : "neutral"}>{asset.status.replaceAll("_", " ")}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
