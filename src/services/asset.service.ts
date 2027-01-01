import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/db/prisma";
import { hasMinRole } from "@/lib/auth/rbac";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { countAssets, checkAssetPlacement } from "@/lib/asset-stock";
import { createAssetSchema, updateAssetSchema, verifyAssetStockSchema, type CreateAssetInput, type UpdateAssetInput, type VerifyAssetStockInput } from "@/schemas/asset";
import type { SessionUser } from "@/types/domain";
import type { Asset, Equipment } from "@prisma/client";

if (typeof window !== "undefined") throw new Error("Asset service is server-only.");

type Operation = { mode: "create"; input: CreateAssetInput } | { mode: "update"; assetId: string; input: UpdateAssetInput } | { mode: "verify"; equipmentId: string; input: VerifyAssetStockInput };

function snapshot(item: Equipment, asset?: Asset | null) {
  return { stockVerified: item.stockVerified, totalVerifiedQty: item.totalVerifiedQty, availableQty: item.availableQty,
    issuedQty: item.issuedQty, projectAllocatedQty: item.projectAllocatedQty, damagedQty: item.damagedQty, lostQty: item.lostQty, underRepairQty: item.underRepairQty,
    ...(asset !== undefined ? { asset: asset ? { id: asset.id, assetTag: asset.assetTag, serialNumber: asset.serialNumber, condition: asset.condition,
      status: asset.status, storageBoxId: asset.storageBoxId, notes: asset.notes, updatedAt: asset.updatedAt.toISOString() } : null } : {}) };
}

async function activeBox(tx: Prisma.TransactionClient, storageBoxId: string | null) {
  if (storageBoxId && !await tx.storageBox.findFirst({ where: { id: storageBoxId, isActive: true }, select: { id: true } })) throw new ValidationError("Select an active storage box.");
}

