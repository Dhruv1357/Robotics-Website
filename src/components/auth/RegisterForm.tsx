"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut,
  updateProfile,
} from "firebase/auth";
import { AlertCircle, CheckCircle2, Eye, EyeOff, UserPlus } from "lucide-react";
import {
  getFirebaseAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";
import { signUpFormSchema, type SignUpFormInput } from "@/schemas/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [verificationSentTo, setVerificationSentTo] = React.useState<string | null>(
    null
  );
  const clientConfigured = isFirebaseClientConfigured();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormInput>({
    resolver: zodResolver(signUpFormSchema),
    mode: "onBlur",
    reValidateMode: "onChange",
  });

  const onSubmit = async (values: SignUpFormInput) => {
    setServerError(null);
    try {
      const auth = getFirebaseAuth();
      const credential = await createUserWithEmailAndPassword(
        auth,
        values.email,
        values.password
      );
      await updateProfile(credential.user, {
        displayName: values.fullName,
      });
      await sendEmailVerification(credential.user);
      await signOut(auth);
      try {
        localStorage.setItem(
          `pending_profile_${values.email.trim().toLowerCase()}`,
          JSON.stringify({
            fullName: values.fullName,
            studentId: values.studentId,
            department: values.department || undefined,
            academicYear: values.academicYear || undefined,
          })
        );
      } catch {
        // Ignore storage errors if blocked
      }
      setVerificationSentTo(values.email);
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Account registration failed."
      );
    }
  };

  if (verificationSentTo) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="space-y-4 rounded-xl border border-success/40 bg-success/10 p-5"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Verify your college email
            </h2>
            <p className="mt-1 text-sm text-muted">
              A verification link has been sent to{" "}
              <span className="font-medium text-foreground">
                {verificationSentTo}
              </span>
              . Open the link to verify your address, then sign in. New accounts
              receive the Member role by default.
            </p>
          </div>
        </div>
        <Button
          type="button"
          className="w-full"
          onClick={() => router.push("/login")}
        >
          Proceed to Sign in
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {!clientConfigured ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-warning/40 bg-warning/10 p-3.5 text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
          <p className="text-xs text-muted">
            Configure <code className="font-mono">NEXT_PUBLIC_FIREBASE_*</code> in{" "}
            <code className="font-mono">.env.local</code> before creating accounts.
          </p>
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
          <Label htmlFor="reg-name">
            Full Name <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="reg-name"
            type="text"
            autoComplete="name"
            required
            aria-invalid={errors.fullName ? "true" : undefined}
            aria-describedby={errors.fullName ? "reg-name-error" : undefined}
            {...register("fullName")}
          />
          {errors.fullName ? (
            <p id="reg-name-error" role="alert" className="text-xs text-danger">
              {errors.fullName.message}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="reg-student-id">
              College / Student ID <span aria-hidden="true">*</span>
            </Label>
            <Input
              id="reg-student-id"
              type="text"
              autoCorrect="off"
              autoCapitalize="characters"
              spellCheck={false}
              required
              aria-invalid={errors.studentId ? "true" : undefined}
              aria-describedby={errors.studentId ? "reg-sid-error" : undefined}
              {...register("studentId")}
            />
            {errors.studentId ? (
              <p id="reg-sid-error" role="alert" className="text-xs text-danger">
                {errors.studentId.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reg-year">Academic Year (Optional)</Label>
            <Input
              id="reg-year"
              type="text"
              placeholder="e.g., 2nd Year"
              {...register("academicYear")}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-dept">Department (Optional)</Label>
          <Input
            id="reg-dept"
            type="text"
            placeholder="e.g., Robotics & Automation"
            {...register("department")}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-email">
            College Email <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="reg-email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "reg-email-error" : "reg-email-hint"}
            {...register("email")}
          />
          <p id="reg-email-hint" className="text-xs text-muted">
            Must match an administrator-approved college email domain.
          </p>
          {errors.email ? (
            <p id="reg-email-error" role="alert" className="text-xs text-danger">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="reg-password">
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
            id="reg-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            aria-invalid={errors.password ? "true" : undefined}
            aria-describedby={errors.password ? "reg-password-error" : "reg-pwd-hint"}
            {...register("password")}
          />
          <p id="reg-pwd-hint" className="text-xs text-muted">
            Minimum 8 characters.
          </p>
          {errors.password ? (
            <p id="reg-password-error" role="alert" className="text-xs text-danger">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-confirm-password">
            Confirm Password <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="reg-confirm-password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            aria-invalid={errors.confirmPassword ? "true" : undefined}
            aria-describedby={
              errors.confirmPassword ? "reg-confirm-error" : undefined
            }
            {...register("confirmPassword")}
          />
          {errors.confirmPassword ? (
            <p id="reg-confirm-error" role="alert" className="text-xs text-danger">
              {errors.confirmPassword.message}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || !clientConfigured}
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          <span>{isSubmitting ? "Creating account..." : "Create Member Account"}</span>
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        Already verified?{" "}
        <Link
          href="/login"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
