import { requirePageSession } from "@/lib/auth/session";
import { getBrandingSettings } from "@/services/auth.service";
import { AppShell } from "@/components/layout/AppShell";
import { isDevAuthEnabled } from "@/lib/auth/dev-auth";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, branding] = await Promise.all([
    requirePageSession("member"),
    getBrandingSettings(),
  ]);

  return (
    <AppShell user={user} branding={branding} localTest={isDevAuthEnabled() && process.env.ROBOTICS_LOCAL_TEST === "true"}>
      {children}
    </AppShell>
  );
}
