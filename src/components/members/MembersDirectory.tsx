"use client";

import * as React from "react";
import { Search, Users } from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import type { UserProfile } from "@/types/domain";
import { EmptyState } from "@/components/layout/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function MembersDirectory({
  initialUsers,
}: {
  initialUsers: UserProfile[];
}) {
  const [query, setQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<string>("all");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return initialUsers.filter((user) => {
      if (roleFilter !== "all" && user.role !== roleFilter) return false;
      if (!q) return true;
      return (
        user.fullName.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        (user.studentId?.toLowerCase().includes(q) ?? false) ||
        (user.department?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [initialUsers, query, roleFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, student ID, or department..."
            aria-label="Search members"
            className="pl-10"
          />
        </div>
        <Select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter by role"
          className="sm:w-48"
        >
          <option value="all">All roles</option>
          <option value="member">Member</option>
          <option value="coordinator">Coordinator</option>
          <option value="admin">Administrator</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No matching members found"
          description="Try clearing your search or role filter. New verified users appear automatically after signing in."
        />
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="members-directory-caption"
          className="table-wrapper"
        >
          <table className="w-full border-collapse text-left text-sm">
            <caption id="members-directory-caption" className="sr-only">
              Robotics lab member directory
            </caption>
            <thead className="border-b border-border bg-elevated text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Member
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Student ID
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Department / Year
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Role
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-elevated/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">
                      {user.fullName}
                    </p>
                    <p className="text-xs text-muted">{user.email}</p>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-foreground">
                    {user.studentId || "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {[user.department, user.academicYear]
                      .filter(Boolean)
                      .join(" · ") || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        user.role === "admin"
                          ? "accent"
                          : user.role === "coordinator"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {ROLE_LABELS[user.role]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={user.status === "active" ? "success" : "danger"}
                    >
                      {user.status === "active" ? "Active" : "Suspended"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
