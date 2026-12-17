"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Search, ShieldCheck } from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import type { AccountStatus, UserProfile, UserRole } from "@/types/domain";
import { EmptyState } from "@/components/layout/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

interface PendingAction {
  type: "role" | "status";
  user: UserProfile;
  nextValue: UserRole | AccountStatus;
}

export function UserManagementTable({
  initialUsers,
  currentAdminId,
}: {
  initialUsers: UserProfile[];
  currentAdminId: string;
}) {
  const router = useRouter();
  const [users, setUsers] = React.useState<UserProfile[]>(initialUsers);
  const [query, setQuery] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [pendingAction, setPendingAction] = React.useState<PendingAction | null>(
    null
  );
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.studentId?.toLowerCase().includes(q) ?? false)
    );
  }, [users, query]);

  const confirmChange = async () => {
    if (!pendingAction) return;
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const endpoint =
        pendingAction.type === "role"
          ? `/api/users/${pendingAction.user.id}/role`
          : `/api/users/${pendingAction.user.id}/status`;
      const payload =
        pendingAction.type === "role"
          ? { role: pendingAction.nextValue }
          : { status: pendingAction.nextValue };

      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || "Failed to update user.");
      }

      const updated: UserProfile = data.user;
      setUsers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setNotice(
        `Updated ${updated.fullName} (${ROLE_LABELS[updated.role]}, ${updated.status}).`
      );
      setPendingAction(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user.");
      setPendingAction(null);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {notice ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-lg border border-success/40 bg-success/10 p-3 text-sm text-foreground"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      ) : null}

      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter users by name, email, or student ID..."
          aria-label="Filter users"
          className="pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title="No users match your search"
          description="Users appear here after signing in via College SSO or CLI admin bootstrap."
        />
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="admin-users-caption"
          className="table-wrapper"
        >
          <table className="w-full border-collapse text-left text-sm">
            <caption id="admin-users-caption" className="sr-only">
              User role and status administration table
            </caption>
            <thead className="border-b border-border bg-elevated text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  User
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Student ID
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Application Role
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Account Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((user) => {
                const isSelf = user.id === currentAdminId;
                return (
                  <tr key={user.id} className="hover:bg-elevated/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">
                          {user.fullName}
                        </span>
                        {isSelf ? <Badge variant="accent">You</Badge> : null}
                      </div>
                      <p className="text-xs text-muted">{user.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-foreground">
                      {user.studentId || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Select
                        aria-label={`Role for ${user.fullName}`}
                        value={user.role}
                        disabled={isSelf}
                        onChange={(e) => {
                          const nextRole = e.target.value as UserRole;
                          if (nextRole !== user.role) {
                            setPendingAction({
                              type: "role",
                              user,
                              nextValue: nextRole,
                            });
                          }
                        }}
                        className="min-h-10 w-40 py-1.5 text-sm"
                      >
                        <option value="member">Member</option>
                        <option value="coordinator">Coordinator</option>
                        <option value="admin">Administrator</option>
                      </Select>
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          user.status === "active" ? "success" : "danger"
                        }
                      >
                        {user.status === "active" ? "Active" : "Suspended"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        type="button"
                        size="sm"
                        variant={
                          user.status === "active" ? "destructive" : "outline"
                        }
                        disabled={isSelf}
                        onClick={() =>
                          setPendingAction({
                            type: "status",
                            user,
                            nextValue:
                              user.status === "active" ? "suspended" : "active",
                          })
                        }
                      >
                        {user.status === "active" ? "Suspend" : "Reactivate"}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={pendingAction !== null}
        title={
          pendingAction?.type === "role"
            ? "Confirm role change"
            : pendingAction?.nextValue === "suspended"
              ? "Suspend user account?"
              : "Reactivate user account?"
        }
        description={
          pendingAction
            ? pendingAction.type === "role"
              ? `Change ${pendingAction.user.fullName}'s role from ${ROLE_LABELS[pendingAction.user.role]} to ${ROLE_LABELS[pendingAction.nextValue as UserRole]}? This change is recorded in the audit log.`
              : pendingAction.nextValue === "suspended"
                ? `Suspending ${pendingAction.user.fullName} will immediately revoke all active sessions.`
                : `Reactivate ${pendingAction.user.fullName}'s access to the robotics lab system?`
            : ""
        }
        confirmLabel="Confirm"
        destructive={pendingAction?.nextValue === "suspended"}
        pending={submitting}
        onConfirm={confirmChange}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}
