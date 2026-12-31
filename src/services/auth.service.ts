import { AccountStatus, Prisma, UserRole as PrismaUserRole } from "@prisma/client";
import { DEFAULT_BRANDING } from "@/lib/constants";
import {
  extractEmailDomain,
  isEmailDomainAllowed,
  normalizeDomain,
  parseAllowedDomainsEnv,
} from "@/lib/auth/domains";
import {
  createUserSession,
  mapPrismaRole,
  mapPrismaStatus,
  type SessionClientMeta,
} from "@/lib/auth/session";
import { getPrisma, isDatabaseConfigured } from "@/lib/db/prisma";
import {
  ConflictError,
  ForbiddenError,
  UnauthorizedError,
} from "@/lib/errors";
import type {
  AuthSettings,
  BrandingSettings,
  OidcIdentity,
  SessionUser,
} from "@/types/domain";

if (typeof window !== "undefined") {
  throw new Error("Auth service must never be imported in client code.");
}

export async function getAuthSettings(): Promise<AuthSettings> {
  const envFallback = parseAllowedDomainsEnv(process.env.ALLOWED_EMAIL_DOMAINS);
  if (!isDatabaseConfigured()) {
    return {
      allowedEmailDomains: envFallback,
      requireEmailVerification: true,
    };
  }

  try {
    const prisma = getPrisma();
    const setting = await prisma.systemSetting.findUnique({
      where: { key: "auth" },
    });

    if (!setting || typeof setting.value !== "object" || setting.value === null) {
      return {
        allowedEmailDomains: envFallback,
        requireEmailVerification: true,
      };
    }

    const raw = setting.value as Record<string, unknown>;
    const configuredDomains = Array.isArray(raw.allowedEmailDomains)
      ? raw.allowedEmailDomains
          .filter((item): item is string => typeof item === "string")
          .map(normalizeDomain)
          .filter(Boolean)
      : [];

    return {
      allowedEmailDomains: Array.isArray(raw.allowedEmailDomains) ? configuredDomains : envFallback,
      requireEmailVerification: true,
    };
  } catch {
    // A temporary database error must not broaden the allowed domain policy.
    return {
      allowedEmailDomains: [],
      requireEmailVerification: true,
    };
  }
}

export async function getBrandingSettings(): Promise<BrandingSettings> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_BRANDING;
  }

  try {
    const prisma = getPrisma();
    const setting = await prisma.systemSetting.findUnique({
      where: { key: "branding" },
    });

    if (!setting || typeof setting.value !== "object" || setting.value === null) {
      return DEFAULT_BRANDING;
    }

    const raw = setting.value as Record<string, unknown>;
    return {
      labName:
        typeof raw.labName === "string" && raw.labName.trim().length > 0
          ? raw.labName.trim()
          : DEFAULT_BRANDING.labName,
      clubName:
        typeof raw.clubName === "string" && raw.clubName.trim().length > 0
          ? raw.clubName.trim()
          : DEFAULT_BRANDING.clubName,
      supportEmail:
        typeof raw.supportEmail === "string" ? raw.supportEmail : null,
      logoUrl: typeof raw.logoUrl === "string" ? raw.logoUrl : null,
    };
  } catch {
    return DEFAULT_BRANDING;
  }
}

export async function authenticateVerifiedIdentity(
  identity: OidcIdentity,
  meta: SessionClientMeta = {},
  profileOverrides: {
    fullName?: string;
    studentId?: string;
    department?: string;
    academicYear?: string;
  } = {}
): Promise<{ sessionToken: string; user: SessionUser }> {
  const prisma = getPrisma();
  const email = identity.email.trim().toLowerCase();
  if (!email) {
    throw new UnauthorizedError("Authenticated identity is missing an email.");
  }

  const authSettings = await getAuthSettings();
  // A verified identity is mandatory, including the first administrator.
  if (!identity.emailVerified) {
    throw new ForbiddenError(
      "Please verify your college email address before signing in."
    );
  }

  const [subjectUser, emailUser] = await Promise.all([
    prisma.user.findUnique({ where: { oidcSubject: identity.subject } }),
    prisma.user.findUnique({ where: { email } }),
  ]);
  if (
    (subjectUser && subjectUser.email !== email) ||
    (emailUser?.oidcSubject && emailUser.oidcSubject !== identity.subject) ||
    (subjectUser && emailUser && subjectUser.id !== emailUser.id)
  ) {
    throw new ForbiddenError("Authenticated identity does not match the existing account.");
  }
  const existingUser = subjectUser ?? emailUser;

  // Existing admins retain access even if domains change; non-admin logins enforce allowed college domains.
  if (existingUser?.role !== PrismaUserRole.ADMIN) {
    if (authSettings.allowedEmailDomains.length === 0) {
      throw new ForbiddenError(
        "College email domains have not been configured yet. An administrator must bootstrap the system first."
      );
    }
    if (!isEmailDomainAllowed(email, authSettings.allowedEmailDomains)) {
      throw new ForbiddenError(
        "This email domain is not authorized for this robotics lab."
      );
    }
  }

  if (existingUser && existingUser.status === AccountStatus.SUSPENDED) {
    throw new ForbiddenError(
      "Your account has been suspended. Contact a lab administrator."
    );
  }

  const resolvedName =
    profileOverrides.fullName?.trim() ||
    identity.fullName?.trim() ||
    email.split("@")[0] ||
    "Member";

  let savedUser;
  if (!existingUser) {
    savedUser = await prisma.user.create({
      data: {
        oidcSubject: identity.subject,
        email,
        emailVerified: identity.emailVerified,
        fullName: resolvedName,
        studentId:
          profileOverrides.studentId?.trim() ||
          identity.studentId?.trim() ||
          null,
        department: profileOverrides.department?.trim() || null,
        academicYear: profileOverrides.academicYear?.trim() || null,
        photoUrl: identity.picture ?? null,
        role: PrismaUserRole.MEMBER,
        status: AccountStatus.ACTIVE,
      },
    });
  } else {
    savedUser = await prisma.user.update({
      where: {
        id: existingUser.id,
        email,
        OR: [{ oidcSubject: null }, { oidcSubject: identity.subject }],
      },
      data: {
        oidcSubject: identity.subject,
        emailVerified: existingUser.emailVerified || identity.emailVerified,
        ...(identity.picture && !existingUser.photoUrl
          ? { photoUrl: identity.picture }
          : {}),
      },
    });
  }

  const sessionToken = await createUserSession(savedUser.id, meta);

  return {
    sessionToken,
    user: {
      id: savedUser.id,
      email: savedUser.email,
      emailVerified: savedUser.emailVerified,
      role: mapPrismaRole(savedUser.role),
      status: mapPrismaStatus(savedUser.status),
      fullName: savedUser.fullName,
      studentId: savedUser.studentId,
      photoUrl: savedUser.photoUrl,
    },
  };
}

