import { NextResponse, type NextRequest } from "next/server";
import { hasMinRole } from "@/lib/auth/rbac";
import { requireMinRole, requireSession } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { updateEquipmentSchema } from "@/schemas/equipment";
import { getEquipmentById, updateEquipment } from "@/services/equipment.service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    const includeInactive = hasMinRole(session.role, "coordinator");
    const equipment = await getEquipmentById(id, includeInactive);
    return NextResponse.json({ equipment }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireMinRole("coordinator");
    const { id } = await context.params;

    const body = await request.json().catch(() => null);
    const parsed = updateEquipmentSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid equipment update payload.",
        parsed.error.flatten()
      );
    }

    const equipment = await updateEquipment(actor, id, parsed.data);
    return NextResponse.json({ equipment }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
