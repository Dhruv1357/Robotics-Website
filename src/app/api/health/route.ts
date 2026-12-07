import { NextResponse } from "next/server";
import { isFirebaseAdminConfigured } from "@/lib/firebase/admin";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    phase: 1,
    firebaseAdminConfigured: isFirebaseAdminConfigured(),
    timestamp: new Date().toISOString(),
  });
}
