"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Save } from "lucide-react";
import type { SystemSettingsBundle } from "@/services/settings.service";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function SystemSettingsForm({
  initialSettings,
}: {
  initialSettings: SystemSettingsBundle;
}) {
  const router = useRouter();
  const [labName, setLabName] = React.useState(initialSettings.branding.labName);
  const [clubName, setClubName] = React.useState(
    initialSettings.branding.clubName
  );
  const [supportEmail, setSupportEmail] = React.useState(
    initialSettings.branding.supportEmail ?? ""
  );
  const [logoUrl, setLogoUrl] = React.useState(
    initialSettings.branding.logoUrl ?? ""
  );
  const [domainsText, setDomainsText] = React.useState(
    initialSettings.auth.allowedEmailDomains.join(", ")
  );
  const [requireVerification, setRequireVerification] = React.useState(
    initialSettings.auth.requireEmailVerification
  );
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setSaved(null);

    const allowedEmailDomains = domainsText
      .split(",")
      .map((item) => item.trim().toLowerCase().replace(/^@+/, ""))
      .filter(Boolean);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          branding: {
            labName,
            clubName,
            supportEmail: supportEmail || null,
            logoUrl: logoUrl || null,
          },
          auth: {
            allowedEmailDomains,
            requireEmailVerification: requireVerification,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error?.message || "Unable to update system settings."
        );
      }
      setSaved("System settings updated and recorded in audit log.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update system settings."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      {saved ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-lg border border-success/40 bg-success/10 p-3 text-sm text-foreground"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
          <span>{saved}</span>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Lab Branding</CardTitle>
            <CardDescription>
              Displayed in the navigation sidebar, page titles, and sign-in
              screens.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="labName">Lab Name</Label>
              <Input
                id="labName"
                value={labName}
                onChange={(e) => setLabName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="clubName">Club / Organization Subtitle</Label>
              <Input
                id="clubName"
                value={clubName}
                onChange={(e) => setClubName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="supportEmail">Support Email (optional)</Label>
              <Input
                id="supportEmail"
                type="email"
                placeholder="robotics-lab@pwioi.com"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="logoUrl">Logo URL (optional)</Label>
              <Input
                id="logoUrl"
                type="url"
                placeholder="https://example.com/logo.png"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Authentication &amp; Domain Policy</CardTitle>
            <CardDescription>
              Controls which college email domains can sign in via OIDC or
              isolated development auth.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="allowedDomains">
                Allowed College Email Domains (comma-separated)
              </Label>
              <Input
                id="allowedDomains"
                placeholder="pwioi.com"
                value={domainsText}
                onChange={(e) => setDomainsText(e.target.value)}
              />
              <p className="text-xs text-muted">
                Fail-closed: if empty and no environment fallback is set,
                non-admin logins are rejected.
              </p>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border bg-elevated/40 p-3 text-sm">
              <input
                type="checkbox"
                checked={requireVerification}
                onChange={(e) => setRequireVerification(e.target.checked)}
                className="mt-1 h-4 w-4 accent-accent"
              />
              <span>
                <span className="block font-medium text-foreground">
                  Require verified college email claim
                </span>
                <span className="block text-xs text-muted">
                  Recommended. Rejects OIDC sign-ins whose identity provider
                  has not verified the user&apos;s email address.
                </span>
              </span>
            </label>
          </CardContent>
        </Card>
      </div>

      <div>
        <Button type="submit" disabled={submitting}>
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{submitting ? "Saving..." : "Save System Settings"}</span>
        </Button>
      </div>
    </form>
  );
}
