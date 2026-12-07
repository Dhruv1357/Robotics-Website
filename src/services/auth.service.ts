import { FieldValue } from "firebase-admin/firestore";
import {
  DEFAULT_BRANDING,
  SESSION_EXPIRY_MS,
} from "@/lib/constants";
import {
  extractEmailDomain,
  isEmailDomainAllowed,
  normalizeDomain,
  parseAllowedDomainsEnv,
} from "@/lib/auth/domains";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} from "@/lib/errors";
import {
  getAdminAuth,
  getAdminDb,
  isFirebaseAdminConfigured,
} from "@/lib/firebase/admin";
import type {
  AuthSettings,
  BrandingSettings,
  SessionUser,
  UserRole,
} from "@/types/domain";

export async function getAuthSettings(): Promise<AuthSettings> {
  if (!isFirebaseAdminConfigured()) {
    return {
      allowedEmailDomains: parseAllowedDomainsEnv(process.env.ALLOWED_EMAIL_DOMAINS),
      requireEmailVerification: true,
    };
  }

  const db = getAdminDb();
  const snap = await db.collection("settings").doc("auth").get();
  if (!snap.exists) {
    return {
      allowedEmailDomains: parseAllowedDomainsEnv(process.env.ALLOWED_EMAIL_DOMAINS),
      requireEmailVerification: true,
    };
  }

  const data = snap.data() || {};
  const configuredDomains = Array.isArray(data.allowedEmailDomains)
    ? data.allowedEmailDomains
        .filter((item): item is string => typeof item === "string")
        .map(normalizeDomain)
        .filter(Boolean)
    : [];

  return {
    allowedEmailDomains:
      configuredDomains.length > 0
        ? configuredDomains
        : parseAllowedDomainsEnv(process.env.ALLOWED_EMAIL_DOMAINS),
    requireEmailVerification:
      typeof data.requireEmailVerification === "boolean"
        ? data.requireEmailVerification
        : true,
  };
}

export async function getBrandingSettings(): Promise<BrandingSettings> {
  if (!isFirebaseAdminConfigured()) {
    return DEFAULT_BRANDING;
  }

  try {
    const db = getAdminDb();
    const snap = await db.collection("settings").doc("branding").get();
    if (!snap.exists) {
      return DEFAULT_BRANDING;
    }
    const data = snap.data() || {};
    return {
      labName:
        typeof data.labName === "string" && data.labName.trim().length > 0
          ? data.labName.trim()
          : DEFAULT_BRANDING.labName,
      clubName:
        typeof data.clubName === "string" && data.clubName.trim().length > 0
          ? data.clubName.trim()
          : DEFAULT_BRANDING.clubName,
      supportEmail:
        typeof data.supportEmail === "string" ? data.supportEmail : null,
      logoUrl: typeof data.logoUrl === "string" ? data.logoUrl : null,
    };
  } catch {
    return DEFAULT_BRANDING;
  }
}

export interface SyncSessionParams {
  idToken: string;
  fullName?: string;
  studentId?: string;
  department?: string;
  academicYear?: string;
}

