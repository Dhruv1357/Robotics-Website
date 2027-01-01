import { NextResponse, type NextRequest } from "next/server";
import { requireMinRole } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { updateAssetSchema } from "@/schemas/asset";
import { updateAsset } from "@/services/asset.service";

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requireMinRole("coordinator");
    const { id } = await context.params;
    const parsed = updateAssetSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new ValidationError("Invalid asset update.", parsed.error.flatten());
    return NextResponse.json(await updateAsset(actor, id, parsed.data));
  } catch (error) { return toErrorResponse(error); }
}
