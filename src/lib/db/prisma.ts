import { PrismaClient } from "@prisma/client";
import { ConfigurationError } from "@/lib/errors";

if (typeof window !== "undefined") {
  throw new Error("PrismaClient must never be imported in client code.");
}

declare global {
  var __roboticsPrisma: PrismaClient | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getPrisma(): PrismaClient {
  if (!isDatabaseConfigured()) {
    throw new ConfigurationError(
      "Database connection is not configured. Set DATABASE_URL and DATABASE_URL_UNPOOLED in your environment."
    );
  }

  if (!globalThis.__roboticsPrisma) {
    globalThis.__roboticsPrisma = new PrismaClient({
      log:
        process.env.NODE_ENV === "development"
          ? ["warn", "error"]
          : ["error"],
    });
  }

  return globalThis.__roboticsPrisma;
}
