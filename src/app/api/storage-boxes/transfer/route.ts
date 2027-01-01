import { NextResponse, type NextRequest } from "next/server";
import { requireMinRole } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { transferStockSchema } from "@/schemas/stock";
import { transferStock } from "@/services/stock.service";

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const actor = await requireMinRole("coordinator");
    const parsed = transferStockSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new ValidationError("Invalid box transfer.", parsed.error.flatten());
    return NextResponse.json(await transferStock(actor, parsed.data));
  } catch (error) { return toErrorResponse(error); }
}
