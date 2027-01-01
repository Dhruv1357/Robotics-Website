import Link from "next/link";
import {
  Activity, AlertTriangle, ArrowDownLeft, ArrowRight, Box, CheckCircle2,
  ClipboardList, Clock, Cpu, History, Layers, PackageCheck, ShieldCheck,
  Tags, Users, type LucideIcon,
} from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import type { DashboardSummary, OperationsDashboardData } from "@/services/dashboard.service";
import type { SessionUser } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UnauthorizedState } from "@/components/layout/UnauthorizedState";
import { RoboticsArtwork } from "@/components/layout/RoboticsArtwork";
import { DashboardPrinterDemo } from "@/components/layout/DashboardPrinterDemo";
import { equipmentArtKind, equipmentArtVariant } from "@/lib/equipment-art";
import type { CSSProperties } from "react";

function SectionHeading({ id, title, description }: { id: string; title: string; description: string }) {
  return (
    <div className="mb-4">
      <h2 id={id} className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>
      <p className="mt-1 text-sm text-muted">{description}</p>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, detail, suffix, attention = false }: {
  icon: LucideIcon; label: string; value: number; detail: string; suffix?: string; attention?: boolean;
}) {
  return (
    <Card className="lab-metric min-w-0 p-3.5 sm:p-4 lg:p-5">
      <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
        <span className={`lab-metric-icon grid size-9 sm:size-10 shrink-0 place-items-center rounded-xl ${attention ? "lab-metric-icon--attention" : ""}`}>
          <Icon className="size-[19px]" aria-hidden="true" strokeWidth={1.8} />
        </span>
        <h3 className="text-sm font-medium leading-snug text-muted">{label}</h3>
      </div>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-2 text-3xl font-semibold tabular-nums tracking-tight sm:text-4xl">
        {value}
        {suffix ? <span className="text-sm font-medium tracking-normal text-muted">{suffix}</span> : null}
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-muted">{detail}</p>
    </Card>
  );
}

function ActionTile({ href, icon: Icon, title, detail }: { href: string; icon: LucideIcon; title: string; detail: string }) {
  return (
    <Link href={href} className="lab-action-tile group flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-surface p-4">
      <span className="lab-metric-icon grid size-10 shrink-0 place-items-center rounded-xl">
        <Icon className="size-5" aria-hidden="true" strokeWidth={1.8} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold leading-snug">{title}</span>
        <span className="mt-1 block text-xs leading-relaxed text-muted">{detail}</span>
      </span>
      <ArrowRight className="size-4 shrink-0 text-muted group-hover:text-accent" aria-hidden="true" />
    </Link>
  );
}

function PanelEmpty({ icon: Icon, title, detail }: { icon: LucideIcon; title: string; detail: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-dashed border-border bg-canvas/55 p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-elevated text-muted">
        <Icon className="size-5" aria-hidden="true" strokeWidth={1.7} />
      </span>
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">{detail}</p>
      </div>
    </div>
  );
}

function VerificationOverview({ summary }: { summary: OperationsDashboardData }) {
  const verified = Math.max(0, summary.totalEquipmentItems - summary.unverifiedEquipmentCount);
  const hasCatalog = summary.totalEquipmentItems > 0;
  const percentage = hasCatalog ? Math.round(verified / summary.totalEquipmentItems * 100) : 0;
  return (
    <div className="mb-5 rounded-xl border border-border bg-canvas/55 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm font-medium">Catalog verification</p>
        <p className="text-xs tabular-nums text-muted">{hasCatalog ? `${verified} of ${summary.totalEquipmentItems} types verified` : "No catalog items yet"}</p>
      </div>
      {hasCatalog ? (
        <>
          <div role="progressbar" aria-label="Catalog types with verified stock" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage} aria-valuetext={`${verified} of ${summary.totalEquipmentItems} catalog types verified`} className="robot-verification-progress" style={{ "--verification-progress": `${percentage}%`, "--verification-fraction": percentage / 100 } as CSSProperties}>
            <div className="robot-verification-progress__lane">
              <div className="robot-verification-progress__track"><div className="robot-verification-progress__fill" /></div>
              <div className="robot-verification-progress__carrier" aria-hidden="true">
                <svg viewBox="0 0 40 30" fill="none" className="robot-verification-progress__probe"><g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="7" y="5" width="26" height="18" rx="6" fill="var(--bg-elevated)" /><path d="M20 5V2m-13 10H4v7h3m26-7h3v7h-3M12 26h16" /><circle cx="15" cy="13" r="2.5" fill="currentColor"/><circle cx="25" cy="13" r="2.5" fill="currentColor"/><path d="M16 19h8" strokeOpacity=".75"/></g></svg>
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted">{summary.unverifiedEquipmentCount} awaiting stock verification</p>
        </>
      ) : <p className="mt-2 text-xs text-muted">Add real equipment records to start tracking verification.</p>}
    </div>
  );
}

