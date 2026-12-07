import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE_NAME } from "@/lib/constants";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { hasAnyRole, hasMinRole } from "@/lib/auth/rbac";
import { getAdminAuth, getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import type { SessionUser, UserProfile, UserRole } from "@/types/domain";

export async function getServerSession(): Promise<SessionUser | null> {
  if (!isFirebaseAdminConfigured()) {
    return null;
  }

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) {
    return null;
  }

  try {
    const adminAuth = getAdminAuth();
    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);

    const db = getAdminDb();
    const userDoc = await db.collection("users").doc(decoded.uid).get();
    if (!userDoc.exists) {
      return null;
    }

    const data = userDoc.data() as Partial<UserProfile>;
    if (data.status !== "active") {
      return null;
    }

    return {
      uid: decoded.uid,
      email: data.email || decoded.email || "",
      emailVerified: Boolean(decoded.email_verified),
      role: (data.role as UserRole) || "member",
      status: data.status,
      fullName: data.fullName || decoded.name || "Member",
      studentId: data.studentId || "",
      photoUrl: data.photoUrl ?? null,
    };
  } catch {
    return null;
  }
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getServerSession();
  if (!session) {
    throw new UnauthorizedError("Please sign in with a verified college account.");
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
