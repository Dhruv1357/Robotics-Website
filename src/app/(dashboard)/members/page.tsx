import type { Metadata } from "next";
import { requirePageSession } from "@/lib/auth/session";
import { listUsers } from "@/services/user.service";
import { MembersDirectory } from "@/components/members/MembersDirectory";

export const metadata: Metadata = {
  title: "Members",
};

export const dynamic = "force-dynamic";

export default async function MembersPage() {
  await requirePageSession("coordinator");
  const users = await listUsers();

  return (
    <div className="space-y-6">
      <div>
        <h1
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-foreground"
        >
          Members Directory
        </h1>
        <p className="mt-1 text-sm text-muted">
          View registered robotics lab members, academic details, and account
          standing.
        </p>
      </div>

      <MembersDirectory initialUsers={users} />
    </div>
  );
}
