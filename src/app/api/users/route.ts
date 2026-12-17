import { NextResponse, type NextRequest } from "next/server";
import { requireMinRole } from "@/lib/auth/session";
import { toErrorResponse } from "@/lib/errors";
import { accountStatusSchema } from "@/schemas/user";
import { userRoleSchema } from "@/schemas/auth";
import { listUsers } from "@/services/user.service";

export async function GET(request: NextRequest) {
  try {
    await requireMinRole("coordinator");

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q") ?? undefined;
    const rawRole = searchParams.get("role");
    const rawStatus = searchParams.get("status");

    const roleResult = rawRole ? userRoleSchema.safeParse(rawRole) : null;
    const statusResult = rawStatus
      ? accountStatusSchema.safeParse(rawStatus)
      : null;

    const users = await listUsers({
      query,
      role: roleResult?.success ? roleResult.data : undefined,
      status: statusResult?.success ? statusResult.data : undefined,
    });

    return NextResponse.json({ users }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
