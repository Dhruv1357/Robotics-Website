"use client";

import { useState } from "react";
import {
  ArrowDownLeft, Box, ClipboardList, Clock, Cpu, Eye, History,
  LayoutDashboard, PackageCheck, ShieldCheck, Tags, UserCircle, Users,
  type LucideIcon,
} from "lucide-react";

export type PreviewRole = "member" | "coordinator" | "admin";

type PreviewItem = { label: string; Icon: LucideIcon };
type PreviewView = {
  title: string;
  description: string;
  metrics: readonly PreviewItem[];
  nav: readonly PreviewItem[];
  actions: readonly PreviewItem[];
};

const ROLE_CHOICES: readonly { role: PreviewRole; label: string }[] = [
  { role: "member", label: "Member" },
  { role: "coordinator", label: "Coordinator" },
  { role: "admin", label: "Administrator" },
];

const SHARED_NAV = [
  { label: "Dashboard", Icon: LayoutDashboard },
  { label: "Equipment", Icon: Cpu },
  { label: "Storage", Icon: Box },
] as const;

const OPERATIONS_METRICS = [
  { label: "Equipment items", Icon: Cpu },
  { label: "Verified available", Icon: PackageCheck },
  { label: "Issued units", Icon: ArrowDownLeft },
  { label: "Pending requests", Icon: ClipboardList },
] as const;

/** Public UI-only descriptions. Never read an authenticated session, inventory or account data. */
export const PUBLIC_PREVIEW_VIEWS: Readonly<Record<PreviewRole, PreviewView>> = {
  member: {
    title: "Your workspace",
    description: "Browse your lab’s equipment and track your own activity.",
    metrics: [
      { label: "Active borrowings", Icon: ArrowDownLeft },
      { label: "Pending requests", Icon: ClipboardList },
      { label: "Overdue items", Icon: Clock },
      { label: "Lab catalog", Icon: Cpu },
    ],
    nav: [...SHARED_NAV, { label: "My profile", Icon: UserCircle }],
    actions: [{ label: "Browse equipment", Icon: Cpu }, { label: "View storage", Icon: Box }],
  },
  coordinator: {
    title: "Operations overview",
    description: "Organize equipment, verify stock and view lab activity.",
    metrics: OPERATIONS_METRICS,
    nav: [...SHARED_NAV, { label: "Members", Icon: Users }, { label: "History", Icon: History }],
    actions: [{ label: "Manage equipment", Icon: Cpu }, { label: "Manage storage", Icon: Box }],
  },
  admin: {
    title: "Administration overview",
    description: "Manage categories, user roles and lab settings.",
    metrics: OPERATIONS_METRICS,
    nav: [...SHARED_NAV, { label: "Categories", Icon: Tags }, { label: "Users & roles", Icon: ShieldCheck }],
    actions: [{ label: "Manage categories", Icon: Tags }, { label: "Users & roles", Icon: Users }],
  },
};

