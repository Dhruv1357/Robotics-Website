"use client";

import Link from "next/link";
import { ArrowRight, KeyRound, ShieldCheck } from "lucide-react";

interface RegisterFormProps {
  oidcConfigured: boolean;
  allowedDomains: string[];
}

export function RegisterForm({
  oidcConfigured,
  allowedDomains,
}: RegisterFormProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-3 rounded-lg border border-border bg-elevated/60 p-4 text-sm text-muted">
        <div className="flex items-start gap-2.5">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-accent"
            aria-hidden="true"
          />
          <div className="space-y-1.5">
            <p className="font-medium text-foreground">
              Your verified college account is your membership
            </p>
            <p>
              Accounts are provisioned automatically on your first verified
              college sign-in and receive the{" "}
              <span className="font-medium text-foreground">Member</span> role
              by default.
            </p>
            {allowedDomains.length > 0 ? (
              <p className="text-xs">
                Allowed domain(s):{" "}
                <span className="font-mono text-foreground">
                  {allowedDomains.join(", ")}
                </span>
              </p>
            ) : (
              <p className="text-xs text-warning">
                Allowed college email domains must be configured by an
                administrator before member onboarding opens.
              </p>
            )}
          </div>
        </div>
      </div>

      {oidcConfigured ? (
        <a
          href="/api/auth/oidc/login"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          <span>Sign in &amp; Activate with College SSO</span>
        </a>
      ) : (
        <Link
          href="/login"
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          <span>Go to Sign in</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
