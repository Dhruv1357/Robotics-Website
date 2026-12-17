import {
  AccountStatus as PrismaAccountStatus,
  UserRole as PrismaUserRole,
  type User,
} from "@prisma/client";
import { mapPrismaRole, mapPrismaStatus } from "@/lib/auth/session";
import { mapPrismaError } from "@/lib/db/errors";
import { getPrisma } from "@/lib/db/prisma";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from "@/lib/errors";
import type {
  UpdateProfileInput,
  UpdateUserRoleInput,
  UpdateUserStatusInput,
} from "@/schemas/user";
import type { AccountStatus, SessionUser, UserProfile, UserRole } from "@/types/domain";

if (typeof window !== "undefined") {
  throw new Error("User service must never be imported in client code.");
}

function toPrismaRole(role: UserRole): PrismaUserRole {
  switch (role) {
    case "admin":
      return PrismaUserRole.ADMIN;
    case "coordinator":
      return PrismaUserRole.COORDINATOR;
    default:
      return PrismaUserRole.MEMBER;
  }
}

function toPrismaStatus(status: AccountStatus): PrismaAccountStatus {
  return status === "suspended"
    ? PrismaAccountStatus.SUSPENDED
    : PrismaAccountStatus.ACTIVE;
}

export function toUserProfileDto(user: User): UserProfile {
  return {
    id: user.id,
    oidcSubject: user.oidcSubject,
    fullName: user.fullName,
    email: user.email,
    emailVerified: user.emailVerified,
    phone: user.phone,
    phoneVerified: user.phoneVerified,
    studentId: user.studentId,
    department: user.department,
    academicYear: user.academicYear,
    photoUrl: user.photoUrl,
    role: mapPrismaRole(user.role),
    status: mapPrismaStatus(user.status),
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export async function getUserProfileById(userId: string): Promise<UserProfile> {
  const prisma = getPrisma();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new NotFoundError("User account not found.");
  }
  return toUserProfileDto(user);
}

export async function updateMyProfile(
  userId: string,
  input: UpdateProfileInput
): Promise<UserProfile> {
  const prisma = getPrisma();
  const clean = (val: string | null | undefined) => {
    const trimmed = val?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : null;
  };

  try {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        fullName: input.fullName.trim(),
        studentId: clean(input.studentId),
        department: clean(input.department),
        academicYear: clean(input.academicYear),
        phone: clean(input.phone),
      },
    });
    return toUserProfileDto(updated);
  } catch (error) {
    mapPrismaError(error, { notFound: "User account not found." });
  }
}

export async function listUsers(params: {
  query?: string;
  role?: UserRole;
  status?: AccountStatus;
} = {}): Promise<UserProfile[]> {
  const prisma = getPrisma();
  const search = params.query?.trim();

  const users = await prisma.user.findMany({
    where: {
      ...(params.role ? { role: toPrismaRole(params.role) } : {}),
      ...(params.status ? { status: toPrismaStatus(params.status) } : {}),
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { studentId: { contains: search, mode: "insensitive" } },
              { department: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: [{ role: "desc" }, { fullName: "asc" }],
  });

  return users.map(toUserProfileDto);
}

export async function updateUserRole(
  actor: SessionUser,
  targetUserId: string,
  input: UpdateUserRoleInput
): Promise<UserProfile> {
  if (actor.role !== "admin") {
    throw new ForbiddenError("Only administrators can modify user roles.");
  }

  const prisma = getPrisma();
  const nextPrismaRole = toPrismaRole(input.role);

  return prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({ where: { id: targetUserId } });
    if (!target) {
      throw new NotFoundError("Target user not found.");
    }

    if (actor.id === targetUserId && nextPrismaRole !== PrismaUserRole.ADMIN) {
      throw new ConflictError(
        "You cannot demote your own administrator account."
      );
    }

    if (
      target.role === PrismaUserRole.ADMIN &&
      nextPrismaRole !== PrismaUserRole.ADMIN
    ) {
      const otherAdmins = await tx.user.count({
        where: {
          role: PrismaUserRole.ADMIN,
          status: PrismaAccountStatus.ACTIVE,
          id: { not: targetUserId },
        },
      });
      if (otherAdmins === 0) {
        throw new ConflictError(
          "Cannot remove the last active administrator account."
        );
      }
    }

    const updated = await tx.user.update({
      where: { id: targetUserId },
      data: { role: nextPrismaRole },
    });

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        actorRole: PrismaUserRole.ADMIN,
        action: "user.role_updated",
        entityType: "User",
        entityId: target.id,
        beforeState: { role: target.role },
        afterState: { role: updated.role },
        reason: input.reason?.trim() || "Administrator role change",
      },
    });

    return toUserProfileDto(updated);
  });
}

export async function updateUserStatus(
  actor: SessionUser,
  targetUserId: string,
  input: UpdateUserStatusInput
): Promise<UserProfile> {
  if (actor.role !== "admin") {
    throw new ForbiddenError("Only administrators can change account status.");
  }

  const prisma = getPrisma();
  const nextPrismaStatus = toPrismaStatus(input.status);

  return prisma.$transaction(async (tx) => {
    const target = await tx.user.findUnique({ where: { id: targetUserId } });
    if (!target) {
      throw new NotFoundError("Target user not found.");
    }

    if (
      actor.id === targetUserId &&
      nextPrismaStatus === PrismaAccountStatus.SUSPENDED
    ) {
      throw new ConflictError(
        "You cannot suspend your own administrator account."
      );
    }

    if (
      target.role === PrismaUserRole.ADMIN &&
      nextPrismaStatus === PrismaAccountStatus.SUSPENDED
    ) {
      const otherAdmins = await tx.user.count({
        where: {
          role: PrismaUserRole.ADMIN,
          status: PrismaAccountStatus.ACTIVE,
          id: { not: targetUserId },
        },
      });
      if (otherAdmins === 0) {
        throw new ConflictError(
          "Cannot suspend the last active administrator account."
        );
      }
    }

    const updated = await tx.user.update({
      where: { id: targetUserId },
      data: { status: nextPrismaStatus },
    });

    if (nextPrismaStatus === PrismaAccountStatus.SUSPENDED) {
      await tx.session.updateMany({
        where: { userId: targetUserId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        actorRole: PrismaUserRole.ADMIN,
        action: "user.status_updated",
        entityType: "User",
        entityId: target.id,
        beforeState: { status: target.status },
        afterState: { status: updated.status },
        reason: input.reason?.trim() || "Administrator status update",
      },
    });

    return toUserProfileDto(updated);
  });
}
