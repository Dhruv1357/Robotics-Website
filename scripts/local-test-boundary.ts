/** Fail closed before any test identity provisioning; never target a shared or hosted database. */
export function assertIsolatedTestDatabase(env: Readonly<Record<string, string | undefined>>) {
  let url: URL;
  try {
    url = new URL(env.DATABASE_URL ?? "");
  } catch {
    throw new Error("Refusing to seed accounts outside the dedicated localhost test database.");
  }
  if (env.ROBOTICS_LOCAL_TEST !== "true" || env.NODE_ENV !== "development" ||
      env.VERCEL_ENV === "production" || env.ENABLE_DEV_AUTH !== "true" ||
      env.ALLOWED_EMAIL_DOMAINS !== "robotics.test" ||
      env.DATABASE_URL !== env.DATABASE_URL_UNPOOLED ||
      url.protocol !== "postgresql:" || url.hostname !== "127.0.0.1" || url.port !== "55439" ||
      url.pathname !== "/robotics_lab_test" || url.username !== "robotics_test") {
    throw new Error("Refusing to seed accounts outside the dedicated localhost test database.");
  }
}
