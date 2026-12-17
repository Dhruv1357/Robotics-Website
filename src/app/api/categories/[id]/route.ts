import { NextResponse, type NextRequest } from "next/server";
import { requireRole } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { updateCategorySchema } from "@/schemas/category";
import { updateCategory } from "@/services/category.service";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(["admin"]);
    const { id } = await context.params;

    const body = await request.json().catch(() => null);
    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid category update payload.",
        parsed.error.flatten()
      );
    }

    const category = await updateCategory(actor, id, parsed.data);
    return NextResponse.json({ category }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
