import { NextResponse, type NextRequest } from "next/server";
import { requireMinRole } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { verifyBoxSchema } from "@/schemas/stock";
import { verifyBox } from "@/services/box-verification.service";

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requireMinRole("coordinator");
    const { id } = await context.params;
    const parsed = verifyBoxSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) throw new ValidationError("Invalid verification.", parsed.error.flatten());
    return NextResponse.json(await verifyBox(actor, id, parsed.data));
  } catch (error) { return toErrorResponse(error); }
}
