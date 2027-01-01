import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/db/prisma";
import { hasMinRole } from "@/lib/auth/rbac";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { planStockChange, type QuantityState, type StockOperation } from "@/lib/stock-plan";
import { adjustStockSchema, transferStockSchema, type AdjustStockInput, type TransferStockInput } from "@/schemas/stock";
import type { SessionUser } from "@/types/domain";

if (typeof window !== "undefined") throw new Error("Stock service is server-only.");

function checkActor(actor: SessionUser) {
  if (actor.status !== "active" || !hasMinRole(actor.role, "coordinator")) throw new ForbiddenError("Only active Coordinators and Administrators can manage stock.");
}

async function changeStock(actor: SessionUser, equipmentId: string, operation: StockOperation) {
  checkActor(actor);
  const prisma = getPrisma();
  const fingerprint = JSON.stringify({ equipmentId, operation });
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      return await prisma.$transaction(async tx => {
        const previous = await tx.inventoryTransaction.findUnique({ where: { idempotencyKey: operation.idempotencyKey } });
        if (previous) {
          const snapshot = previous.beforeSnapshot as { fingerprint?: string } | null;
          if (previous.actorId !== actor.id || snapshot?.fingerprint !== fingerprint) throw new ConflictError("This operation key has already been used.");
          return { transactionId: previous.id, replayed: true };
        }
        const item = await tx.equipment.findUnique({ where: { id: equipmentId }, include: {
          storageLocations: { orderBy: { storageBoxId: "asc" }, select: { storageBoxId: true, quantityAvailable: true, stockVerified: true } },
        } });
        if (!item) throw new NotFoundError("Equipment item not found.");
        if (!item.isActive || item.trackingType !== "QUANTITY") throw new ConflictError("Stock operations require active quantity-tracked equipment.");
        const { stockVerified, availableQty, totalVerifiedQty, issuedQty, projectAllocatedQty, damagedQty, lostQty, underRepairQty } = item;
        const before: QuantityState = { stockVerified, availableQty, totalVerifiedQty, issuedQty, projectAllocatedQty, damagedQty, lostQty, underRepairQty, locations: item.storageLocations };
        const { action, delta, after } = planStockChange(before, operation);
        const changed = operation.mode === "verify" ? operation.locations.map(x => x.storageBoxId) :
          operation.mode === "transfer" ? [operation.fromBoxId, operation.toBoxId] : [operation.storageBoxId];
        const boxes = await tx.storageBox.findMany({ where: { id: { in: changed }, isActive: true }, select: { id: true } });
        if (boxes.length !== changed.length) throw new ValidationError("All selected boxes must exist and be active.");
        for (const loc of after.locations.filter(x => changed.includes(x.storageBoxId))) {
          await tx.storageLocation.upsert({
            where: { equipmentId_storageBoxId: { equipmentId, storageBoxId: loc.storageBoxId } },
            create: { equipmentId, ...loc }, update: { quantityAvailable: loc.quantityAvailable, stockVerified: true },
          });
        }
        // Any changed physical quantity invalidates the whole-box certification and advances its version.
        await tx.storageBox.updateMany({ where: { id: { in: changed } }, data: { quantityVerificationStatus: "UNVERIFIED" } });
        await tx.equipment.update({ where: { id: equipmentId }, data: { stockVerified: true, availableQty: after.availableQty, totalVerifiedQty: after.totalVerifiedQty } });
        // Mark the recorded operation, actor and full before/after counts in the same atomic write.
        const transaction = await tx.inventoryTransaction.create({ data: {
          action, equipmentId, actorId: actor.id, quantityDelta: delta,
          ...(operation.mode === "transfer" ? { fromBoxId: operation.fromBoxId, toBoxId: operation.toBoxId } :
            operation.mode === "adjust" ? (delta < 0 ? { fromBoxId: operation.storageBoxId } : { toBoxId: operation.storageBoxId }) : {}),
          reason: operation.reason, idempotencyKey: operation.idempotencyKey,
          beforeSnapshot: { ...before, fingerprint }, afterSnapshot: after,
        } });
        await tx.auditLog.create({ data: {
          actorId: actor.id, actorRole: actor.role === "admin" ? "ADMIN" : "COORDINATOR",
          action: `inventory.${action.toLowerCase()}`, entityType: "Equipment", entityId: equipmentId,
          reason: operation.reason, beforeState: before, afterState: { ...after, transactionId: transaction.id },
        } });
        return { transactionId: transaction.id, replayed: false };
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && ["P2034", "P2002"].includes(error.code)) {
        if (attempt < 3) { await new Promise(resolve => setTimeout(resolve, 20 * (attempt + 1))); continue; }
        throw new ConflictError("Stock changed concurrently. Refresh and try again.");
      }
      throw error;
    }
  }
  throw new ConflictError("Stock operation could not be completed.");
}