export async function syncUserAndCreateSession(
  params: SyncSessionParams
): Promise<{ sessionCookie: string; user: SessionUser }> {
  const adminAuth = getAdminAuth();
  const db = getAdminDb();

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(params.idToken, true);
  } catch {
    throw new UnauthorizedError("Invalid or expired authentication token.");
  }

  const email = decoded.email?.trim().toLowerCase();
  if (!email) {
    throw new UnauthorizedError("Authenticated account is missing an email.");
  }

  const authSettings = await getAuthSettings();
  if (authSettings.requireEmailVerification && !decoded.email_verified) {
    throw new ForbiddenError(
      "Please verify your college email address before signing in."
    );
  }

  const userRef = db.collection("users").doc(decoded.uid);
  const existingSnap = await userRef.get();

  // Existing admins retain access even if domains are updated; new/member users must match allowed domains.
  const existingRole = existingSnap.exists
    ? (existingSnap.data()?.role as UserRole | undefined)
    : undefined;

  if (existingRole !== "admin") {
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

  let finalRole: UserRole = "member";
  let finalStatus: "active" | "suspended" = "active";
  let finalFullName =
    params.fullName?.trim() || decoded.name?.trim() || email.split("@")[0] || "Member";
  let finalStudentId = params.studentId?.trim() || "";
  const finalPhotoUrl = decoded.picture ?? null;

  if (!existingSnap.exists) {
    await userRef.set({
      uid: decoded.uid,
      fullName: finalFullName,
      email,
      emailVerified: Boolean(decoded.email_verified),
      phone: null,
      phoneVerified: false,
      studentId: finalStudentId,
      department: params.department?.trim() || null,
      academicYear: params.academicYear?.trim() || null,
      photoUrl: finalPhotoUrl,
      role: "member",
      status: "active",
      notificationPreferences: {
        emailEnabled: true,
        smsEnabled: false,
        smsConsentAt: null,
      },
      activeBorrowCount: 0,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  } else {
    const existingData = existingSnap.data() || {};
    finalRole = (existingData.role as UserRole) || "member";
    finalStatus = (existingData.status as "active" | "suspended") || "active";
    finalFullName = existingData.fullName || finalFullName;
    finalStudentId = existingData.studentId || finalStudentId;

    if (finalStatus === "suspended") {
      throw new ForbiddenError(
        "Your account has been suspended. Contact a lab administrator."
      );
    }

    await userRef.update({
      emailVerified: Boolean(decoded.email_verified),
      ...(finalPhotoUrl ? { photoUrl: finalPhotoUrl } : {}),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }

  const currentClaimRole = decoded.role as UserRole | undefined;
  if (currentClaimRole !== finalRole) {
    await adminAuth.setCustomUserClaims(decoded.uid, { role: finalRole });
  }

  const sessionCookie = await adminAuth.createSessionCookie(params.idToken, {
    expiresIn: SESSION_EXPIRY_MS,
  });

  return {
    sessionCookie,
    user: {
      uid: decoded.uid,
      email,
      emailVerified: Boolean(decoded.email_verified),
      role: finalRole,
      status: finalStatus,
      fullName: finalFullName,
      studentId: finalStudentId,
      photoUrl: finalPhotoUrl,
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
): Promise<{ uid: string; email: string; allowedDomains: string[] }> {
  const adminAuth = getAdminAuth();
  const db = getAdminDb();

  const normalizedEmail = params.email.trim().toLowerCase();
  const emailDomain = extractEmailDomain(normalizedEmail);
  if (!emailDomain) {
    throw new ForbiddenError("A valid administrator email address is required.");
  }

  let authUser;
  try {
    authUser = await adminAuth.getUserByEmail(normalizedEmail);
  } catch {
    throw new NotFoundError(
      `No Firebase Auth user found for ${normalizedEmail}. Create and verify the account first.`
    );
  }

  if (!authUser.emailVerified) {
    throw new ForbiddenError(
      "The administrator email must be verified in Firebase Auth before bootstrapping."
    );
  }

  const domainsToSet =
    params.allowedDomains && params.allowedDomains.length > 0
      ? Array.from(new Set(params.allowedDomains.map(normalizeDomain)))
      : [emailDomain];

  await db.runTransaction(async (tx) => {
    const existingAdmins = await tx.get(
      db.collection("users").where("role", "==", "admin").limit(1)
    );

    if (!existingAdmins.empty) {
      throw new ConflictError(
        "System bootstrap is locked because an administrator already exists."
      );
    }

    const userRef = db.collection("users").doc(authUser.uid);
    const existingUser = await tx.get(userRef);

    if (existingUser.exists) {
      tx.update(userRef, {
        role: "admin",
        status: "active",
        emailVerified: true,
        ...(params.fullName ? { fullName: params.fullName.trim() } : {}),
        ...(params.studentId ? { studentId: params.studentId.trim() } : {}),
        updatedAt: FieldValue.serverTimestamp(),
      });
    } else {
      tx.set(userRef, {
        uid: authUser.uid,
        fullName:
          params.fullName?.trim() || authUser.displayName || "Lab Administrator",
        email: normalizedEmail,
        emailVerified: true,
        phone: null,
        phoneVerified: false,
        studentId: params.studentId?.trim() || "ADMIN-001",
        department: null,
        academicYear: null,
        photoUrl: authUser.photoURL ?? null,
        role: "admin",
        status: "active",
        notificationPreferences: {
          emailEnabled: true,
          smsEnabled: false,
          smsConsentAt: null,
        },
        activeBorrowCount: 0,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    const authSettingsRef = db.collection("settings").doc("auth");
    tx.set(
      authSettingsRef,
      {
        allowedEmailDomains: domainsToSet,
        requireEmailVerification: true,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: authUser.uid,
      },
      { merge: true }
    );

    const brandingRef = db.collection("settings").doc("branding");
    const brandingSnap = await tx.get(brandingRef);
    if (!brandingSnap.exists) {
      tx.set(brandingRef, {
        labName: DEFAULT_BRANDING.labName,
        clubName: DEFAULT_BRANDING.clubName,
        supportEmail: null,
        logoUrl: null,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: authUser.uid,
      });
    }

    const auditRef = db.collection("auditLogs").doc();
    tx.set(auditRef, {
      id: auditRef.id,
      actorId: authUser.uid,
      actorEmail: normalizedEmail,
      actorRole: "admin",
      action: "admin.bootstrapped",
      targetCollection: "users",
      targetId: authUser.uid,
      beforeState: existingUser.exists ? existingUser.data() : null,
      afterState: { role: "admin", allowedEmailDomains: domainsToSet },
      reason: "Initial administrator provisioning",
      createdAt: FieldValue.serverTimestamp(),
    });
  });

  await adminAuth.setCustomUserClaims(authUser.uid, { role: "admin" });

  return {
    uid: authUser.uid,
    email: normalizedEmail,
    allowedDomains: domainsToSet,
  };
}
