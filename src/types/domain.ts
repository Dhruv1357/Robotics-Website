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

export interface NotificationPreferences {
  emailEnabled: boolean;
  smsEnabled: boolean;
  smsConsentAt: string | null;
}

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  phone: string | null;
  phoneVerified: boolean;
  studentId: string;
  department: string | null;
  academicYear: string | null;
  photoUrl: string | null;
  role: UserRole;
  status: AccountStatus;
  notificationPreferences: NotificationPreferences;
  activeBorrowCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface SessionUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  status: AccountStatus;
  fullName: string;
  studentId: string;
  photoUrl: string | null;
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
