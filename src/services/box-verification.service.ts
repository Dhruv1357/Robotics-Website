import { Prisma } from "@prisma/client";
import { getPrisma } from "@/lib/db/prisma";
import { hasMinRole } from "@/lib/auth/rbac";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { verifyBoxSchema, type VerifyBoxInput } from "@/schemas/stock";
import type { SessionUser } from "@/types/domain";

if (typeof window !== "undefined") throw new Error("Box verification service is server-only.");

export async function verifyBox(actor: SessionUser, id: string, input: VerifyBoxInput) {
  if (actor.status !== "active" || !hasMinRole(actor.role, "coordinator")) throw new ForbiddenError("Only Coordinators and Administrators can verify boxes.");
  const parsed = verifyBoxSchema.safeParse(input);
  if (!parsed.success) throw new ValidationError("Invalid box verification.", parsed.error.flatten());
  const prisma = getPrisma();
  try {
    return await prisma.$transaction(async tx => {
      const box = await tx.storageBox.findUnique({ where: { id }, include: {
        storageLocations: { select: { equipmentId: true, quantityAvailable: true, stockVerified: true } },
      } });
      if (!box || !box.isActive) throw new NotFoundError("Active storage box not found.");
      if (box.updatedAt.toISOString() !== parsed.data.expectedUpdatedAt) throw new ConflictError("Box changed since you started checking. Refresh and confirm again.");
      if (box.storageLocations.some(loc => !loc.stockVerified)) throw new ConflictError("Verify all recorded quantity-tracked items before certifying the box.");
      if (box.quantityVerificationStatus === "VERIFIED") throw new ConflictError("This box's quantity contents are already verified.");
      await tx.storageBox.update({ where: { id }, data: { quantityVerificationStatus: "VERIFIED" } });
      await tx.auditLog.create({ data: {
        actorId: actor.id, actorRole: actor.role === "admin" ? "ADMIN" : "COORDINATOR",
        action: "storage_box.quantity_verified", entityType: "StorageBox", entityId: id, reason: parsed.data.reason,
        beforeState: { quantityVerificationStatus: box.quantityVerificationStatus }, afterState: { quantityVerificationStatus: "VERIFIED", locations: box.storageLocations },
      } });
      return { verified: true };
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") throw new ConflictError("Box changed concurrently. Refresh and confirm again.");
    throw error;
  }
}
