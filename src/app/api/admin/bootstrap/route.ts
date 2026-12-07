import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  ConfigurationError,
  ForbiddenError,
  toErrorResponse,
  ValidationError,
} from "@/lib/errors";
import { bootstrapAdminSchema } from "@/schemas/auth";
import { bootstrapFirstAdmin } from "@/services/auth.service";

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: NextRequest) {
  try {
    const configuredSecret = process.env.ADMIN_BOOTSTRAP_SECRET?.trim();
    if (!configuredSecret) {
      throw new ConfigurationError(
        "ADMIN_BOOTSTRAP_SECRET is not configured on the server."
      );
    }

    const providedSecret = request.headers.get("x-bootstrap-secret")?.trim() || "";
    if (!providedSecret || !safeCompare(providedSecret, configuredSecret)) {
      throw new ForbiddenError("Invalid bootstrap secret.");
    }

    const body = await request.json().catch(() => null);
    const parsed = bootstrapAdminSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid bootstrap payload.",
        parsed.error.flatten()
      );
    }

    const result = await bootstrapFirstAdmin(parsed.data);
    return NextResponse.json({ bootstrapped: result }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
