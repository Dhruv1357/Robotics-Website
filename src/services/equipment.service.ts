import { Prisma, TrackingType, UserRole as PrismaUserRole } from "@prisma/client";
import { hasMinRole } from "@/lib/auth/rbac";
import { mapPrismaError } from "@/lib/db/errors";
import { getPrisma } from "@/lib/db/prisma";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/lib/errors";
import {
  normalizeEquipmentName,
  type CreateEquipmentInput,
  type UpdateEquipmentInput,
} from "@/schemas/equipment";
import type { SessionUser } from "@/types/domain";

if (typeof window !== "undefined") {
  throw new Error("Equipment service must never be imported in client code.");
}

export interface EquipmentDto {
  id: string;
  name: string;
  normalizedName: string;
  description: string | null;
  categoryId: string;
  categoryName: string;
  imageRef: string | null;
  trackingType: "QUANTITY" | "INDIVIDUAL";
  unit: string;
  stockVerified: boolean;
  totalVerifiedQty: number;
  availableQty: number;
  issuedQty: number;
  projectAllocatedQty: number;
  damagedQty: number;
  lostQty: number;
  underRepairQty: number;
  minStockThreshold: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentDetailDto extends EquipmentDto {
  locations: Array<{
    id: string;
    storageBoxId: string;
    boxCode: string;
    boxName: string;
    physicalLocation: string;
    quantityAvailable: number;
    stockVerified: boolean;
  }>;
  assets: Array<{
    id: string;
    assetTag: string;
    serialNumber: string | null;
    condition: "EXCELLENT" | "GOOD" | "FAIR" | "DAMAGED";
    status: "UNVERIFIED" | "AVAILABLE" | "ISSUED" | "DAMAGED" | "LOST" | "UNDER_REPAIR" | "RETIRED";
    boxCode: string | null;
    storageBoxId: string | null;
    notes: string | null;
    updatedAt: string;
  }>;
}

function toActorPrismaRole(role: SessionUser["role"]): PrismaUserRole {
  return role === "admin"
    ? PrismaUserRole.ADMIN
    : role === "coordinator"
      ? PrismaUserRole.COORDINATOR
      : PrismaUserRole.MEMBER;
}

function toEquipmentDto(
  row: Prisma.EquipmentGetPayload<{ include: { category: { select: { name: true } } } }>
): EquipmentDto {
  return {
    id: row.id,
    name: row.name,
    normalizedName: row.normalizedName,
    description: row.description,
    categoryId: row.categoryId,
    categoryName: row.category.name,
    imageRef: row.imageRef,
    trackingType: row.trackingType,
    unit: row.unit,
    stockVerified: row.stockVerified,
    totalVerifiedQty: row.totalVerifiedQty,
    availableQty: row.availableQty,
    issuedQty: row.issuedQty,
    projectAllocatedQty: row.projectAllocatedQty,
    damagedQty: row.damagedQty,
    lostQty: row.lostQty,
    underRepairQty: row.underRepairQty,
    minStockThreshold: row.minStockThreshold,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listEquipment(params: {
  includeInactive?: boolean;
  query?: string;
  categoryId?: string;
  trackingType?: "QUANTITY" | "INDIVIDUAL";
} = {}): Promise<EquipmentDto[]> {
  const prisma = getPrisma();
  const q = params.query?.trim();

  const rows = await prisma.equipment.findMany({
    where: {
      ...(params.includeInactive ? {} : { isActive: true }),
      ...(params.categoryId ? { categoryId: params.categoryId } : {}),
      ...(params.trackingType ? { trackingType: params.trackingType } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      category: { select: { name: true } },
    },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
  });

  return rows.map(toEquipmentDto);
}

export async function getEquipmentById(
  id: string,
  includeInactive = false
): Promise<EquipmentDetailDto> {
  const prisma = getPrisma();
  const row = await prisma.equipment.findUnique({
    where: { id },
    include: {
      category: { select: { name: true } },
      storageLocations: {
        include: {
          storageBox: {
            select: { code: true, name: true, physicalLocation: true },
          },
        },
        orderBy: { storageBox: { code: "asc" } },
      },
      assets: {
        include: {
          storageBox: { select: { code: true } },
        },
        orderBy: { assetTag: "asc" },
      },
    },
  });

  if (!row || (!includeInactive && !row.isActive)) {
    throw new NotFoundError("Equipment item not found.");
  }

  return {
    ...toEquipmentDto(row),
    locations: row.storageLocations.map((loc) => ({
      id: loc.id,
      storageBoxId: loc.storageBoxId,
      boxCode: loc.storageBox.code,
      boxName: loc.storageBox.name,
      physicalLocation: loc.storageBox.physicalLocation,
      quantityAvailable: loc.quantityAvailable,
      stockVerified: loc.stockVerified,
    })),
    assets: row.assets.map((asset) => ({
      id: asset.id,
      assetTag: asset.assetTag,
      serialNumber: asset.serialNumber,
      condition: asset.condition,
      status: asset.status,
      boxCode: asset.storageBox?.code ?? null,
      storageBoxId: asset.storageBoxId,
      notes: asset.notes,
      updatedAt: asset.updatedAt.toISOString(),
    })),
  };
}

export async function createEquipment(
  actor: SessionUser,
  input: CreateEquipmentInput
): Promise<EquipmentDto> {
  if (!hasMinRole(actor.role, "coordinator")) {
    throw new ForbiddenError(
      "Only Coordinators or Administrators can create equipment catalog items."
    );
  }

  const displayName = input.name.trim().replace(/\s+/g, " ");
  const normalizedName = normalizeEquipmentName(displayName);
  const prisma = getPrisma();

  try {
    return await prisma.$transaction(async (tx) => {
      const category = await tx.category.findUnique({
        where: { id: input.categoryId },
        select: { id: true, name: true, isActive: true },
      });
      if (!category) {
        throw new ValidationError("Selected category does not exist.");
      }
      if (!category.isActive) {
        throw new ValidationError(
          "Cannot assign new equipment to an inactive category."
        );
      }

      const duplicate = await tx.equipment.findUnique({
        where: { normalizedName },
        select: { id: true, name: true },
      });
      if (duplicate) {
        throw new ConflictError(
          `An equipment item named "${duplicate.name}" already exists.`
        );
      }

      // New catalog items always begin with unverified/unknown stock.
      const created = await tx.equipment.create({
        data: {
          name: displayName,
          normalizedName,
          description: input.description?.trim() || null,
          categoryId: category.id,
          imageRef: input.imageRef?.trim() || null,
          trackingType: input.trackingType as TrackingType,
          unit: input.unit.trim(),
          stockVerified: false,
          totalVerifiedQty: 0,
          availableQty: 0,
          issuedQty: 0,
          projectAllocatedQty: 0,
          damagedQty: 0,
          lostQty: 0,
          underRepairQty: 0,
          minStockThreshold: input.minStockThreshold,
          isActive: true,
        },
        include: { category: { select: { name: true } } },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorRole: toActorPrismaRole(actor.role),
          action: "equipment.created",
          entityType: "Equipment",
          entityId: created.id,
          beforeState: Prisma.JsonNull,
          afterState: {
            name: created.name,
            categoryId: created.categoryId,
            trackingType: created.trackingType,
            unit: created.unit,
            stockVerified: created.stockVerified,
          },
        },
      });

      return toEquipmentDto(created);
    });
  } catch (error) {
    mapPrismaError(error, {
      unique: "An equipment item with this name already exists.",
      foreignKey: "Selected category is invalid.",
    });
  }
}

export async function updateEquipment(
  actor: SessionUser,
  equipmentId: string,
  input: UpdateEquipmentInput
): Promise<EquipmentDto> {
  if (!hasMinRole(actor.role, "coordinator")) {
    throw new ForbiddenError(
      "Only Coordinators or Administrators can update equipment catalog items."
    );
  }

  const prisma = getPrisma();

  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.equipment.findUnique({
        where: { id: equipmentId },
        include: {
          _count: {
            select: {
              storageLocations: true,
              assets: true,
              equipmentRequests: true,
              borrowingItems: true,
              inventoryTransactions: true,
            },
          },
        },
      });
      if (!existing) {
        throw new NotFoundError("Equipment item not found.");
      }

      if (
        input.trackingType !== undefined &&
        input.trackingType !== existing.trackingType
      ) {
        const hasLinkedRecords =
          existing._count.storageLocations > 0 ||
          existing._count.assets > 0 ||
          existing._count.equipmentRequests > 0 ||
          existing._count.borrowingItems > 0 ||
          existing._count.inventoryTransactions > 0;
        if (hasLinkedRecords) {
          throw new ConflictError(
            "Tracking mode cannot be changed once locations, assets, requests, borrowings, or transactions exist."
          );
        }
      }

      if (
        input.categoryId !== undefined &&
        input.categoryId !== existing.categoryId
      ) {
        const category = await tx.category.findUnique({
          where: { id: input.categoryId },
          select: { id: true, isActive: true },
        });
        if (!category) {
          throw new ValidationError("Selected category does not exist.");
        }
        if (!category.isActive) {
          throw new ValidationError(
            "Cannot move equipment into an inactive category."
          );
        }
      }

      const nextName =
        input.name !== undefined
          ? input.name.trim().replace(/\s+/g, " ")
          : existing.name;
      const nextNormalizedName = normalizeEquipmentName(nextName);

      if (nextNormalizedName !== existing.normalizedName) {
        const duplicate = await tx.equipment.findFirst({
          where: {
            id: { not: equipmentId },
            normalizedName: nextNormalizedName,
          },
          select: { id: true, name: true },
        });
        if (duplicate) {
          throw new ConflictError(
            `Another equipment item already uses the name "${duplicate.name}".`
          );
        }
      }

      if (input.isActive === false && (existing.totalVerifiedQty > 0 || existing.availableQty > 0 || await tx.asset.count({ where: { equipmentId, status: { not: "RETIRED" } } }) > 0)) {
        throw new ConflictError("Resolve stock and individual assets before deactivating the equipment.");
      }

      const updated = await tx.equipment.update({
        where: { id: equipmentId },
        data: {
          name: nextName,
          normalizedName: nextNormalizedName,
          ...(input.description !== undefined
            ? { description: input.description?.trim() || null }
            : {}),
          ...(input.categoryId !== undefined
            ? { categoryId: input.categoryId }
            : {}),
          ...(input.trackingType !== undefined
            ? { trackingType: input.trackingType as TrackingType }
            : {}),
          ...(input.unit !== undefined ? { unit: input.unit.trim() } : {}),
          ...(input.minStockThreshold !== undefined
            ? { minStockThreshold: input.minStockThreshold }
            : {}),
          ...(input.imageRef !== undefined
            ? { imageRef: input.imageRef?.trim() || null }
            : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        },
        include: { category: { select: { name: true } } },
      });

      const action =
        existing.isActive && !updated.isActive
          ? "equipment.deactivated"
          : !existing.isActive && updated.isActive
            ? "equipment.reactivated"
            : "equipment.updated";

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorRole: toActorPrismaRole(actor.role),
          action,
          entityType: "Equipment",
          entityId: updated.id,
          beforeState: {
            name: existing.name,
            categoryId: existing.categoryId,
            trackingType: existing.trackingType,
            unit: existing.unit,
            minStockThreshold: existing.minStockThreshold,
            isActive: existing.isActive,
          },
          afterState: {
            name: updated.name,
            categoryId: updated.categoryId,
            trackingType: updated.trackingType,
            unit: updated.unit,
            minStockThreshold: updated.minStockThreshold,
            isActive: updated.isActive,
          },
        },
      });

      return toEquipmentDto(updated);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    mapPrismaError(error, {
      unique: "Another equipment item already uses this name.",
      notFound: "Equipment item not found.",
    });
  }
}
