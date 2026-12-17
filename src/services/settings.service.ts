import { Prisma, UserRole as PrismaUserRole } from "@prisma/client";
import { normalizeDomain } from "@/lib/auth/domains";
import { getPrisma } from "@/lib/db/prisma";
import { ForbiddenError } from "@/lib/errors";
import type { UpdateSettingsInput } from "@/schemas/user";
import { getAuthSettings, getBrandingSettings } from "@/services/auth.service";
import type { AuthSettings, BrandingSettings, SessionUser } from "@/types/domain";

if (typeof window !== "undefined") {
  throw new Error("Settings service must never be imported in client code.");
}

export interface SystemSettingsBundle {
  branding: BrandingSettings;
  auth: AuthSettings;
}

export async function getSystemSettings(): Promise<SystemSettingsBundle> {
  const [branding, auth] = await Promise.all([
    getBrandingSettings(),
    getAuthSettings(),
  ]);
  return { branding, auth };
}

export async function updateSystemSettings(
  actor: SessionUser,
  input: UpdateSettingsInput
): Promise<SystemSettingsBundle> {
  if (actor.role !== "admin") {
    throw new ForbiddenError("Only administrators can modify system settings.");
  }

  const prisma = getPrisma();
  const previous = await getSystemSettings();

  const normalizedBranding: BrandingSettings = {
    labName: input.branding.labName.trim(),
    clubName: input.branding.clubName.trim(),
    supportEmail: input.branding.supportEmail?.trim() || null,
    logoUrl: input.branding.logoUrl?.trim() || null,
  };

  const normalizedDomains = Array.from(
    new Set(input.auth.allowedEmailDomains.map(normalizeDomain).filter(Boolean))
  );

  const normalizedAuth: AuthSettings = {
    allowedEmailDomains: normalizedDomains,
    requireEmailVerification: input.auth.requireEmailVerification,
  };

  await prisma.$transaction(async (tx) => {
    await tx.systemSetting.upsert({
      where: { key: "branding" },
      update: {
        value: normalizedBranding as unknown as Prisma.InputJsonValue,
        updatedById: actor.id,
      },
      create: {
        key: "branding",
        value: normalizedBranding as unknown as Prisma.InputJsonValue,
        updatedById: actor.id,
      },
    });

    await tx.systemSetting.upsert({
      where: { key: "auth" },
      update: {
        value: normalizedAuth as unknown as Prisma.InputJsonValue,
        updatedById: actor.id,
      },
      create: {
        key: "auth",
        value: normalizedAuth as unknown as Prisma.InputJsonValue,
        updatedById: actor.id,
      },
    });

    await tx.auditLog.create({
      data: {
        actorId: actor.id,
        actorRole: PrismaUserRole.ADMIN,
        action: "settings.updated",
        entityType: "SystemSetting",
        entityId: "branding+auth",
        beforeState: previous as unknown as Prisma.InputJsonValue,
        afterState: {
          branding: normalizedBranding,
          auth: normalizedAuth,
        } as unknown as Prisma.InputJsonValue,
        reason: "Administrator system settings update",
      },
    });
  });

  return {
    branding: normalizedBranding,
    auth: normalizedAuth,
  };
}
