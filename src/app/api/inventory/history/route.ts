import { NextResponse, type NextRequest } from "next/server";
import { requireMinRole } from "@/lib/auth/session";
import { toErrorResponse, ValidationError } from "@/lib/errors";
import { listStockHistory } from "@/services/stock.service";

export async function GET(request: NextRequest) {
  try {
    const actor = await requireMinRole("coordinator");
    const page = Number(request.nextUrl.searchParams.get("page") ?? "1");
    if (!Number.isInteger(page) || page < 1 || page > 10000) throw new ValidationError("Invalid page.");
    return NextResponse.json(await listStockHistory(actor, request.nextUrl.searchParams.get("equipmentId") || undefined, page));
  } catch (error) { return toErrorResponse(error); }
}
