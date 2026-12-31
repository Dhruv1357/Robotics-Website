"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, CheckCircle2, KeyRound, LoaderCircle, ShieldCheck, Terminal } from "lucide-react";
import { devLoginSchema, type DevLoginInput } from "@/schemas/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SignInProgress, type SignInProgressState } from "@/components/auth/SignInProgress";
import { navigateWithRouteMotion } from "@/lib/route-motion";
import { signInCompletion, waitForSignInPresentation, SIGN_IN_FINISH_HOLD_MS } from "@/lib/signin-presentation";

interface LoginFormProps {
  oidcConfigured: boolean;
  devAuthEnabled: boolean;
  localTestMode?: boolean;
  allowedDomains: string[];
  initialError?: string | null;
}

export function LoginForm({
  oidcConfigured,
  devAuthEnabled,
  localTestMode = false,
  allowedDomains,
  initialError = null,
}: LoginFormProps) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(
    initialError
  );

  const [signInComplete, setSignInComplete] = React.useState(false);
  const [signInProgress, setSignInProgress] = React.useState<SignInProgressState | null>(null);
  const signInController = React.useRef<AbortController | null>(null);

  React.useEffect(() => () => signInController.current?.abort(), []);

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
    setSignInComplete(false);
    const controller = new AbortController();
    signInController.current?.abort();
    signInController.current = controller;
    const startedAt = performance.now();
    setSignInProgress({ stage: "verifying", startedAt });
    try {
      const res = await fetch("/api/auth/dev-login", {
        signal: controller.signal,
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

      if (controller.signal.aborted) return;
      // Only the real, successful authentication response advances to confirmation.
      setSignInComplete(true);
      const confirmedAt = performance.now();
      const completion = signInCompletion(confirmedAt - startedAt);
      setSignInProgress({ stage: "opening", startedAt, confirmedAt, ...completion });
      // Warm the real authenticated route while the rover is moving, never before verification.
      router.prefetch("/dashboard");
      await waitForSignInPresentation(completion.duration + SIGN_IN_FINISH_HOLD_MS, controller.signal);
      if (controller.signal.aborted) return;
      navigateWithRouteMotion("workspace", () => {
        router.push("/dashboard");
        router.refresh();
      });
    } catch (error) {
      if (controller.signal.aborted) return;
      setSignInProgress(null);
      setSignInComplete(false);
      setServerError(
        error instanceof Error ? error.message : "Sign-in failed."
      );
    } finally {
      if (signInController.current === controller) signInController.current = null;
    }
  };

  const profileFields = (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="space-y-1.5">
        <Label htmlFor="dev-fullName">Full Name (optional)</Label>
        <Input
          id="dev-fullName"
          type="text"
          placeholder="Aarav Sharma"
          aria-invalid={Boolean(errors.fullName)}
          {...register("fullName", { setValueAs: (value: unknown) => typeof value === "string" ? value.trim() || undefined : undefined })}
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
          {...register("studentId", { setValueAs: (value: unknown) => typeof value === "string" ? value.trim() || undefined : undefined })}
        />
        {errors.studentId ? (
          <p className="text-xs text-danger">
            {errors.studentId.message}
          </p>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="space-y-5">
      {signInProgress ? <SignInProgress progress={signInProgress} /> : null}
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

      {localTestMode && !oidcConfigured ? null : <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>College sign-in</span>
          </span>
          {allowedDomains.length > 0 ? (
            <span className="min-w-0 break-words text-right font-mono text-[11px] text-muted">
              {allowedDomains.join(", ")}
            </span>
          ) : null}
        </div>

        {oidcConfigured ? (
          <a
            href="/api/auth/oidc/login"
            className="lab-primary-action inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>Continue with College SSO</span>
          </a>
        ) : (
          <div className="rounded-lg border border-warning/40 bg-warning/10 p-3.5 text-xs text-muted">
            <p className="font-medium text-foreground">
              College sign-in is not available yet
            </p>
            <p className="mt-1 leading-relaxed">
              Secure college account access is pending configuration. Please contact your lab administrator for access.
            </p>
          </div>
        )}
      </div>}

      {devAuthEnabled ? (
        <div className={localTestMode ? "space-y-3" : "space-y-4 border-t border-border pt-5"}>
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

            {localTestMode ? (
              <details open={errors.fullName || errors.studentId ? true : undefined} className="rounded-lg border border-border/75 px-3 py-2">
                <summary className="cursor-pointer text-xs font-medium text-muted">Optional profile fields</summary>
                <div className="pt-3">{profileFields}</div>
              </details>
            ) : profileFields}

            <Button
              type="submit"
              className="lab-primary-action lab-signin-submit w-full rounded-full"
              disabled={isSubmitting || signInComplete}
              aria-busy={isSubmitting || signInComplete}
            >
              {signInComplete ? (
                <><CheckCircle2 className="size-4" aria-hidden="true" /><span>Opening your workspace</span></>
              ) : isSubmitting ? (
                <><LoaderCircle className="size-4 motion-safe:animate-spin" aria-hidden="true" /><span>Signing in...</span></>
              ) : (
                <><span>Sign in (Development Only)</span><ArrowRight className="size-4" aria-hidden="true" /></>
              )}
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
