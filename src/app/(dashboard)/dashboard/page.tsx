import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Box,
  ClipboardList,
  Clock,
  Cpu,
  History,
  Layers,
  ShieldCheck,
  Tags,
  Users,
} from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import { requirePageSession } from "@/lib/auth/session";
import { getDashboardSummary } from "@/services/dashboard.service";
import { EmptyState } from "@/components/layout/EmptyState";
import { UnauthorizedState } from "@/components/layout/UnauthorizedState";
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
  const summary = await getDashboardSummary(user);
  const accessDenied = params.denied === "1";

  return (
    <div className="space-y-6">
      {accessDenied ? <UnauthorizedState role={user.role} /> : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1
            tabIndex={-1}
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            Welcome, {user.fullName}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {summary.kind === "member"
              ? "View lab equipment availability, storage boxes, and your active borrowing status."
              : user.role === "admin"
                ? "Administrative overview of equipment catalog, storage boxes, users, and lab activity."
                : "Coordinator operations overview of equipment, storage boxes, requests, and active loans."}
          </p>
        </div>
        <Badge variant="accent" className="w-fit">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{ROLE_LABELS[user.role]} Workspace</span>
        </Badge>
      </div>

      {summary.kind === "member" ? (
        <>
          <section aria-label="Member summary metrics">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                    My Active Borrowings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {summary.myActiveBorrowings}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Currently issued equipment or allocations
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                    My Pending Requests
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {summary.myPendingRequests}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Requests awaiting coordinator review
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                    My Overdue Items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {summary.myOverdueItems}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Return-expected loans past due date
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                    Lab Catalog &amp; Boxes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {summary.activeEquipmentCount}{" "}
                    <span className="text-sm font-normal text-muted">
                      / {summary.activeStorageBoxesCount} boxes
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Active equipment types and storage boxes
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {summary.myRecentActivity.length === 0 ? (
            <EmptyState
              icon={Cpu}
              title={
                summary.activeEquipmentCount === 0
                  ? "Lab inventory has not been populated yet"
                  : "No recent borrowing or request activity"
              }
              description={
                summary.activeEquipmentCount === 0
                  ? "Administrators and Coordinators will populate categories, equipment catalog items, and storage boxes here."
                  : "Browse the equipment catalog and storage boxes to inspect lab availability."
              }
              action={
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/inventory"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
                  >
                    <Cpu className="h-4 w-4" aria-hidden="true" />
                    <span>Browse Equipment</span>
                  </Link>
                  <Link
                    href="/storage"
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-elevated px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface"
                  >
                    <Box className="h-4 w-4" aria-hidden="true" />
                    <span>View Storage Boxes</span>
                  </Link>
                </div>
              }
            />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <History className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>My Recent Activity</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="divide-y divide-border">
                  {summary.myRecentActivity.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                    >
                      <span className="font-medium text-foreground">
                        {item.label}
                      </span>
                      <div className="flex items-center gap-2">
                        <Badge variant="neutral">{item.status}</Badge>
                        <span className="font-mono text-xs text-muted">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <>
          <section aria-label="Laboratory inventory summary">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                    Equipment Items
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {summary.totalEquipmentItems}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {summary.unverifiedEquipmentCount} unverified stock
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                    Verified Available
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {summary.verifiedAvailableQty}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Units ready for allocation
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                    Issued Units
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {summary.issuedQty}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Loans &amp; project allocations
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
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {summary.pendingRequests}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Request queue (Phase 4)
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                    Overdue Borrowings
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {summary.overdueBorrowings}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Past due date (Phase 4+)
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs font-medium uppercase tracking-wider text-muted">
                    Storage &amp; Categories
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-2xl font-bold text-foreground">
                    {summary.activeStorageBoxes}{" "}
                    <span className="text-sm font-normal text-muted">
                      / {summary.activeCategories} cat
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {summary.totalUsersCount !== null
                      ? `${summary.totalUsersCount} registered user(s)`
                      : "Active boxes & categories"}
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section aria-label="Quick management actions">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Link
                href="/inventory"
                className="flex items-center justify-between rounded-xl border border-border bg-surface p-4 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-elevated"
              >
                <span className="flex items-center gap-3">
                  <Cpu className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Manage Equipment</span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
              </Link>

              <Link
                href="/storage"
                className="flex items-center justify-between rounded-xl border border-border bg-surface p-4 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-elevated"
              >
                <span className="flex items-center gap-3">
                  <Box className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Manage Storage Boxes</span>
                </span>
                <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
              </Link>

              {user.role === "admin" ? (
                <>
                  <Link
                    href="/admin/categories"
                    className="flex items-center justify-between rounded-xl border border-border bg-surface p-4 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-elevated"
                  >
                    <span className="flex items-center gap-3">
                      <Tags className="h-4 w-4 text-accent" aria-hidden="true" />
                      <span>Manage Categories</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-muted"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href="/admin/users"
                    className="flex items-center justify-between rounded-xl border border-border bg-surface p-4 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-elevated"
                  >
                    <span className="flex items-center gap-3">
                      <Users className="h-4 w-4 text-accent" aria-hidden="true" />
                      <span>Users &amp; Roles</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-muted"
                      aria-hidden="true"
                    />
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/members"
                    className="flex items-center justify-between rounded-xl border border-border bg-surface p-4 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-elevated"
                  >
                    <span className="flex items-center gap-3">
                      <Users className="h-4 w-4 text-accent" aria-hidden="true" />
                      <span>Member Directory</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-muted"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href="/requests"
                    className="flex items-center justify-between rounded-xl border border-border bg-surface p-4 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:bg-elevated"
                  >
                    <span className="flex items-center gap-3">
                      <ClipboardList
                        className="h-4 w-4 text-accent"
                        aria-hidden="true"
                      />
                      <span>Requests Queue</span>
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-muted"
                      aria-hidden="true"
                    />
                  </Link>
                </>
              )}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <AlertTriangle
                    className="h-4 w-4 text-warning"
                    aria-hidden="true"
                  />
                  <span>Equipment Requiring Attention</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {summary.attentionItems.length === 0 ? (
                  <p className="text-sm text-muted">
                    {summary.totalEquipmentItems === 0
                      ? "No equipment recorded yet. Create categories first, then add equipment catalog items."
                      : "All active equipment items are verified and above their minimum stock threshold."}
                  </p>
                ) : (
                  <ul className="divide-y divide-border">
                    {summary.attentionItems.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div className="min-w-0">
                          <Link
                            href={`/inventory/${item.id}`}
                            className="truncate font-medium text-foreground hover:text-accent hover:underline"
                          >
                            {item.name}
                          </Link>
                          <p className="text-xs text-muted">
                            {item.categoryName} ·{" "}
                            {item.trackingType === "QUANTITY"
                              ? "Quantity-based"
                              : "Individual asset"}
                          </p>
                        </div>
                        {!item.stockVerified ? (
                          <Badge variant="warning">Unverified Stock</Badge>
                        ) : (
                          <Badge variant="danger">
                            Low: {item.availableQty} {item.unit}
                          </Badge>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Clock className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Recent Administrative Activity</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {summary.recentActivity.length === 0 ? (
                  <div className="flex items-center gap-2 text-sm text-muted">
                    <Layers className="h-4 w-4 text-muted" aria-hidden="true" />
                    <span>
                      No audit events recorded yet. Actions on categories,
                      equipment, storage boxes, and user roles will appear here.
                    </span>
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {summary.recentActivity.map((log) => (
                      <li
                        key={log.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-medium text-foreground">
                            {log.action}
                          </p>
                          <p className="text-xs text-muted">
                            {log.entityType}
                            {log.actorName ? ` · by ${log.actorName}` : ""}
                            {log.reason ? ` — ${log.reason}` : ""}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-muted">
                          {new Date(log.createdAt).toLocaleDateString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