export function PublicDashboardPreview({ labName }: { labName: string }) {
  const [role, setRole] = useState<PreviewRole>("coordinator");
  const view = PUBLIC_PREVIEW_VIEWS[role];

  return (
    <section id="dashboard-preview" aria-labelledby="public-preview-title" className="lab-preview-frame scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 px-3.5 py-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <Eye className="size-4 shrink-0 text-accent" aria-hidden="true" />
          <h2 id="public-preview-title" className="text-xs font-semibold tracking-tight sm:text-sm">Explore the dashboard</h2>
        </div>
        <span className="rounded-full border border-accent/25 bg-accent/8 px-2.5 py-1 text-[10px] font-medium text-accent">No sign-in</span>
      </div>

      <div role="group" aria-label="Preview workspace role" className="grid grid-cols-3 gap-1.5 px-2.5 py-3 sm:px-3.5">
        {ROLE_CHOICES.map(({ role: option, label }) => (
          <button key={option} type="button" aria-pressed={role === option} aria-controls="public-preview-workspace"
            onClick={() => setRole(option)} className="lab-preview-role min-h-11 min-w-0 cursor-pointer rounded-xl border border-border/80 px-1.5 text-[11px] font-semibold sm:text-xs">
            {label}
          </button>
        ))}
      </div>

      <div id="public-preview-workspace" className="lab-preview-workspace mx-2.5 mb-2.5 min-w-0 overflow-hidden rounded-[22px] border border-border/80 sm:mx-3.5 sm:mb-3.5">
        <div className="grid min-w-0 grid-cols-1 sm:grid-cols-[116px_1fr]">
          {/* Read-only illustration, not actual navigation. */}
          <aside className="lab-sidebar hidden min-w-0 flex-col border-r border-border/75 p-2.5 sm:flex" aria-label="Illustrated sidebar">
            <div className="mb-4 flex items-center gap-1.5">
              <span className="lab-brand-mark grid size-7 shrink-0 place-items-center rounded-lg border border-accent/30 bg-accent/10 text-accent"><Cpu className="size-4" aria-hidden="true" /></span>
              <span className="truncate text-[10px] font-semibold">{labName}</span>
            </div>
            <ul className="space-y-1">
              {view.nav.map(({ label, Icon }, index) => (
                <li key={label} className={`flex items-center gap-1.5 rounded-lg border p-1.5 text-[10px] leading-tight ${index === 0 ? "lab-nav-link--active text-accent" : "border-transparent text-muted"}`}>
                  <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex items-center gap-1.5 border-t border-border/80 pt-3 text-[10px] text-muted"><ShieldCheck className="size-3.5 shrink-0 text-accent" aria-hidden="true" />Role preview</div>
          </aside>

          <div className="min-w-0 p-2.5 sm:p-3.5">
            <div className="lab-dashboard-hero lab-preview-welcome relative overflow-hidden rounded-xl border border-border px-3 py-3.5">
              <span className="relative text-[9px] font-semibold uppercase tracking-[.14em] text-accent">Lab workspace</span>
              <h3 className="relative mt-1.5 text-lg font-semibold leading-tight tracking-tight sm:text-xl">{view.title}</h3>
              <p className="relative mt-1.5 text-[11px] leading-relaxed text-muted">{view.description}</p>
              <Cpu className="lab-preview-circuit absolute -bottom-4 -right-3 size-24 text-accent" aria-hidden="true" strokeWidth={.55} />
            </div>
            <p className="mb-2 mt-4 text-xs font-semibold">Overview</p>
            <div className="grid grid-cols-2 gap-2">
              {view.metrics.map(({ label, Icon }) => (
                <article key={label} className="lab-metric min-w-0 rounded-xl border border-border/80 p-2.5 sm:p-3">
                  <div className="flex flex-col items-start gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                    <span className="lab-metric-icon grid size-7 shrink-0 place-items-center rounded-lg"><Icon className="size-4" aria-hidden="true" strokeWidth={1.8} /></span>
                    <p className="text-[10px] font-medium leading-snug text-muted sm:text-[11px]">{label}</p>
                  </div>
                  <p className="mt-2 text-xl font-semibold tabular-nums text-foreground" aria-label="Not live data">—</p>
                </article>
              ))}
            </div>
            <p className="mb-2 mt-4 text-xs font-semibold">Quick access</p>
            <div className="grid gap-2 min-[420px]:grid-cols-2">
              {view.actions.map(({ label, Icon }) => (
                <div key={label} className="flex min-w-0 items-center gap-1.5 rounded-lg border border-border bg-surface/85 px-2 py-2.5 text-[10px] font-medium leading-tight">
                  <Icon className="size-3.5 shrink-0 text-accent" aria-hidden="true" /><span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="px-4 pb-4 text-[11px] leading-relaxed text-muted">
        Design preview only. Values are hidden and actions are illustrative; real records require authorized sign-in.
      </p>
    </section>
  );
}
