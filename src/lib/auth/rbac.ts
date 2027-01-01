import type { UserRole } from "@/types/domain";

export const ROLE_RANK: Record<UserRole, number> = {
  member: 1,
  coordinator: 2,
  admin: 3,
};

export interface NavItemConfig {
  id: string;
  label: string;
  href: string;
  minRole: UserRole;
  section: "workspace" | "operations" | "administration" | "account";
  iconName:
    | "layout-dashboard"
    | "cpu"
    | "box"
    | "tags"
    | "clipboard-list"
    | "arrow-left-right"
    | "history"
    | "users"
    | "bell"
    | "bar-chart-3"
    | "shield-check"
    | "settings"
    | "user-circle";
  badgePhase?: string;
}

export const NAV_ITEMS: NavItemConfig[] = [
  {
    id: "overview",
    label: "Dashboard",
    href: "/dashboard",
    minRole: "member",
    section: "workspace",
    iconName: "layout-dashboard",
  },
  {
    id: "inventory",
    label: "Equipment Catalog",
    href: "/inventory",
    minRole: "member",
    section: "workspace",
    iconName: "cpu",
  },
  {
    id: "storage",
    label: "Storage Boxes",
    href: "/storage",
    minRole: "member",
    section: "workspace",
    iconName: "box",
  },
  {
    id: "requests",
    label: "Requests",
    href: "/requests",
    minRole: "member",
    section: "workspace",
    iconName: "clipboard-list",
    badgePhase: "Phase 4",
  },
  {
    id: "borrowing",
    label: "Borrowing & Returns",
    href: "/borrowing",
    minRole: "member",
    section: "workspace",
    iconName: "arrow-left-right",
    badgePhase: "Phase 4",
  },
  {
    id: "members",
    label: "Members",
    href: "/members",
    minRole: "coordinator",
    section: "operations",
    iconName: "users",
  },
  {
    id: "inventory-history",
    label: "Inventory History",
    href: "/inventory/history",
    minRole: "coordinator",
    section: "operations",
    iconName: "history",
  },
  {
    id: "reports",
    label: "Reports & Analytics",
    href: "/reports",
    minRole: "coordinator",
    section: "operations",
    iconName: "bar-chart-3",
    badgePhase: "Phase 6",
  },
  {
    id: "admin-categories",
    label: "Categories",
    href: "/admin/categories",
    minRole: "admin",
    section: "administration",
    iconName: "tags",
  },
  {
    id: "admin-users",
    label: "Users & Roles",
    href: "/admin/users",
    minRole: "admin",
    section: "administration",
    iconName: "shield-check",
  },
  {
    id: "admin-audit-logs", label: "Audit Logs", href: "/admin/audit-logs", minRole: "admin", section: "administration", iconName: "history",
  },
  {
    id: "admin-settings",
    label: "System Settings",
    href: "/admin/settings",
    minRole: "admin",
    section: "administration",
    iconName: "settings",
  },
  {
    id: "profile",
    label: "My Profile",
    href: "/members/profile",
    minRole: "member",
    section: "account",
    iconName: "user-circle",
  },
  {
    id: "notifications",
    label: "Notifications",
    href: "/notifications",
    minRole: "member",
    section: "account",
    iconName: "bell",
    badgePhase: "Phase 6",
  },
];

export function hasMinRole(actualRole: UserRole, requiredRole: UserRole): boolean {
  return ROLE_RANK[actualRole] >= ROLE_RANK[requiredRole];
}

export function hasAnyRole(
  actualRole: UserRole,
  allowedRoles: readonly UserRole[]
): boolean {
  return allowedRoles.includes(actualRole);
}

export function getNavItemsForRole(role: UserRole): NavItemConfig[] {
  return NAV_ITEMS.filter((item) => hasMinRole(role, item.minRole));
}

const ROUTE_MIN_ROLE_MAP: Array<{ prefix: string; minRole: UserRole }> = [
  { prefix: "/admin", minRole: "admin" },
  { prefix: "/inventory/history", minRole: "coordinator" },
  { prefix: "/reports", minRole: "coordinator" },
  { prefix: "/members/profile", minRole: "member" },
  { prefix: "/members", minRole: "coordinator" },
  { prefix: "/dashboard", minRole: "member" },
  { prefix: "/inventory", minRole: "member" },
  { prefix: "/storage", minRole: "member" },
  { prefix: "/requests", minRole: "member" },
  { prefix: "/borrowing", minRole: "member" },
  { prefix: "/notifications", minRole: "member" },
];

export function getRequiredRoleForPath(pathname: string): UserRole | null {
  for (const entry of ROUTE_MIN_ROLE_MAP) {
    if (pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`)) {
      return entry.minRole;
    }
  }
  return null;
}

export function canRoleAccessPath(role: UserRole, pathname: string): boolean {
  const required = getRequiredRoleForPath(pathname);
  if (!required) return true;
  return hasMinRole(role, required);
}
