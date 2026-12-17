import type { Metadata } from "next";
import { requirePageSession } from "@/lib/auth/session";
import { getSystemSettings } from "@/services/settings.service";
import { SystemSettingsForm } from "@/components/admin/SystemSettingsForm";

export const metadata: Metadata = {
  title: "System Settings",
};

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requirePageSession("admin");
  const settings = await getSystemSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-foreground"
        >
          System Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Configure laboratory branding and allowed college email domains.
        </p>
      </div>

      <SystemSettingsForm initialSettings={settings} />
    </div>
  );
}
