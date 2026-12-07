"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { AlertCircle, Eye, EyeOff, LogIn } from "lucide-react";
import {
  createGoogleProvider,
  getFirebaseAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";
import { loginFormSchema, type LoginFormInput } from "@/schemas/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [googlePending, setGooglePending] = React.useState(false);
  const clientConfigured = isFirebaseClientConfigured();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInput>({
    resolver: zodResolver(loginFormSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const exchangeTokenForSession = async (
    idToken: string,
    emailHint?: string | null
  ) => {
    let pendingProfile: Record<string, string | undefined> = {};
    const normalizedEmail = emailHint?.trim().toLowerCase();
    if (normalizedEmail) {
      try {
        const raw = localStorage.getItem(`pending_profile_${normalizedEmail}`);
        if (raw) {
          pendingProfile = JSON.parse(raw) as Record<string, string | undefined>;
        }
      } catch {
        // Ignore storage errors
      }
    }

    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, ...pendingProfile }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data?.error?.message || "Unable to establish authenticated session."
      );
    }

    if (normalizedEmail) {
      try {
        localStorage.removeItem(`pending_profile_${normalizedEmail}`);
      } catch {
        // Ignore storage errors
      }
    }

    router.push("/dashboard");
    router.refresh();
  };

  const onSubmit = async (values: LoginFormInput) => {
    setServerError(null);
    try {
      const auth = getFirebaseAuth();
      const credential = await signInWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );

      if (!credential.user.emailVerified) {
        await signOut(auth);
        router.push("/verify-email");
        return;
      }

      const idToken = await credential.user.getIdToken(true);
      await exchangeTokenForSession(idToken, credential.user.email);
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Sign-in failed."
      );
    }
  };

  const handleGoogleSignIn = async () => {
    setServerError(null);
    setGooglePending(true);
    try {
      const auth = getFirebaseAuth();
      const credential = await signInWithPopup(auth, createGoogleProvider());
      const idToken = await credential.user.getIdToken(true);
      await exchangeTokenForSession(idToken, credential.user.email);
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Google sign-in failed."
      );
    } finally {
      setGooglePending(false);
    }
  };

  return (
    <div className="space-y-6">
      {!clientConfigured ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning/10 p-3.5 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <div>
            <p className="font-medium">Firebase Client Configuration Needed</p>
            <p className="mt-0.5 text-xs text-muted">
              Set <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code> and{" "}
              <code className="font-mono">FIREBASE_*</code> variables in{" "}
              <code className="font-mono">.env.local</code> to enable sign-in.
            </p>
          </div>
        </div>
      ) : null}

      {serverError ? (
        <div
          role="alert"
          aria-live="assertive"
          className="flex items-start gap-3 rounded-lg border border-danger/40 bg-danger/10 p-3.5 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="login-email">
            College Email <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="next"
            required
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "login-email-error" : "login-email-hint"}
            placeholder="name@college.edu"
            {...register("email")}
          />
          <p id="login-email-hint" className="text-xs text-muted">
            Sign in with your verified institutional email address.
          </p>
          {errors.email ? (
            <p id="login-email-error" role="alert" className="text-xs text-danger">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">
              Password <span aria-hidden="true">*</span>
            </Label>
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="inline-flex min-h-8 items-center gap-1.5 text-xs font-medium text-muted hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{showPassword ? "Hide" : "Show"}</span>
            </button>
          </div>
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            enterKeyHint="done"
            required
            aria-invalid={errors.password ? "true" : undefined}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            {...register("password")}
          />
          {errors.password ? (
            <p id="login-password-error" role="alert" className="text-xs text-danger">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || googlePending || !clientConfigured}
        >
          <LogIn className="h-4 w-4" aria-hidden="true" />
          <span>{isSubmitting ? "Signing in..." : "Sign in"}</span>
        </Button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-border" />
        <span className="mx-3 shrink text-xs uppercase tracking-wider text-muted">
          Or
        </span>
        <div className="flex-grow border-t border-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={handleGoogleSignIn}
        disabled={isSubmitting || googlePending || !clientConfigured}
      >
        <span>
          {googlePending ? "Connecting to Google..." : "Continue with College Google"}
        </span>
      </Button>

      <p className="text-center text-sm text-muted">
        New club member?{" "}
        <Link
          href="/register"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Create a member account
        </Link>
      </p>
    </div>
  );
}
