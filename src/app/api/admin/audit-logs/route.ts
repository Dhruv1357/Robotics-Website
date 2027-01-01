import { NextResponse, type NextRequest } from "next/server";
import { requireMinRole } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { listAuditLogs } from "@/services/audit-log.service";
export async function GET(request: NextRequest) {
  try {
    const user = await requireMinRole("admin");
    const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
    if (!Number.isInteger(page) || page < 1 || page > 10000) throw new ValidationError("Invalid page.");
    return NextResponse.json(await listAuditLogs(user, page, request.nextUrl.searchParams.get("filter") ?? undefined));
  } catch (error) { return toErrorResponse(error); }
}
