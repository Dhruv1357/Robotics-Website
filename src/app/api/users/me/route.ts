import { NextResponse, type NextRequest } from "next/server";
import { requireSession } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { assertSameOrigin } from "@/lib/http/csrf";
import { updateProfileSchema } from "@/schemas/user";
import { getUserProfileById, updateMyProfile } from "@/services/user.service";

export async function GET() {
  try {
    const session = await requireSession();
    const profile = await getUserProfileById(session.id);
    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    assertSameOrigin(request);
    const session = await requireSession();

    const body = await request.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      throw new ValidationError(
        "Please check your profile details.",
        parsed.error.flatten()
      );
    }

    const profile = await updateMyProfile(session.id, parsed.data);
    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
