import type { Metadata } from "next";
import { requirePageSession } from "@/lib/auth/session";
import { getDashboardSummary } from "@/services/dashboard.service";
import { DashboardView } from "@/components/dashboard/DashboardView";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage({ searchParams }: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const [user, params] = await Promise.all([requirePageSession("member"), searchParams]);
  const summary = await getDashboardSummary(user);
  return <DashboardView user={user} summary={summary} accessDenied={params.denied === "1"} />;
}
