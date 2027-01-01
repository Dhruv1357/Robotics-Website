import { NextResponse } from "next/server";
import { isOidcConfigured } from "@/lib/auth/oidc";
import { getPrisma, isDatabaseConfigured } from "@/lib/db/prisma";

export async function GET() {
  const databaseConfigured = isDatabaseConfigured();
  let databaseConnected = false;

  if (databaseConfigured) {
    try {
      const prisma = getPrisma();
      await prisma.$queryRaw`SELECT 1`;
      databaseConnected = true;
    } catch {
      databaseConnected = false;
    }
  }

  return NextResponse.json({
    status: "ok",
    phase: 3,
    databaseConfigured,
    databaseConnected,
    oidcConfigured: isOidcConfigured(),
    timestamp: new Date().toISOString(),
  });
}
