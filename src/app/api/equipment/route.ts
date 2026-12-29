import { NextResponse, type NextRequest } from "next/server";
import { hasMinRole } from "@/lib/auth/rbac";
import { requireMinRole, requireSession } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import {
  createEquipmentSchema,
  trackingTypeSchema,
} from "@/schemas/equipment";
import { createEquipment, listEquipment } from "@/services/equipment.service";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const wantsInactive = searchParams.get("includeInactive") === "true";
    const includeInactive =
      wantsInactive && hasMinRole(session.role, "coordinator");

    const rawTracking = searchParams.get("trackingType");
    const parsedTracking = rawTracking
      ? trackingTypeSchema.safeParse(rawTracking)
      : null;

    const equipment = await listEquipment({
      includeInactive,
      query: searchParams.get("q") ?? undefined,
      categoryId: searchParams.get("categoryId") || undefined,
      trackingType: parsedTracking?.success ? parsedTracking.data : undefined,
    });

    return NextResponse.json({ equipment }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const actor = await requireMinRole("coordinator");

    const body = await request.json().catch(() => null);
    const parsed = createEquipmentSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid equipment catalog payload.",
        parsed.error.flatten()
      );
    }

    const equipment = await createEquipment(actor, parsed.data);
    return NextResponse.json({ equipment }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
