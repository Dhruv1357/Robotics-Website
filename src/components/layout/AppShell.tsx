"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Box,
  ClipboardList,
  Cpu,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import { getNavItemsForRole, type NavItemConfig } from "@/lib/auth/rbac";
import { cn } from "@/lib/utils";
import type { BrandingSettings, SessionUser } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

const ICON_MAP: Record<NavItemConfig["iconName"], React.ComponentType<{ className?: string }>> = {
  "layout-dashboard": LayoutDashboard,
  cpu: Cpu,
  box: Box,
  "clipboard-list": ClipboardList,
  "arrow-left-right": ArrowLeftRight,
  users: Users,
  bell: Bell,
  "bar-chart-3": BarChart3,
  "shield-check": ShieldCheck,
  settings: Settings,
  "user-circle": UserCircle,
};

const SECTION_LABELS: Record<NavItemConfig["section"], string> = {
  workspace: "Workspace",
  operations: "Coordinator Operations",
  administration: "Administration",
  account: "Account",
};

interface AppShellProps {
  user: SessionUser;
  branding: BrandingSettings;
  children: React.ReactNode;
}

export function AppShell({ user, branding, children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  const navItems = React.useMemo(
    () => getNavItemsForRole(user.role),
    [user.role]
  );

  const sections = (
    ["workspace", "operations", "administration", "account"] as const
  )
    .map((section) => ({
      section,
      label: SECTION_LABELS[section],
      items: navItems.filter((item) => item.section === section),
    }))
    .filter((group) => group.items.length > 0);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Primary" className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
      {sections.map((group) => (
        <div key={group.section}>
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted">
            {group.label}
          </p>
          <ul className="space-y-1">
            {group.items.map((item) => {
              const Icon = ICON_MAP[item.iconName];
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" &&
                  item.href !== "/members" &&
                  pathname.startsWith(`${item.href}/`));

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-accent/15 text-accent border border-accent/30"
                        : "text-muted hover:bg-elevated hover:text-foreground border border-transparent"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.badgePhase ? (
                      <span className="rounded bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted">
                        {item.badgePhase}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-72 shrink-0 flex-col border-r border-border bg-surface lg:flex">
          <div className="flex h-16 items-center gap-3 border-b border-border px-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/40 bg-accent/15 text-accent">
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {branding.labName}
              </p>
              <p className="truncate text-xs text-muted">{branding.clubName}</p>
            </div>
          </div>

          {renderNavLinks()}

          <div className="border-t border-border p-4">
            <div className="rounded-lg border border-border bg-elevated/60 p-3">
              <p className="truncate text-sm font-medium text-foreground">
                {user.fullName}
              </p>
              <p className="truncate text-xs text-muted">{user.email}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <Badge variant="accent">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  <span>{ROLE_LABELS[user.role]}</span>
                </Badge>
                {user.studentId ? (
                  <span className="font-mono text-xs text-muted">
                    {user.studentId}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileNavOpen ? (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
              onClick={() => setMobileNavOpen(false)}
            />
            <aside
              id="mobile-sidebar"
              className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-border bg-surface"
            >
              <div className="flex h-16 items-center justify-between border-b border-border px-4">
                <span className="text-sm font-semibold text-foreground">
                  {branding.labName}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </Button>
              </div>
              {renderNavLinks(() => setMobileNavOpen(false))}
            </aside>
          </div>
        ) : null}

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur-sm sm:px-6">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="lg:hidden"
                aria-label="Open navigation menu"
                aria-expanded={mobileNavOpen}
                aria-controls="mobile-sidebar"
                onClick={() => setMobileNavOpen(true)}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </Button>
              <div className="lg:hidden">
                <p className="text-sm font-semibold text-foreground">
                  {branding.labName}
                </p>
              </div>
              <div className="hidden items-center gap-2 lg:flex">
                <Badge variant="neutral">Phase 1 Foundation</Badge>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <ThemeToggle />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                disabled={signingOut}
                className="min-h-10 gap-2"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{signingOut ? "Signing out..." : "Sign out"}</span>
              </Button>
            </div>
          </header>

          <main
            id="main-content"
            className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8"
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
