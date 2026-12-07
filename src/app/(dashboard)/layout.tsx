import { requirePageSession } from "@/lib/auth/session";
import { getBrandingSettings } from "@/services/auth.service";
import { AppShell } from "@/components/layout/AppShell";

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
    <AppShell user={user} branding={branding}>
      {children}
    </AppShell>
  );
}
