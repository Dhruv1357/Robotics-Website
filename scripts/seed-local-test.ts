/** Only the guarded, isolated local test launcher may provision these disposable accounts. */
import { PrismaClient } from "@prisma/client";
import { bootstrapFirstAdmin } from "../src/services/auth.service";

import { assertIsolatedTestDatabase } from "./local-test-boundary";

async function main() {
  assertIsolatedTestDatabase(process.env);
  const prisma = new PrismaClient();
  const adminEmail = "admin@robotics.test";
  try {
    const admin = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!admin) {
      // Actual first-admin provisioning runs only on the explicitly isolated database.
      await bootstrapFirstAdmin({ email: adminEmail, fullName: "Test Administrator", studentId: "TEST-ADMIN", allowedDomains: ["robotics.test"] });
    }
    for (const account of [
      { email: "coordinator@robotics.test", fullName: "Test Coordinator", role: "COORDINATOR" as const, studentId: "TEST-COORD" },
      { email: "member@robotics.test", fullName: "Test Member", role: "MEMBER" as const, studentId: "TEST-MEMBER" },
    ]) {
      // Preserve any changes deliberately made during testing; never silently reset roles.
      await prisma.user.upsert({ where: { email: account.email }, update: {},
        create: { ...account, emailVerified: true, oidcSubject: `dev:${account.email}` } });
    }
    const users = await prisma.user.findMany({ where: { email: { in: [adminEmail, "coordinator@robotics.test", "member@robotics.test"] } }, select: { email: true, role: true } });
    console.log("Isolated test accounts:", users.map(user => `${user.email} (${user.role})`).join(", "));
  } finally {
    await prisma.$disconnect();
    // bootstrapFirstAdmin uses the shared Prisma singleton.
    await globalThis.__roboticsPrisma?.$disconnect();
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : "Local test seed failed.");
  process.exitCode = 1;
});
