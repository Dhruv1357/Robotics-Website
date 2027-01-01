"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeftRight, BarChart3, Bell, Box, ChevronRight, ClipboardList, Cpu,
  History, LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen,
  Settings, ShieldCheck, Tags, UserCircle, Users, X,
} from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import { getNavItemsForRole, type NavItemConfig } from "@/lib/auth/rbac";
import { cn } from "@/lib/utils";
import type { BrandingSettings, SessionUser } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { RobotOperationFeedbackHost } from "@/components/layout/RobotOperationFeedback";

const ICON_MAP: Record<NavItemConfig["iconName"], React.ComponentType<{ className?: string }>> = {
  "layout-dashboard": LayoutDashboard, cpu: Cpu, box: Box, tags: Tags,
  "clipboard-list": ClipboardList, "arrow-left-right": ArrowLeftRight,
  history: History, users: Users, bell: Bell, "bar-chart-3": BarChart3,
  "shield-check": ShieldCheck, settings: Settings, "user-circle": UserCircle,
};

const SECTION_LABELS: Record<NavItemConfig["section"], string> = {
  workspace: "Workspace", operations: "Coordinator Operations",
  administration: "Administration", account: "Account",
};

interface AppShellProps {
  user: SessionUser;
  branding: BrandingSettings;
  children: React.ReactNode;
  localTest?: boolean;
}

function isNavItemActive(pathname: string, href: string) {
  if (pathname === href) return true;
  if (href === "/dashboard" || href === "/members") return false;
  if (href === "/inventory" && pathname.startsWith("/inventory/history")) return false;
  return pathname.startsWith(`${href}/`);
}

