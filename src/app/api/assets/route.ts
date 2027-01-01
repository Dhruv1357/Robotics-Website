import { NextResponse, type NextRequest } from "next/server";
import { requireMinRole } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { createAssetSchema } from "@/schemas/asset";
import { createAsset } from "@/services/asset.service";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const actor = await requireMinRole("coordinator");
    const parsed = createAssetSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new ValidationError("Invalid asset registration.", parsed.error.flatten());
    return NextResponse.json(await createAsset(actor, parsed.data));
  } catch (error) { return toErrorResponse(error); }
}
