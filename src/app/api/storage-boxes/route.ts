import { NextResponse, type NextRequest } from "next/server";
import { hasMinRole } from "@/lib/auth/rbac";
import { requireMinRole, requireSession } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { createStorageBoxSchema } from "@/schemas/storage-box";
import {
  createStorageBox,
  listStorageBoxes,
} from "@/services/storage-box.service";

export async function GET(request: NextRequest) {
  try {
    const session = await requireSession();
    const { searchParams } = new URL(request.url);
    const wantsInactive = searchParams.get("includeInactive") === "true";
    const includeInactive =
      wantsInactive && hasMinRole(session.role, "coordinator");

    const storageBoxes = await listStorageBoxes({
      includeInactive,
      query: searchParams.get("q") ?? undefined,
    });

    return NextResponse.json({ storageBoxes }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const actor = await requireMinRole("coordinator");

    const body = await request.json().catch(() => null);
    const parsed = createStorageBoxSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Invalid storage box payload.",
        parsed.error.flatten()
      );
    }

    const storageBox = await createStorageBox(actor, parsed.data);
    return NextResponse.json({ storageBox }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
