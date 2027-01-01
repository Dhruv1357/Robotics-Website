import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/db/prisma";
import { ForbiddenError } from "@/lib/errors";
import type { SessionUser } from "@/types/domain";

if (typeof window !== "undefined") throw new Error("Audit service is server-only.");

export async function listAuditLogs(actor: SessionUser, page: number, filter?: string) {
  if (actor.role !== "admin" || actor.status !== "active") throw new ForbiddenError();
  const prisma = getPrisma();
  const where = filter === "inventory" ? { OR: [{ action: { startsWith: "inventory." } }, { action: "storage_box.quantity_verified" }] } : {};
  const [total, rows] = await prisma.$transaction([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({ where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], skip: (page-1)*30, take: 30,
      select: { id: true, action: true, entityType: true, entityId: true, actorRole: true, reason: true, createdAt: true, actor: { select: { fullName: true } } } }),
  ], { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  const ids = (type: string) => rows.filter(row => row.entityType === type).map(row => row.entityId);
  const [equipment, assets, boxes, categories] = await Promise.all([
    prisma.equipment.findMany({ where: { id: { in: ids("Equipment") } }, select: { id: true, name: true } }),
    prisma.asset.findMany({ where: { id: { in: ids("Asset") } }, select: { id: true, assetTag: true, equipmentId: true } }),
    prisma.storageBox.findMany({ where: { id: { in: ids("StorageBox") } }, select: { id: true, code: true, name: true } }),
    prisma.category.findMany({ where: { id: { in: ids("Category") } }, select: { id: true, name: true } }),
  ]);
  const records = new Map<string, { label: string; href: string }>([
    ...equipment.map(x => [x.id, { label: x.name, href: `/inventory/${x.id}` }] as const),
    ...assets.map(x => [x.id, { label: x.assetTag, href: `/inventory/${x.equipmentId}` }] as const),
    ...boxes.map(x => [x.id, { label: `${x.code} — ${x.name}`, href: `/storage/${x.id}` }] as const),
    ...categories.map(x => [x.id, { label: x.name, href: "/admin/categories" }] as const),
  ]);
  return { total, rows: rows.map(row => ({ ...row, entity: records.get(row.entityId) ?? null, createdAt: row.createdAt.toISOString() })) };
}
