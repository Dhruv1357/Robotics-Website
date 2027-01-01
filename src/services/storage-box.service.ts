import {
  Prisma,
  QuantityVerificationStatus,
  UserRole as PrismaUserRole,
} from "@prisma/client";
import { hasMinRole } from "@/lib/auth/rbac";
import { mapPrismaError } from "@/lib/db/errors";
import { getPrisma } from "@/lib/db/prisma";
import { ConflictError, ForbiddenError, NotFoundError } from "@/lib/errors";
import type {
  CreateStorageBoxInput,
  UpdateStorageBoxInput,
} from "@/schemas/storage-box";
import type { SessionUser } from "@/types/domain";

if (typeof window !== "undefined") {
  throw new Error("Storage box service must never be imported in client code.");
}

export interface StorageBoxDto {
  id: string;
  code: string;
  name: string;
  physicalLocation: string;
  description: string | null;
  notes: string | null;
  quantityVerificationStatus: "UNVERIFIED" | "VERIFIED";
  isActive: boolean;
  locationCount: number;
  assetCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface StorageBoxDetailDto extends StorageBoxDto {
  locations: Array<{
    id: string;
    equipmentId: string;
    equipmentName: string;
    unit: string;
    quantityAvailable: number;
    stockVerified: boolean;
  }>;
  assets: Array<{
    id: string;
    assetTag: string;
    serialNumber: string | null;
    equipmentId: string;
    equipmentName: string;
    condition: string;
    status: string;
  }>;
}

function toActorPrismaRole(role: SessionUser["role"]): PrismaUserRole {
  return role === "admin"
    ? PrismaUserRole.ADMIN
    : role === "coordinator"
      ? PrismaUserRole.COORDINATOR
      : PrismaUserRole.MEMBER;
}

function toStorageBoxDto(
  row: Prisma.StorageBoxGetPayload<{
    include: {
      _count: { select: { storageLocations: true; assets: true } };
    };
  }>
): StorageBoxDto {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    physicalLocation: row.physicalLocation,
    description: row.description,
    notes: row.notes,
    quantityVerificationStatus: row.quantityVerificationStatus,
    isActive: row.isActive,
    locationCount: row._count.storageLocations,
    assetCount: row._count.assets,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listStorageBoxes(params: {
  includeInactive?: boolean;
  query?: string;
} = {}): Promise<StorageBoxDto[]> {
  const prisma = getPrisma();
  const q = params.query?.trim();

  const rows = await prisma.storageBox.findMany({
    where: {
      ...(params.includeInactive ? {} : { isActive: true }),
      ...(q
        ? {
            OR: [
              { code: { contains: q, mode: "insensitive" } },
              { name: { contains: q, mode: "insensitive" } },
              { physicalLocation: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      _count: { select: { storageLocations: true, assets: true } },
    },
    orderBy: [{ isActive: "desc" }, { code: "asc" }],
  });

  return rows.map(toStorageBoxDto);
}

export async function getStorageBoxById(
  id: string,
  includeInactive = false
): Promise<StorageBoxDetailDto> {
  const prisma = getPrisma();
  const row = await prisma.storageBox.findUnique({
    where: { id },
    include: {
      _count: { select: { storageLocations: true, assets: true } },
      storageLocations: {
        include: {
          equipment: { select: { name: true, unit: true } },
        },
        orderBy: { equipment: { name: "asc" } },
      },
      assets: {
        include: {
          equipment: { select: { name: true } },
        },
        orderBy: { assetTag: "asc" },
      },
    },
  });

  if (!row || (!includeInactive && !row.isActive)) {
    throw new NotFoundError("Storage box not found.");
  }

  return {
    ...toStorageBoxDto(row),
    locations: row.storageLocations.map((loc) => ({
      id: loc.id,
      equipmentId: loc.equipmentId,
      equipmentName: loc.equipment.name,
      unit: loc.equipment.unit,
      quantityAvailable: loc.quantityAvailable,
      stockVerified: loc.stockVerified,
    })),
    assets: row.assets.map((asset) => ({
      id: asset.id,
      assetTag: asset.assetTag,
      serialNumber: asset.serialNumber,
      equipmentId: asset.equipmentId,
      equipmentName: asset.equipment.name,
      condition: asset.condition,
      status: asset.status,
    })),
  };
}

export async function createStorageBox(
  actor: SessionUser,
  input: CreateStorageBoxInput
): Promise<StorageBoxDto> {
  if (!hasMinRole(actor.role, "coordinator")) {
    throw new ForbiddenError(
      "Only Coordinators or Administrators can create storage boxes."
    );
  }

  const prisma = getPrisma();

  try {
    return await prisma.$transaction(async (tx) => {
      const duplicate = await tx.storageBox.findUnique({
        where: { code: input.code },
        select: { id: true, code: true },
      });
      if (duplicate) {
        throw new ConflictError(
          `A storage box with code "${duplicate.code}" already exists.`
        );
      }

      // New boxes default to UNVERIFIED until quantities are physically verified in Phase 3.
      const created = await tx.storageBox.create({
        data: {
          code: input.code,
          name: input.name.trim(),
          physicalLocation: input.physicalLocation.trim(),
          description: input.description?.trim() || null,
          notes: input.notes?.trim() || null,
          quantityVerificationStatus: QuantityVerificationStatus.UNVERIFIED,
          isActive: true,
        },
        include: {
          _count: { select: { storageLocations: true, assets: true } },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorRole: toActorPrismaRole(actor.role),
          action: "storage_box.created",
          entityType: "StorageBox",
          entityId: created.id,
          beforeState: Prisma.JsonNull,
          afterState: {
            code: created.code,
            name: created.name,
            physicalLocation: created.physicalLocation,
            quantityVerificationStatus: created.quantityVerificationStatus,
          },
        },
      });

      return toStorageBoxDto(created);
    });
  } catch (error) {
    mapPrismaError(error, {
      unique: "A storage box with this code already exists.",
    });
  }
}

export async function updateStorageBox(
  actor: SessionUser,
  boxId: string,
  input: UpdateStorageBoxInput
): Promise<StorageBoxDto> {
  if (!hasMinRole(actor.role, "coordinator")) {
    throw new ForbiddenError(
      "Only Coordinators or Administrators can update storage boxes."
    );
  }

  const prisma = getPrisma();

  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.storageBox.findUnique({
        where: { id: boxId },
      });
      if (!existing) {
        throw new NotFoundError("Storage box not found.");
      }

      if (input.code !== undefined && input.code !== existing.code) {
        const duplicate = await tx.storageBox.findFirst({
          where: { id: { not: boxId }, code: input.code },
          select: { id: true, code: true },
        });
        if (duplicate) {
          throw new ConflictError(
            `Another storage box already uses code "${duplicate.code}".`
          );
        }
      }

      if (input.isActive === false) {
        const [stock, assets] = await Promise.all([
          tx.storageLocation.count({ where: { storageBoxId: boxId, OR: [{ quantityAvailable: { gt: 0 } }, { stockVerified: false }] } }),
          tx.asset.count({ where: { storageBoxId: boxId } }),
        ]);
        if (stock || assets) throw new ConflictError("Transfer or resolve all recorded stock and assets before deactivating this box.");
      }

      const updated = await tx.storageBox.update({
        where: { id: boxId },
        data: {
          ...(input.code !== undefined ? { code: input.code } : {}),
          ...(input.name !== undefined ? { name: input.name.trim() } : {}),
          ...(input.physicalLocation !== undefined
            ? { physicalLocation: input.physicalLocation.trim() }
            : {}),
          ...(input.description !== undefined
            ? { description: input.description?.trim() || null }
            : {}),
          ...(input.notes !== undefined
            ? { notes: input.notes?.trim() || null }
            : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        },
        include: {
          _count: { select: { storageLocations: true, assets: true } },
        },
      });

      const action =
        existing.isActive && !updated.isActive
          ? "storage_box.deactivated"
          : !existing.isActive && updated.isActive
            ? "storage_box.reactivated"
            : "storage_box.updated";

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorRole: toActorPrismaRole(actor.role),
          action,
          entityType: "StorageBox",
          entityId: updated.id,
          beforeState: {
            code: existing.code,
            name: existing.name,
            physicalLocation: existing.physicalLocation,
            isActive: existing.isActive,
          },
          afterState: {
            code: updated.code,
            name: updated.name,
            physicalLocation: updated.physicalLocation,
            isActive: updated.isActive,
          },
        },
      });

      return toStorageBoxDto(updated);
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    mapPrismaError(error, {
      unique: "Another storage box already uses this code.",
      notFound: "Storage box not found.",
    });
  }
}
