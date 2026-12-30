import { ForbiddenError } from "@/lib/errors";

if (typeof window !== "undefined") {
  throw new Error("Development auth helpers must never be imported in client code.");
}

export interface DevAuthEnv {
  NODE_ENV?: string;
  VERCEL_ENV?: string;
  ENABLE_DEV_AUTH?: string;
}

/**
 * Development authentication is strictly isolated and unavailable in production.
 * It is active ONLY when NODE_ENV !== "production", VERCEL_ENV !== "production",
 * and ENABLE_DEV_AUTH === "true" are all explicitly satisfied.
 */
export function isDevAuthEnabled(
  env: DevAuthEnv = process.env
): boolean {
  if (env.NODE_ENV !== "development") {
    return false;
  }
  if (env.VERCEL_ENV === "production") {
    return false;
  }
  return env.ENABLE_DEV_AUTH === "true";
}

export function assertDevAuthEnabled(
  env: DevAuthEnv = process.env
): void {
  if (!isDevAuthEnabled(env)) {
    throw new ForbiddenError("Development authentication is disabled.");
  }
}