export async function adjustStock(actor: SessionUser, equipmentId: string, input: AdjustStockInput) {
  const result = adjustStockSchema.safeParse(input);
  if (!result.success) throw new ValidationError("Invalid stock count.", result.error.flatten());
  return changeStock(actor, equipmentId, result.data);
}
export async function transferStock(actor: SessionUser, input: TransferStockInput) {
  const result = transferStockSchema.safeParse(input);
  if (!result.success) throw new ValidationError("Invalid stock transfer.", result.error.flatten());
  return changeStock(actor, result.data.equipmentId, { ...result.data, mode: "transfer" });
}

export async function listStockHistory(actor: SessionUser, equipmentId?: string, page = 1) {
  checkActor(actor);
  const where = equipmentId ? { equipmentId } : {};
  const prisma = getPrisma();
  const [total, rows] = await prisma.$transaction([
    prisma.inventoryTransaction.count({ where }),
    prisma.inventoryTransaction.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page - 1) * 30, take: 30,
      include: { equipment: { select: { name: true, unit: true } }, actor: { select: { fullName: true } },
        fromBox: { select: { code: true } }, toBox: { select: { code: true } }, asset: { select: { assetTag: true } } } }),
  ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  type Snapshot = Partial<QuantityState> & { asset?: { assetTag: string; status: string; condition: string } | null };
  const read = (value: Prisma.JsonValue): Snapshot => value && typeof value === "object" && !Array.isArray(value) ? value as unknown as Snapshot : {};
  const locationIds = new Set<string>();
  for (const row of rows) {
    for (const snapshot of [read(row.beforeSnapshot), read(row.afterSnapshot)]) {
      if (Array.isArray(snapshot.locations)) snapshot.locations.forEach(loc => locationIds.add(loc.storageBoxId));
    }
  }
  const boxes = new Map((await prisma.storageBox.findMany({ where: { id: { in: [...locationIds] } }, select: { id: true, code: true } })).map(box => [box.id, box.code]));
  return { total, page, transactions: rows.map(({ id, action, equipmentId, equipment, actor: user, fromBox, toBox, asset, fromBoxId, quantityDelta, reason, createdAt, beforeSnapshot, afterSnapshot }) => {
    const previous = read(beforeSnapshot), next = read(afterSnapshot);
    const beforeLocations = new Map((previous.locations ?? []).map(loc => [loc.storageBoxId, loc]));
    const afterLocations = new Map((next.locations ?? []).map(loc => [loc.storageBoxId, loc]));
    const locationChanges = [...new Set([...beforeLocations.keys(), ...afterLocations.keys()])].map(boxId => ({
      boxId, box: boxes.get(boxId) ?? "Historical box",
      before: previous.stockVerified ? beforeLocations.get(boxId)?.quantityAvailable ?? 0 : null,
      after: next.stockVerified ? afterLocations.get(boxId)?.quantityAvailable ?? 0 : null,
    })).filter(loc => loc.before !== loc.after);
    const before = previous.stockVerified ? previous.availableQty ?? null : null;
    const after = next.stockVerified ? next.availableQty ?? null : null;
    return {
      id, action, equipmentId, equipmentName: equipment.name, unit: equipment.unit,
      actor: user.fullName, assetTag: next.asset?.assetTag ?? previous.asset?.assetTag ?? asset?.assetTag ?? null,
      fromBox: fromBox?.code ?? null, toBox: toBox?.code ?? null, quantityDelta, reason, createdAt: createdAt.toISOString(),
      movedQty: action === "STOCK_TRANSFERRED" && fromBoxId ? (beforeLocations.get(fromBoxId)?.quantityAvailable ?? 0) - (afterLocations.get(fromBoxId)?.quantityAvailable ?? 0) : null,
      before, after, locationChanges, beforeAsset: previous.asset ?? null, afterAsset: next.asset ?? null,
    };
  }) };
}
