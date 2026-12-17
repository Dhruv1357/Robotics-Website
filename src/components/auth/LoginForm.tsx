"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, KeyRound, ShieldCheck, Terminal } from "lucide-react";
import { devLoginSchema, type DevLoginInput } from "@/schemas/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginFormProps {
  oidcConfigured: boolean;
  devAuthEnabled: boolean;
  allowedDomains: string[];
  initialError?: string | null;
}

export function LoginForm({
  oidcConfigured,
  devAuthEnabled,
  allowedDomains,
  initialError = null,
}: LoginFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(
    initialError
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DevLoginInput>({
    resolver: zodResolver(devLoginSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onDevSubmit = async (values: DevLoginInput) => {
    setServerError(null);
    try {
      const res = await fetch("/api/auth/dev-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error?.message || "Unable to complete development sign-in."
        );
      }

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Sign-in failed."
      );
    }
  };

  return (
    <div className="space-y-5">
      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-foreground"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-danger"
            aria-hidden="true"
          />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>College Single Sign-On (OIDC)</span>
          </span>
          {allowedDomains.length > 0 ? (
            <span className="font-mono text-[11px] text-muted">
              {allowedDomains.join(", ")}
            </span>
          ) : null}
        </div>

        {oidcConfigured ? (
          <a
            href="/api/auth/oidc/login"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Continue with College SSO</span>
          </a>
        ) : (
          <div className="rounded-lg border border-warning/40 bg-warning/10 p-3.5 text-xs text-muted">
            <p className="font-medium text-foreground">
              College OIDC Provider Pending Configuration
            </p>
            <p className="mt-1">
              Set <code className="font-mono">OIDC_ISSUER</code>,{" "}
              <code className="font-mono">OIDC_CLIENT_ID</code>,{" "}
              <code className="font-mono">OIDC_CLIENT_SECRET</code>, and{" "}
              <code className="font-mono">SESSION_SECRET</code> in{" "}
              <code className="font-mono">.env.local</code> once your college
              identity provider is confirmed.
            </p>
          </div>
        )}
      </div>

      {devAuthEnabled ? (
        <div className="space-y-4 border-t border-border pt-5">
          <div className="flex items-center gap-2 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-xs text-foreground">
            <Terminal className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>
              <strong>Development Auth Active:</strong> Local-only sign-in is
              explicitly enabled and cannot run in production.
            </span>
          </div>

          <form
            onSubmit={handleSubmit(onDevSubmit)}
            className="space-y-3"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="dev-email">College Email</Label>
              <Input
                id="dev-email"
                type="email"
                autoComplete="email"
                placeholder={
                  allowedDomains[0]
                    ? `member@${allowedDomains[0]}`
                    : "member@pwioi.com"
                }
                aria-invalid={Boolean(errors.email)}
                {...register("email")}
              />
              {errors.email ? (
                <p className="text-xs text-danger">{errors.email.message}</p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="dev-fullName">Full Name (optional)</Label>
                <Input
                  id="dev-fullName"
                  type="text"
                  placeholder="Aarav Sharma"
                  aria-invalid={Boolean(errors.fullName)}
                  {...register("fullName")}
                />
                {errors.fullName ? (
                  <p className="text-xs text-danger">
                    {errors.fullName.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dev-studentId">Student ID (optional)</Label>
                <Input
                  id="dev-studentId"
                  type="text"
                  placeholder="ROBO-2026-01"
                  aria-invalid={Boolean(errors.studentId)}
                  {...register("studentId")}
                />
                {errors.studentId ? (
                  <p className="text-xs text-danger">
                    {errors.studentId.message}
                  </p>
                ) : null}
              </div>
            </div>

            <Button
              type="submit"
              variant="outline"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing in..." : "Sign in (Development Only)"}
            </Button>
          </form>
        </div>
      ) : null}

      <p className="text-center text-xs text-muted">
        First time here?{" "}
        <Link
          href="/register"
          className="font-medium text-accent hover:underline"
        >
          How member onboarding works
        </Link>
      </p>
    </div>
  );
}
