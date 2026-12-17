import { bootstrapAdminSchema } from "../src/schemas/auth";
import { bootstrapFirstAdmin } from "../src/services/auth.service";

function parseArgs(argv: string[]) {
  const result: Record<string, string> = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg?.startsWith("--")) {
      const key = arg.slice(2);
      const val = argv[i + 1];
      if (val && !val.startsWith("--")) {
        result[key] = val;
        i += 1;
      }
    }
  }
  return result;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const rawEmail = args.email;
  if (!rawEmail) {
    console.error(
      "Usage: npm run bootstrap:admin -- --email admin@pwioi.com [--domain pwioi.com] [--name 'Admin Name'] [--student-id ADMIN-01]"
    );
    process.exit(1);
  }

  const allowedDomains = args.domain
    ? args.domain
        .split(",")
        .map((d) => d.trim().toLowerCase())
        .filter(Boolean)
    : undefined;

  const parsed = bootstrapAdminSchema.safeParse({
    email: rawEmail,
    fullName: args.name,
    studentId: args["student-id"],
    allowedDomains,
  });

  if (!parsed.success) {
    console.error("Invalid bootstrap arguments:", parsed.error.flatten());
    process.exit(1);
  }

  const outcome = await bootstrapFirstAdmin(parsed.data);
  console.log("First administrator provisioned successfully:", outcome);
}

main().catch((err) => {
  console.error("Admin bootstrap failed:", err);
  process.exit(1);
});
