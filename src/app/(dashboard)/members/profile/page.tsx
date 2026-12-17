import type { Metadata } from "next";
import { requirePageSession } from "@/lib/auth/session";
import { getUserProfileById } from "@/services/user.service";
import { ProfileForm } from "@/components/members/ProfileForm";

export const metadata: Metadata = {
  title: "My Profile",
};

export const dynamic = "force-dynamic";

export default async function MemberProfilePage() {
  const session = await requirePageSession("member");
  const profile = await getUserProfileById(session.id);

  return (
    <div className="space-y-6">
      <div>
        <h1
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-foreground"
        >
          My Profile
        </h1>
        <p className="mt-1 text-sm text-muted">
          Manage your student identification and contact details.
        </p>
      </div>

      <ProfileForm initialProfile={profile} />
    </div>
  );
}
