import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/session";
import { toErrorResponse } from "@/lib/errors";

export async function GET() {
  try {
    const user = await requireSession();
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
