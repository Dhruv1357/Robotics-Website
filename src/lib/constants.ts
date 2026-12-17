import type { BrandingSettings } from "@/types/domain";

export const SESSION_COOKIE_NAME = "__session";
export const OIDC_TX_COOKIE_NAME = "__oidc_tx";
export const OIDC_TX_EXPIRY_SECONDS = 10 * 60; // 10 minutes
export const SESSION_EXPIRY_MS = 5 * 24 * 60 * 60 * 1000; // 5 days
export const SESSION_EXPIRY_SECONDS = 5 * 24 * 60 * 60;

export const INTENDED_COLLEGE_DOMAIN = "pwioi.com";

export const DEFAULT_BRANDING: BrandingSettings = {
  labName: process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Robotics Lab",
  clubName: "Robotics Club Management",
  supportEmail: null,
  logoUrl: null,
};

export const ROLE_LABELS = {
  member: "Member",
  coordinator: "Coordinator",
  admin: "Administrator",
} as const;
