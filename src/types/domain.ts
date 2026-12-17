export type UserRole = "member" | "coordinator" | "admin";

export type AccountStatus = "active" | "suspended";

export type TrackingMode = "quantity" | "individual";

export type ReturnPolicy = "return_expected" | "project_allocation";

export type RequestStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled"
  | "fulfilled"
  | "expired";

export type BorrowStatus =
  | "active"
  | "partially_returned"
  | "returned"
  | "allocated"
  | "closed_with_issues";

export interface UserProfile {
  id: string;
  oidcSubject: string | null;
  fullName: string;
  email: string;
  emailVerified: boolean;
  phone: string | null;
  phoneVerified: boolean;
  studentId: string | null;
  department: string | null;
  academicYear: string | null;
  photoUrl: string | null;
  role: UserRole;
  status: AccountStatus;
  createdAt: string;
  updatedAt: string;
}

export interface SessionUser {
  id: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  status: AccountStatus;
  fullName: string;
  studentId: string | null;
  photoUrl: string | null;
}

export interface OidcIdentity {
  subject: string;
  email: string;
  emailVerified: boolean;
  fullName: string;
  studentId?: string | null;
  picture?: string | null;
}

export interface BrandingSettings {
  labName: string;
  clubName: string;
  supportEmail: string | null;
  logoUrl: string | null;
}

export interface AuthSettings {
  allowedEmailDomains: string[];
  requireEmailVerification: boolean;
}
