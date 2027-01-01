import { NextResponse, type NextRequest } from "next/server";
import { requireMinRole } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { verifyAssetStockSchema } from "@/schemas/asset";
import { verifyAssetStock } from "@/services/asset.service";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requireMinRole("coordinator");
    const { id } = await context.params;
    const parsed = verifyAssetStockSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new ValidationError("Invalid asset verification.", parsed.error.flatten());
    return NextResponse.json(await verifyAssetStock(actor, id, parsed.data));
  } catch (error) { return toErrorResponse(error); }
}
