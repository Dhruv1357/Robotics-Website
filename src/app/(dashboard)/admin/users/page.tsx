import type { Metadata } from "next";
import { requirePageSession } from "@/lib/auth/session";
import { listUsers } from "@/services/user.service";
import { UserManagementTable } from "@/components/admin/UserManagementTable";

export const metadata: Metadata = {
  title: "Users & Roles",
};

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await requirePageSession("admin");
  const users = await listUsers();

  return (
    <div className="space-y-6">
      <div>
        <h1
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-foreground"
        >
          Users &amp; Roles
        </h1>
        <p className="mt-1 text-sm text-muted">
          Promote members to Coordinators or Administrators, or suspend
          accounts. All changes are audit logged.
        </p>
      </div>

      <UserManagementTable initialUsers={users} currentAdminId={admin.id} />
    </div>
  );
}
