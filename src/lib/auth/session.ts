import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { UserRole as PrismaUserRole, AccountStatus as PrismaAccountStatus } from "@prisma/client";
import { SESSION_COOKIE_NAME, SESSION_EXPIRY_MS } from "@/lib/constants";
import { getPrisma, isDatabaseConfigured } from "@/lib/db/prisma";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { hasAnyRole, hasMinRole } from "@/lib/auth/rbac";
import type { AccountStatus, SessionUser, UserRole } from "@/types/domain";

if (typeof window !== "undefined") {
  throw new Error("Session helpers must never be imported in client code.");
}

export function mapPrismaRole(role: PrismaUserRole): UserRole {
  switch (role) {
    case "ADMIN":
      return "admin";
    case "COORDINATOR":
      return "coordinator";
    default:
      return "member";
  }
}

export function mapPrismaStatus(status: PrismaAccountStatus): AccountStatus {
  return status === "SUSPENDED" ? "suspended" : "active";
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export interface SessionClientMeta {
  ipAddress?: string | null;
  userAgent?: string | null;
}

export async function createUserSession(
  userId: string,
  meta: SessionClientMeta = {}
): Promise<string> {
  const prisma = getPrisma();
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_EXPIRY_MS);

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
      ipAddress: meta.ipAddress ?? null,
      userAgent: meta.userAgent ?? null,
    },
  });

  return rawToken;
}

export async function revokeSessionByToken(rawToken: string): Promise<void> {
  if (!rawToken || !isDatabaseConfigured()) {
    return;
  }

  const prisma = getPrisma();
  const tokenHash = hashSessionToken(rawToken);
  await prisma.session.updateMany({
    where: {
      tokenHash,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

export async function getServerSession(): Promise<SessionUser | null> {
  if (!isDatabaseConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  try {
    const prisma = getPrisma();
    const tokenHash = hashSessionToken(rawToken);

    const sessionRecord = await prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!sessionRecord || sessionRecord.revokedAt !== null) {
      return null;
    }

    if (sessionRecord.expiresAt <= new Date()) {
      return null;
    }

    const { user } = sessionRecord;
    if (user.status !== "ACTIVE") {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      emailVerified: user.emailVerified,
      role: mapPrismaRole(user.role),
      status: mapPrismaStatus(user.status),
      fullName: user.fullName,
      studentId: user.studentId,
      photoUrl: user.photoUrl,
    };
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getServerSession();
  if (!session) {
    throw new UnauthorizedError(
      "Please sign in with a verified college account."
    );
  }
  if (!session.emailVerified) {
    throw new ForbiddenError("College email verification is required.");
  }
  return session;
}

export async function requireRole(
  allowedRoles: readonly UserRole[]
): Promise<SessionUser> {
  const session = await requireSession();
  if (!hasAnyRole(session.role, allowedRoles)) {
    throw new ForbiddenError(
      "Insufficient permissions for this operation."
    );
  }
  return session;
}

export async function requireMinRole(minRole: UserRole): Promise<SessionUser> {
  const session = await requireSession();
  if (!hasMinRole(session.role, minRole)) {
    throw new ForbiddenError(
      "Insufficient permissions for this operation."
    );
  }
  return session;
}

export async function requirePageSession(
  minRole: UserRole = "member"
): Promise<SessionUser> {
  const session = await getServerSession();
  if (!session) {
    redirect("/login");
  }
  if (!session.emailVerified) {
    redirect("/verify-email");
  }
  if (!hasMinRole(session.role, minRole)) {
    redirect("/dashboard?denied=1");
  }
  return session;
}
