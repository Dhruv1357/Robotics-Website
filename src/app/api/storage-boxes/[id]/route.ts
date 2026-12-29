import { NextResponse, type NextRequest } from "next/server";
import { hasMinRole } from "@/lib/auth/rbac";
import { requireMinRole, requireSession } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { updateStorageBoxSchema } from "@/schemas/storage-box";
import {
  getStorageBoxById,
  updateStorageBox,
} from "@/services/storage-box.service";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    const includeInactive = hasMinRole(session.role, "coordinator");
    const storageBox = await getStorageBoxById(id, includeInactive);
    return NextResponse.json({ storageBox }, { status: 200 });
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
    const parsed = updateStorageBoxSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid storage box update payload.",
        parsed.error.flatten()
      );
    }

    const storageBox = await updateStorageBox(actor, id, parsed.data);
    return NextResponse.json({ storageBox }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
