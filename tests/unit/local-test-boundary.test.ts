import { describe, expect, it } from "vitest";
import { assertIsolatedTestDatabase } from "../../scripts/local-test-boundary";

const url = "postgresql://robotics_test:dummy@127.0.0.1:55439/robotics_lab_test?schema=public";
const local: NodeJS.ProcessEnv = {
  NODE_ENV: "development", VERCEL_ENV: "development", ROBOTICS_LOCAL_TEST: "true",
  ENABLE_DEV_AUTH: "true", ALLOWED_EMAIL_DOMAINS: "robotics.test",
  DATABASE_URL: url, DATABASE_URL_UNPOOLED: url,
};

describe("local-only test account guard", () => {
  it("accepts only the explicitly isolated test connection", () => {
    expect(() => assertIsolatedTestDatabase(local)).not.toThrow();
  });
  it.each([
    { NODE_ENV: "production" },
    { VERCEL_ENV: "production" },
    { ENABLE_DEV_AUTH: "false" },
    { ROBOTICS_LOCAL_TEST: "false" },
    { ALLOWED_EMAIL_DOMAINS: "pwioi.com" },
    { DATABASE_URL_UNPOOLED: url.replace("55439", "5432") },
    { DATABASE_URL: undefined },
  ])("rejects unsafe test configuration %o", overrides => {
    expect(() => assertIsolatedTestDatabase({ ...local, ...overrides })).toThrow();
  });
  it.each([
    url.replace("127.0.0.1", "example.test"),
    url.replace("55439", "5432"),
    url.replace("/robotics_lab_test", "/neondb"),
    url.replace("robotics_test:", "postgres:"),
  ])("rejects even matching pooled and direct URLs for an unintended database", wrong => {
    expect(() => assertIsolatedTestDatabase({ ...local, DATABASE_URL: wrong, DATABASE_URL_UNPOOLED: wrong })).toThrow();
  });
});
