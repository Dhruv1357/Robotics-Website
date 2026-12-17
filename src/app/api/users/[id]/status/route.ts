import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { updateUserStatusSchema } from "@/schemas/user";
import { updateUserStatus } from "@/services/user.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(["admin"]);
    const { id } = await context.params;

    const body = await request.json().catch(() => null);
    const parsed = updateUserStatusSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid account status update payload.",
        parsed.error.flatten()
      );
    }

    const user = await updateUserStatus(actor, id, parsed.data);
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
