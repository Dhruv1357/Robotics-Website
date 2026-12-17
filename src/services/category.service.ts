import { Prisma, UserRole as PrismaUserRole } from "@prisma/client";
import { mapPrismaError } from "@/lib/db/errors";
import { getPrisma } from "@/lib/db/prisma";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/lib/errors";
import {
  slugifyCategoryName,
  type CreateCategoryInput,
  type UpdateCategoryInput,
} from "@/schemas/category";
import type { SessionUser } from "@/types/domain";

if (typeof window !== "undefined") {
  throw new Error("Category service must never be imported in client code.");
}

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isActive: boolean;
  equipmentCount: number;
  createdAt: string;
  updatedAt: string;
}

export async function listCategories(params: {
  includeInactive?: boolean;
  query?: string;
} = {}): Promise<CategoryDto[]> {
  const prisma = getPrisma();
  const q = params.query?.trim();

  const rows = await prisma.category.findMany({
    where: {
      ...(params.includeInactive ? {} : { isActive: true }),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { slug: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: {
      _count: { select: { equipment: true } },
    },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
  });

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    isActive: row.isActive,
    equipmentCount: row._count.equipment,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }));
}

export async function createCategory(
  actor: SessionUser,
  input: CreateCategoryInput
): Promise<CategoryDto> {
  if (actor.role !== "admin") {
    throw new ForbiddenError("Only administrators can create categories.");
  }

  const name = input.name.trim().replace(/\s+/g, " ");
  const slug = (input.slug?.trim() || slugifyCategoryName(name)).toLowerCase();
  if (!slug) {
    throw new ValidationError("Category slug could not be derived from name.");
  }
  const description = input.description?.trim() || null;

  const prisma = getPrisma();

  try {
    return await prisma.$transaction(async (tx) => {
      const duplicate = await tx.category.findFirst({
        where: {
          OR: [
            { name: { equals: name, mode: "insensitive" } },
            { slug },
          ],
        },
        select: { id: true, name: true, slug: true },
      });

      if (duplicate) {
        throw new ConflictError(
          `A category with name "${duplicate.name}" or slug "${duplicate.slug}" already exists.`
        );
      }

      const created = await tx.category.create({
        data: {
          name,
          slug,
          description,
          isActive: true,
        },
        include: { _count: { select: { equipment: true } } },
      });

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorRole: PrismaUserRole.ADMIN,
          action: "category.created",
          entityType: "Category",
          entityId: created.id,
          beforeState: Prisma.JsonNull,
          afterState: {
            name: created.name,
            slug: created.slug,
            isActive: created.isActive,
          },
        },
      });

      return {
        id: created.id,
        name: created.name,
        slug: created.slug,
        description: created.description,
        isActive: created.isActive,
        equipmentCount: created._count.equipment,
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      };
    });
  } catch (error) {
    mapPrismaError(error, {
      unique: "A category with this name or slug already exists.",
    });
  }
}

export async function updateCategory(
  actor: SessionUser,
  categoryId: string,
  input: UpdateCategoryInput
): Promise<CategoryDto> {
  if (actor.role !== "admin") {
    throw new ForbiddenError("Only administrators can modify categories.");
  }

  const prisma = getPrisma();

  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.category.findUnique({
        where: { id: categoryId },
      });
      if (!existing) {
        throw new NotFoundError("Category not found.");
      }

      const nextName =
        input.name !== undefined
          ? input.name.trim().replace(/\s+/g, " ")
          : existing.name;
      const nextSlug =
        input.slug !== undefined
          ? input.slug.trim().toLowerCase()
          : existing.slug;
      const nextDescription =
        input.description !== undefined
          ? input.description?.trim() || null
          : existing.description;
      const nextActive =
        input.isActive !== undefined ? input.isActive : existing.isActive;

      const duplicate = await tx.category.findFirst({
        where: {
          id: { not: categoryId },
          OR: [
            { name: { equals: nextName, mode: "insensitive" } },
            { slug: nextSlug },
          ],
        },
        select: { id: true, name: true, slug: true },
      });

      if (duplicate) {
        throw new ConflictError(
          `Another category already uses name "${duplicate.name}" or slug "${duplicate.slug}".`
        );
      }

      const updated = await tx.category.update({
        where: { id: categoryId },
        data: {
          name: nextName,
          slug: nextSlug,
          description: nextDescription,
          isActive: nextActive,
        },
        include: { _count: { select: { equipment: true } } },
      });

      const action =
        existing.isActive && !updated.isActive
          ? "category.deactivated"
          : !existing.isActive && updated.isActive
            ? "category.reactivated"
            : "category.updated";

      await tx.auditLog.create({
        data: {
          actorId: actor.id,
          actorRole: PrismaUserRole.ADMIN,
          action,
          entityType: "Category",
          entityId: updated.id,
          beforeState: {
            name: existing.name,
            slug: existing.slug,
            description: existing.description,
            isActive: existing.isActive,
          },
          afterState: {
            name: updated.name,
            slug: updated.slug,
            description: updated.description,
            isActive: updated.isActive,
          },
        },
      });

      return {
        id: updated.id,
        name: updated.name,
        slug: updated.slug,
        description: updated.description,
        isActive: updated.isActive,
        equipmentCount: updated._count.equipment,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      };
    });
  } catch (error) {
    mapPrismaError(error, {
      unique: "Another category already uses this name or slug.",
      notFound: "Category not found.",
    });
  }
}