export interface BootstrapAdminParams {
  email: string;
  fullName?: string;
  studentId?: string;
  allowedDomains?: string[];
}

export async function bootstrapFirstAdmin(
  params: BootstrapAdminParams
): Promise<{ id: string; email: string; allowedDomains: string[] }> {
  const prisma = getPrisma();
  const normalizedEmail = params.email.trim().toLowerCase();
  const emailDomain = extractEmailDomain(normalizedEmail);
  if (!emailDomain) {
    throw new ForbiddenError("A valid administrator email address is required.");
  }

  const domainsToSet =
    params.allowedDomains && params.allowedDomains.length > 0
      ? Array.from(new Set(params.allowedDomains.map(normalizeDomain)))
      : [emailDomain];

  return prisma.$transaction(async (tx) => {
    const existingAdmin = await tx.user.findFirst({
      where: { role: PrismaUserRole.ADMIN },
      select: { id: true },
    });

    if (existingAdmin) {
      throw new ConflictError(
        "System bootstrap is locked because an administrator already exists."
      );
    }

    const existingUser = await tx.user.findUnique({
      where: { email: normalizedEmail },
    });

    const adminUser = existingUser
      ? await tx.user.update({
          where: { id: existingUser.id },
          data: {
            role: PrismaUserRole.ADMIN,
            status: AccountStatus.ACTIVE,
            emailVerified: true,
            ...(params.fullName ? { fullName: params.fullName.trim() } : {}),
            ...(params.studentId ? { studentId: params.studentId.trim() } : {}),
          },
        })
      : await tx.user.create({
          data: {
            email: normalizedEmail,
            emailVerified: true,
            fullName: params.fullName?.trim() || "Lab Administrator",
            studentId: params.studentId?.trim() || "ADMIN-001",
            role: PrismaUserRole.ADMIN,
            status: AccountStatus.ACTIVE,
          },
        });

    await tx.systemSetting.upsert({
      where: { key: "auth" },
      update: {
        value: {
          allowedEmailDomains: domainsToSet,
          requireEmailVerification: true,
        },
        updatedById: adminUser.id,
      },
      create: {
        key: "auth",
        value: {
          allowedEmailDomains: domainsToSet,
          requireEmailVerification: true,
        },
        updatedById: adminUser.id,
      },
    });

    const existingBranding = await tx.systemSetting.findUnique({
      where: { key: "branding" },
    });
    if (!existingBranding) {
      await tx.systemSetting.create({
        data: {
          key: "branding",
          value: {
            labName: DEFAULT_BRANDING.labName,
            clubName: DEFAULT_BRANDING.clubName,
            supportEmail: DEFAULT_BRANDING.supportEmail,
            logoUrl: DEFAULT_BRANDING.logoUrl,
          },
          updatedById: adminUser.id,
        },
      });
    }

    await tx.auditLog.create({
      data: {
        actorId: adminUser.id,
        actorRole: PrismaUserRole.ADMIN,
        action: "admin.bootstrapped",
        entityType: "User",
        entityId: adminUser.id,
        beforeState: existingUser
          ? ({
              role: existingUser.role,
              status: existingUser.status,
            } satisfies Prisma.InputJsonValue)
          : Prisma.JsonNull,
        afterState: {
          role: "ADMIN",
          allowedEmailDomains: domainsToSet,
        },
        reason: "Initial administrator CLI provisioning",
      },
    });

    return {
      id: adminUser.id,
      email: adminUser.email,
      allowedDomains: domainsToSet,
    };
  }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }).catch((error: unknown) => {
    if (error instanceof Prisma.PrismaClientKnownRequestError &&
        (error.code === "P2034" || error.code === "P2002")) {
      throw new ConflictError("Concurrent administrator bootstrap detected. Recheck the current administrator before retrying.");
    }
    throw error;
  });
}
