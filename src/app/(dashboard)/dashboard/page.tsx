import type { Metadata } from "next";
import {
  AlertTriangle,
  Box,
  ClipboardList,
  Cpu,
  ShieldCheck,
} from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import { requirePageSession } from "@/lib/auth/session";
import { EmptyState } from "@/components/layout/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const [user, params] = await Promise.all([
    requirePageSession("member"),
    searchParams,
  ]);

  const accessDenied = params.denied === "1";

  return (
    <div className="space-y-6">
      {accessDenied ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-warning"
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold text-foreground">Access restricted</p>
            <p className="mt-0.5 text-muted">
              That page requires elevated lab permissions. You are signed in as{" "}
              <span className="font-medium text-foreground">
                {ROLE_LABELS[user.role]}
              </span>
              .
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1
            tabIndex={-1}
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            Welcome, {user.fullName}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Phase 1 authentication and role-based application shell active.
          </p>
        </div>
        <Badge variant="accent" className="w-fit">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{ROLE_LABELS[user.role]} Access</span>
        </Badge>
      </div>

      <section aria-label="Inventory summary">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                Verified Equipment Types
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-2xl font-bold text-foreground">0</p>
              <p className="mt-1 text-xs text-muted">
                Empty initial catalog (Phase 2)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                Storage Boxes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-2xl font-bold text-foreground">0</p>
              <p className="mt-1 text-xs text-muted">
                No boxes configured yet (Phase 2)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                Pending Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-2xl font-bold text-foreground">0</p>
              <p className="mt-1 text-xs text-muted">
                Request workflow arrives in Phase 4
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                Active Borrowed Units
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-mono text-2xl font-bold text-foreground">0</p>
              <p className="mt-1 text-xs text-muted">
                No issued equipment yet
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      <EmptyState
        icon={Cpu}
        title="No equipment inventory recorded yet"
        description="This system starts intentionally empty with zero fabricated stock or box data. Equipment catalog, categories, storage boxes, and hybrid inventory tracking will be enabled in Phases 2 and 3."
        action={
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-3 py-1.5">
              <Box className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Phase 2: Catalog &amp; Boxes</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-3 py-1.5">
              <ClipboardList className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Phase 4: Requests &amp; Issuing</span>
            </span>
          </div>
        }
      />
    </div>
  );
}