export function AppShell({ user, branding, children, localTest = false }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);
  const drawerRef = React.useRef<HTMLDialogElement>(null);

  const navItems = React.useMemo(() => getNavItemsForRole(user.role), [user.role]);
  const sections = (["workspace", "operations", "administration", "account"] as const)
    .map(section => ({ section, label: SECTION_LABELS[section], items: navItems.filter(item => item.section === section) }))
    .filter(group => group.items.length > 0);
  const currentPage = navItems.find(item => isNavItemActive(pathname, item.href));
  const pageLabel = currentPage?.label ?? "Lab workspace";

  const closeMobileNav = React.useCallback(() => {
    drawerRef.current?.close();
    setMobileNavOpen(false);
  }, []);

  const openMobileNav = () => {
    if (!drawerRef.current?.open) drawerRef.current?.showModal();
    setMobileNavOpen(true);
  };

  React.useEffect(() => {
    // Native modal owns Escape, the focus trap, and focus restoration.
    const desktop = window.matchMedia("(min-width: 1024px)");
    const handleResize = () => { if (desktop.matches) closeMobileNav(); };
    desktop.addEventListener("change", handleResize);
    return () => desktop.removeEventListener("change", handleResize);
  }, [closeMobileNav]);

  React.useEffect(() => { closeMobileNav(); }, [pathname, closeMobileNav]);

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

  const renderBrand = (collapsed = false) => (
    <Link href="/dashboard" onClick={closeMobileNav} className={cn("flex min-w-0 items-center gap-3 rounded-xl", collapsed && "justify-center")} title={collapsed ? branding.labName : undefined}>
      <span className="lab-brand-mark grid size-10 shrink-0 place-items-center rounded-[14px] border border-accent/30 bg-accent/10 text-accent">
        <Cpu className="size-5" aria-hidden="true" />
      </span>
      <span className={cn("min-w-0", collapsed && "sr-only")}>
        <span className="block truncate text-sm font-semibold tracking-tight">{branding.labName}</span>
        <span className="block truncate text-xs text-muted">{branding.clubName}</span>
      </span>
    </Link>
  );

  const renderNavLinks = (collapsed = false, onNavigate?: () => void) => (
    <nav aria-label="Primary" className={cn("lab-sidebar-nav min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-3 py-4", collapsed && "px-2")}>
      {sections.map(group => (
        <div key={group.section}>
          <p className={cn("mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[.12em] text-muted", collapsed && "sr-only")}>{group.label}</p>
          <ul className="space-y-1">
            {group.items.map(item => {
              const Icon = ICON_MAP[item.iconName];
              const active = isNavItemActive(pathname, item.href);
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    title={collapsed ? `${item.label}${item.badgePhase ? ` · ${item.badgePhase}` : ""}` : undefined}
                    className={cn(
                      "lab-nav-link relative flex min-h-11 min-w-0 items-center gap-2 rounded-xl border border-transparent px-2.5 py-2 text-[13px] font-medium",
                      active ? "lab-nav-link--active text-accent" : "text-muted hover:bg-elevated/75 hover:text-foreground",
                      collapsed && "justify-center px-0"
                    )}
                  >
                    <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                    <span className={cn("min-w-0 flex-1 leading-snug", collapsed && "sr-only")}>{item.label}</span>
                    {item.badgePhase ? (
                      <span className={cn("shrink-0 rounded-md border border-border bg-canvas/65 px-1.5 py-0.5 font-mono text-[9px] text-muted", collapsed && "sr-only")}>{item.badgePhase}</span>
                    ) : active && !collapsed ? <ChevronRight className="size-3 shrink-0" aria-hidden="true" /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const initials = user.fullName.trim().split(/\s+/).slice(0, 2).map(word => Array.from(word)[0] ?? "").join("").toUpperCase() || "?";
  const renderUserCard = (collapsed = false, onNavigate?: () => void) => (
    <div className={cn("shrink-0 border-t border-border/75 p-3", collapsed && "p-2")}>
      <Link href="/members/profile" onClick={onNavigate} title={collapsed ? "My profile" : undefined}
        className={cn("lab-sidebar-profile flex min-w-0 items-center gap-2.5 rounded-xl border border-border bg-elevated/55 p-2.5 hover:border-accent/40", collapsed && "justify-center p-2")}
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-xs font-semibold text-accent" aria-hidden="true">{initials}</span>
        <span className={cn("min-w-0 flex-1", collapsed && "sr-only")}>
          <span className="block truncate text-xs font-semibold">{user.fullName}</span>
          <span className="block truncate text-[11px] text-muted">{user.email}</span>
          <span className="mt-1 flex flex-wrap items-center gap-1 text-[10px] font-medium text-accent"><ShieldCheck className="size-3" aria-hidden="true" />{ROLE_LABELS[user.role]}{user.studentId ? <span className="text-muted">· {user.studentId}</span> : null}</span>
        </span>
      </Link>
    </div>
  );

  return (
    <div className="lab-workspace min-h-screen text-foreground">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <div className="flex min-h-screen">
        <aside id="desktop-sidebar" className={cn("lab-sidebar sticky top-0 hidden h-dvh shrink-0 flex-col self-start border-r border-border/80 lg:flex", sidebarCollapsed ? "w-[76px]" : "w-[256px]")}>
          <div className={cn("flex min-h-18 items-center gap-2 border-b border-border/75 px-4", sidebarCollapsed && "flex-col justify-center gap-2 py-3 px-2")}>
            <div className="min-w-0 flex-1">{renderBrand(sidebarCollapsed)}</div>
            <button type="button" className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-border/75 text-muted hover:bg-elevated hover:text-foreground"
              onClick={() => setSidebarCollapsed(value => !value)}
              aria-controls="desktop-sidebar" aria-expanded={!sidebarCollapsed}
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}>
              {sidebarCollapsed ? <PanelLeftOpen className="size-4" aria-hidden="true" /> : <PanelLeftClose className="size-4" aria-hidden="true" />}
            </button>
          </div>
          {renderNavLinks(sidebarCollapsed)}
          {renderUserCard(sidebarCollapsed)}
        </aside>

        <dialog ref={drawerRef} id="mobile-sidebar" aria-label="Navigation menu"
          className="lab-drawer fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-[min(86vw,320px)] max-w-none border-r border-border p-0 text-foreground"
          onClose={() => setMobileNavOpen(false)}
          onClick={event => { if (event.target === event.currentTarget) closeMobileNav(); }}>
          <div className="lab-sidebar flex h-full min-h-0 flex-col">
            <div className="flex min-h-18 shrink-0 items-center justify-between gap-2 border-b border-border px-4">
              {renderBrand()}
              <Button type="button" variant="ghost" size="icon" onClick={closeMobileNav} aria-label="Close navigation menu"><X className="size-5" aria-hidden="true" /></Button>
            </div>
            {renderNavLinks(false, closeMobileNav)}
            {renderUserCard(false, closeMobileNav)}
          </div>
        </dialog>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="lab-workspace-header sticky top-0 z-30 flex min-h-18 items-center justify-between gap-2 border-b border-border/75 px-3 sm:gap-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <Button type="button" variant="outline" size="icon" className="shrink-0 lg:hidden" aria-label="Open navigation menu"
                aria-expanded={mobileNavOpen} aria-controls="mobile-sidebar" onClick={openMobileNav}><Menu className="size-5" aria-hidden="true" /></Button>
              <div className="min-w-0">
                <p className="hidden items-center gap-1 text-xs text-muted lg:flex"><span>{currentPage ? SECTION_LABELS[currentPage.section] : "Workspace"}</span><ChevronRight className="size-3" aria-hidden="true" /><span className="text-foreground">{pageLabel}</span></p>
                <p className="truncate text-sm font-semibold tracking-tight lg:hidden">{pageLabel}</p>
                <p className="hidden truncate text-sm font-semibold tracking-tight lg:block">{branding.labName}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Badge variant="accent" className="hidden md:inline-flex"><ShieldCheck className="size-3" aria-hidden="true" />{ROLE_LABELS[user.role]}</Badge>
              <Link href="/members/profile" className="hidden min-h-10 items-center gap-2 rounded-xl border border-border bg-elevated/50 px-3 py-1.5 text-xs text-muted hover:text-foreground xl:inline-flex">
                <UserCircle className="size-4 text-accent" aria-hidden="true" /><span className="max-w-28 truncate">{user.fullName}</span>
              </Link>
              <ThemeToggle />
              <Button type="button" variant="outline" size="sm" onClick={handleSignOut} disabled={signingOut} className="min-h-11 min-w-11 gap-2 px-2.5 sm:px-3" aria-label={signingOut ? "Signing out" : "Sign out"}>
                <LogOut className="size-4" aria-hidden="true" /><span className="hidden sm:inline">{signingOut ? "Signing out..." : "Sign out"}</span>
              </Button>
            </div>
          </header>
          <main id="main-content" tabIndex={-1} className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{localTest && <div className="mb-4 rounded-lg border border-accent/25 bg-accent/5 px-3 py-2 text-xs text-muted"><strong className="text-accent">Local test workspace</strong> · Demo records are synthetic; changes stay in the isolated test database.</div>}{children}</main>
        </div>
      </div>
      <RobotOperationFeedbackHost />
    </div>
  );
}