export function DashboardView({ user, summary, accessDenied = false }: {
  user: SessionUser; summary: DashboardSummary; accessDenied?: boolean;
}) {
  const isAdmin = user.role === "admin";

  return (
    <div className="lab-dashboard space-y-7 sm:space-y-8">
      {accessDenied ? <UnauthorizedState role={user.role} /> : null}

      <section className="lab-dashboard-hero lab-dashboard-hero--robot relative overflow-hidden rounded-[26px] border border-border px-5 py-6 sm:px-7 sm:py-7" aria-labelledby="dashboard-title">
        <div className="lab-dashboard-hero__copy relative z-10 min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[.18em] text-accent">Lab workspace</span>
            <Badge variant="accent" className="bg-surface/80"><ShieldCheck className="size-3.5" aria-hidden="true" />{ROLE_LABELS[user.role]}</Badge>
          </div>
          <h1 id="dashboard-title" tabIndex={-1} className="break-words text-2xl font-semibold tracking-[-.045em] sm:text-4xl">
            Welcome, {user.fullName}
          </h1>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
            {summary.kind === "member"
              ? "Explore lab equipment and storage, and keep track of your own equipment activity."
              : isAdmin
                ? "Manage your lab’s catalog, storage, members and verification from one workspace."
                : "Stay on top of equipment, storage, requests and active borrowings."}
          </p>
        </div>
        <DashboardPrinterDemo />
      </section>

      {summary.kind === "member" ? (
        <>
          <section aria-labelledby="member-metrics">
            <SectionHeading id="member-metrics" title="Your overview" description="Your borrowing activity and the lab’s catalog at a glance." />
            <div className="grid gap-3 min-[360px]:grid-cols-2 xl:grid-cols-4 sm:gap-4">
              <MetricCard icon={ArrowDownLeft} label="My active borrowings" value={summary.myActiveBorrowings} detail="Currently issued equipment or allocations" />
              <MetricCard icon={ClipboardList} label="My pending requests" value={summary.myPendingRequests} detail="Awaiting coordinator review" />
              <MetricCard icon={Clock} label="My overdue items" value={summary.myOverdueItems} detail="Return-expected loans past due date" attention={summary.myOverdueItems > 0} />
              <MetricCard icon={Cpu} label="Lab catalog & boxes" value={summary.activeEquipmentCount} suffix={`/ ${summary.activeStorageBoxesCount} boxes`} detail="Active equipment types and storage boxes" />
            </div>
          </section>
          <section aria-labelledby="member-actions">
            <SectionHeading id="member-actions" title="Quick access" description="Find the resources you need for your next build." />
            <div className="grid gap-3 sm:grid-cols-2">
              <ActionTile href="/inventory" icon={Cpu} title="Browse equipment" detail="Explore the lab catalog" />
              <ActionTile href="/storage" icon={Box} title="View storage boxes" detail="Find equipment storage locations" />
            </div>
          </section>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><History className="size-5 text-accent" aria-hidden="true" />My recent activity</CardTitle></CardHeader>
            <CardContent>
              {summary.myRecentActivity.length === 0 ? (
                <PanelEmpty icon={Cpu} title={summary.activeEquipmentCount === 0 ? "Lab inventory has not been populated yet" : "No recent borrowing or request activity"} detail={summary.activeEquipmentCount === 0 ? "Lab coordinators and administrators will add real equipment and storage records here." : "Your recent requests and borrowings will appear here."} />
              ) : (
                <ul className="divide-y divide-border">
                  {summary.myRecentActivity.map(item => (
                    <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                      <span className="break-words font-medium">{item.label}</span>
                      <div className="flex flex-wrap items-center gap-2"><Badge variant="neutral">{item.status}</Badge><time className="text-xs tabular-nums text-muted" dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString()}</time></div>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      ) : (
        <>
          <section aria-labelledby="lab-metrics">
            <SectionHeading id="lab-metrics" title="Laboratory overview" description="Live counts from the equipment and storage records." />
            <div className="grid gap-3 min-[360px]:grid-cols-2 xl:grid-cols-3 sm:gap-4">
              <MetricCard icon={Cpu} label="Equipment items" value={summary.totalEquipmentItems} detail={`${summary.unverifiedEquipmentCount} unverified stock records`} attention={summary.unverifiedEquipmentCount > 0} />
              <MetricCard icon={PackageCheck} label="Verified available" value={summary.verifiedAvailableQty} detail="Verified units ready for allocation" />
              <MetricCard icon={ArrowDownLeft} label="Issued units" value={summary.issuedQty} detail="Loans & project allocations" />
              <MetricCard icon={ClipboardList} label="Pending requests" value={summary.pendingRequests} detail="Request queue (Phase 4)" />
              <MetricCard icon={Clock} label="Overdue borrowings" value={summary.overdueBorrowings} detail="Past due date (Phase 4+)" attention={summary.overdueBorrowings > 0} />
              <MetricCard icon={Box} label="Storage & categories" value={summary.activeStorageBoxes} suffix={`/ ${summary.activeCategories} cat.`} detail={summary.totalUsersCount !== null ? `${summary.totalUsersCount} registered user(s)` : "Active boxes & categories"} />
            </div>
          </section>
          <section aria-labelledby="management-actions">
            <SectionHeading id="management-actions" title="Quick actions" description="Go directly to your frequently used management pages." />
            <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
              <ActionTile href="/inventory" icon={Cpu} title="Manage equipment" detail="View and maintain the catalog" />
              <ActionTile href="/storage" icon={Box} title="Manage storage boxes" detail="Organize physical locations" />
              {isAdmin ? (
                <>
                  <ActionTile href="/admin/categories" icon={Tags} title="Manage categories" detail="Classify equipment types" />
                  <ActionTile href="/admin/users" icon={Users} title="Users & roles" detail="Manage member permissions" />
                </>
              ) : (
                <>
                  <ActionTile href="/members" icon={Users} title="Member directory" detail="View the lab’s members" />
                  <ActionTile href="/requests" icon={ClipboardList} title="Requests queue" detail="Planned for Phase 4" />
                </>
              )}
            </div>
          </section>
          <div className="grid gap-4 xl:grid-cols-2">
            <Card className="min-w-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><AlertTriangle className="size-5 shrink-0 text-accent" aria-hidden="true" />Equipment requiring attention</CardTitle>
                <p className="text-xs text-muted">Stock verification and low-availability records.</p>
              </CardHeader>
              <CardContent>
                <VerificationOverview summary={summary} />
                {summary.attentionItems.length === 0 ? (
                  <PanelEmpty icon={summary.totalEquipmentItems === 0 ? Layers : CheckCircle2} title={summary.totalEquipmentItems === 0 ? "No equipment recorded yet" : "No attention items in this overview"} detail={summary.totalEquipmentItems === 0 ? "Create categories first, then add real catalog items." : "No listed items currently need stock verification or attention."} />
                ) : (
                  <ul className="divide-y divide-border">
                    {summary.attentionItems.map(item => (
                      <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                        <div className="flex min-w-0 items-center gap-2">
                          <RoboticsArtwork kind={equipmentArtKind(item.name, item.categoryName)} variant={equipmentArtVariant(item.name)} recordMark={item.id} compact/>
                          <div className="min-w-0"><Link href={`/inventory/${item.id}`} className="break-words font-medium hover:text-accent hover:underline">{item.name}</Link>
                          <p className="mt-1 text-xs text-muted">{item.categoryName} · {item.trackingType === "QUANTITY" ? "Quantity-based" : "Individual asset"}</p></div>
                        </div>
                        {!item.stockVerified ? <Badge variant="warning">Unverified stock</Badge> : <Badge variant="danger">Low: {item.availableQty} {item.unit}</Badge>}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
            <Card className="min-w-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Activity className="size-5 shrink-0 text-accent" aria-hidden="true" />Recent administrative activity</CardTitle>
                <p className="text-xs text-muted">Latest recorded changes to the lab.</p>
              </CardHeader>
              <CardContent>
                {summary.recentActivity.length === 0 ? (
                  <PanelEmpty icon={History} title="No audit events recorded yet" detail="Changes to categories, equipment, storage boxes and user roles will appear here." />
                ) : (
                  <ul className="lab-activity-list space-y-4">
                    {summary.recentActivity.map(log => (
                      <li key={log.id} className="relative flex flex-wrap items-start justify-between gap-2 pl-5 text-sm">
                        <div className="min-w-0">
                          <p className="break-words font-mono text-xs font-medium">{log.action}</p>
                          <p className="mt-1 break-words text-xs leading-relaxed text-muted">{log.entityType}{log.actorName ? ` · by ${log.actorName}` : ""}{log.reason ? ` — ${log.reason}` : ""}</p>
                        </div>
                        <time className="text-xs tabular-nums text-muted" dateTime={log.createdAt}>{new Date(log.createdAt).toLocaleDateString()}</time>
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
