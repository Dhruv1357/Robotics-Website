import { NextResponse, type NextRequest } from "next/server";
import { hasMinRole } from "@/lib/auth/rbac";
import { requireRole, requireSession } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { createCategorySchema } from "@/schemas/category";
import { createCategory, listCategories } from "@/services/category.service";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const wantsInactive = searchParams.get("includeInactive") === "true";
    const includeInactive =
      wantsInactive && hasMinRole(session.role, "coordinator");
    const query = searchParams.get("q") ?? undefined;

    const categories = await listCategories({ includeInactive, query });
    return NextResponse.json({ categories }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const actor = await requireRole(["admin"]);

    const body = await request.json().catch(() => null);
    const parsed = createCategorySchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid category details.",
        parsed.error.flatten()
      );
    }

    const category = await createCategory(actor, parsed.data);
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