async function mutate(actor: SessionUser, operation: Operation) {
  if (actor.status !== "active" || !hasMinRole(actor.role, "coordinator")) throw new ForbiddenError("Only Coordinators and Administrators can manage individual assets.");
  const prisma = getPrisma();
  const fingerprint = JSON.stringify(operation);
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await prisma.$transaction(async tx => {
        const prior = await tx.inventoryTransaction.findUnique({ where: { idempotencyKey: operation.input.idempotencyKey } });
        if (prior) {
          if (prior.actorId !== actor.id || (prior.beforeSnapshot as { fingerprint?: string })?.fingerprint !== fingerprint) throw new ConflictError("This operation key has already been used.");
          return { transactionId: prior.id, assetId: prior.assetId, replayed: true };
        }
        const oldAsset = operation.mode === "update" ? await tx.asset.findUnique({ where: { id: operation.assetId } }) : null;
        if (operation.mode === "update" && !oldAsset) throw new NotFoundError("Asset not found.");
        const equipmentId = operation.mode === "create" ? operation.input.equipmentId : operation.mode === "verify" ? operation.equipmentId : oldAsset!.equipmentId;
        const item = await tx.equipment.findUnique({ where: { id: equipmentId } });
        if (!item) throw new NotFoundError("Equipment not found.");
        if (!item.isActive || item.trackingType !== "INDIVIDUAL") throw new ConflictError("This operation requires active individually tracked equipment.");
        if (item.issuedQty || item.projectAllocatedQty) throw new ConflictError("Resolve issued or allocated units through the borrowing workflow before modifying assets.");
        if (await tx.storageLocation.count({ where: { equipmentId } })) throw new ConflictError("Individual equipment cannot contain bulk stock locations.");
        const current = await tx.asset.findMany({ where: { equipmentId }, orderBy: { id: "asc" } });
        if (current.some(a => a.status === "ISSUED")) throw new ConflictError("Issued assets are reserved for the borrowing workflow.");
        const counts = countAssets(current);
        const previousCounts = snapshot(item);
        if (item.stockVerified ? current.some(a => a.status === "UNVERIFIED") || Object.entries(counts).some(([k,v]) => previousCounts[k as keyof typeof counts] !== v)
          : Object.values(counts).some(v => v !== 0) || (item.totalVerifiedQty + item.availableQty + item.damagedQty + item.lostQty + item.underRepairQty) !== 0) {
          throw new ConflictError("Asset counts are inconsistent. Resolve the discrepancy first.");
        }
        const before = { ...snapshot(item, oldAsset), fingerprint };
        let asset: Asset | null = null;
        let action: "ASSET_CREATED" | "ASSET_UPDATED" | "STOCK_VERIFIED";
        if (operation.mode === "create") {
          const { assetTag, serialNumber, storageBoxId, condition, notes } = operation.input;
          const status = item.stockVerified ? (condition === "DAMAGED" ? "DAMAGED" : "AVAILABLE") : "UNVERIFIED";
          checkAssetPlacement(status, condition, storageBoxId);
          await activeBox(tx, storageBoxId);
          asset = await tx.asset.create({ data: { equipmentId, assetTag, serialNumber, storageBoxId, condition, notes, status } });
          action = "ASSET_CREATED";
        } else if (operation.mode === "update") {
          const { assetTag, serialNumber, storageBoxId, condition, notes, status, expectedUpdatedAt } = operation.input;
          if (oldAsset!.updatedAt.toISOString() !== expectedUpdatedAt) throw new ConflictError("Asset changed since you opened the page. Refresh and retry.");
          if (oldAsset!.status === "RETIRED") throw new ConflictError("Retired assets are historical records and cannot be edited.");
          if (!item.stockVerified && status !== "UNVERIFIED" || item.stockVerified && status === "UNVERIFIED") throw new ConflictError("Use complete asset verification to change unverified status.");
          checkAssetPlacement(status, condition, storageBoxId);
          await activeBox(tx, storageBoxId);
          if (assetTag === oldAsset!.assetTag && serialNumber === oldAsset!.serialNumber && storageBoxId === oldAsset!.storageBoxId &&
            condition === oldAsset!.condition && status === oldAsset!.status && notes === oldAsset!.notes) throw new ValidationError("No asset fields changed.");
          asset = await tx.asset.update({ where: { id: oldAsset!.id }, data: { assetTag, serialNumber, storageBoxId, condition, notes, status } });
          action = "ASSET_UPDATED";
        } else {
          if (item.stockVerified) throw new ConflictError("This equipment's assets are already verified.");
          const versions = new Map(operation.input.expectedAssets.map(a => [a.id, a.updatedAt]));
          if (current.length !== versions.size || current.some(a => versions.get(a.id) !== a.updatedAt.toISOString())) throw new ConflictError("The registered assets changed. Refresh and verify the complete count again.");
          for (const a of current) {
            if (a.status !== "UNVERIFIED") throw new ConflictError("Unexpected asset status.");
            const status = a.condition === "DAMAGED" ? "DAMAGED" : "AVAILABLE";
            checkAssetPlacement(status, a.condition, a.storageBoxId);
            await activeBox(tx, a.storageBoxId);
            await tx.asset.update({ where: { id: a.id }, data: { status } });
          }
          action = "STOCK_VERIFIED";
        }
        const nextAssets = await tx.asset.findMany({ where: { equipmentId }, select: { id: true, status: true, assetTag: true, condition: true, storageBoxId: true } });
        const verified = item.stockVerified || operation.mode === "verify";
        const nextCounts = countAssets(nextAssets);
        const updated = await tx.equipment.update({ where: { id: equipmentId }, data: { stockVerified: verified, ...nextCounts } });
        const after = { ...snapshot(updated, asset), ...(operation.mode === "verify" ? { verifiedAssets: nextAssets } : {}) };
        const row = await tx.inventoryTransaction.create({ data: { equipmentId, assetId: asset?.id ?? null, action, actorId: actor.id,
          fromBoxId: oldAsset?.storageBoxId ?? null, toBoxId: asset?.storageBoxId ?? null,
          idempotencyKey: operation.input.idempotencyKey, reason: operation.input.reason, quantityDelta: updated.availableQty - item.availableQty,
          beforeSnapshot: operation.mode === "verify" ? { ...before, verifiedAssets: current.map(a => ({ id: a.id, assetTag: a.assetTag, status: a.status, condition: a.condition, storageBoxId: a.storageBoxId })) } : before, afterSnapshot: after,
        } });
        await tx.auditLog.create({ data: { actorId: actor.id, actorRole: actor.role === "admin" ? "ADMIN" : "COORDINATOR",
          action: `inventory.${action.toLowerCase()}`, entityType: asset ? "Asset" : "Equipment", entityId: asset?.id ?? equipmentId,
          reason: operation.input.reason, beforeState: before, afterState: { ...after, transactionId: row.id } } });
        return { transactionId: row.id, assetId: asset?.id ?? null, replayed: false };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2034", "P2002"].includes(error.code)) {
        if (attempt < 3) { await new Promise(resolve => setTimeout(resolve, 20 * (attempt + 1))); continue; }
        throw new ConflictError("Conflicting stock change, asset tag or serial number. Refresh and check unique identifiers.");
      }
      throw error;
    }
  }
  throw new ConflictError("Asset operation could not be completed.");
}

export async function createAsset(actor: SessionUser, input: CreateAssetInput) {
  const parsed = createAssetSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError("Invalid asset registration.", parsed.error.flatten());
  return mutate(actor, { mode: "create", input: parsed.data });
}
export async function updateAsset(actor: SessionUser, assetId: string, input: UpdateAssetInput) {
  const parsed = updateAssetSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError("Invalid asset update.", parsed.error.flatten());
  return mutate(actor, { mode: "update", assetId, input: parsed.data });
}
export async function verifyAssetStock(actor: SessionUser, equipmentId: string, input: VerifyAssetStockInput) {
  const parsed = verifyAssetStockSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError("Invalid asset verification.", parsed.error.flatten());
  return mutate(actor, { mode: "verify", equipmentId, input: parsed.data });
}
