import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { updateSettingsSchema } from "@/schemas/user";
import {
  getSystemSettings,
  updateSystemSettings,
} from "@/services/settings.service";

export async function GET() {
  try {
    await requireRole(["admin"]);
    const settings = await getSystemSettings();
    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(["admin"]);

    const body = await request.json().catch(() => null);
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid system settings payload.",
        parsed.error.flatten()
      );
    }

    const settings = await updateSystemSettings(actor, parsed.data);
    return NextResponse.json({ settings }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
