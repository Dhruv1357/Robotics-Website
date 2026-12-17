"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Save, ShieldCheck } from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import { updateProfileSchema, type UpdateProfileInput } from "@/schemas/user";
import type { UserProfile } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileForm({ initialProfile }: { initialProfile: UserProfile }) {
  const router = useRouter();
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [savedMessage, setSavedMessage] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      fullName: initialProfile.fullName,
      studentId: initialProfile.studentId ?? "",
      department: initialProfile.department ?? "",
      academicYear: initialProfile.academicYear ?? "",
      phone: initialProfile.phone ?? "",
    },
  });

  const onSubmit = async (values: UpdateProfileInput) => {
    setServerError(null);
    setSavedMessage(null);
    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || "Failed to update profile.");
      }
      setSavedMessage("Profile updated.");
      router.refresh();
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Personal &amp; Academic Details</CardTitle>
          <CardDescription>
            Keep your member identity accurate for equipment requests and lab
            recordkeeping.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {serverError ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-foreground"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
                <span>{serverError}</span>
              </div>
            ) : null}

            {savedMessage ? (
              <div
                role="status"
                aria-live="polite"
                className="flex items-start gap-2.5 rounded-lg border border-success/40 bg-success/10 p-3 text-sm text-foreground"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>{savedMessage}</span>
              </div>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  aria-invalid={Boolean(errors.fullName)}
                  {...register("fullName")}
                />
                {errors.fullName ? (
                  <p className="text-xs text-danger">{errors.fullName.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="studentId">Student / College ID</Label>
                <Input
                  id="studentId"
                  placeholder="e.g. 2026ECE042"
                  aria-invalid={Boolean(errors.studentId)}
                  {...register("studentId")}
                />
                {errors.studentId ? (
                  <p className="text-xs text-danger">{errors.studentId.message}</p>
                ) : null}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="department">Department</Label>
                <Input
                  id="department"
                  placeholder="e.g. Robotics & Automation"
                  aria-invalid={Boolean(errors.department)}
                  {...register("department")}
                />
                {errors.department ? (
                  <p className="text-xs text-danger">{errors.department.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="academicYear">Academic Year</Label>
                <Input
                  id="academicYear"
                  placeholder="e.g. 2nd Year"
                  aria-invalid={Boolean(errors.academicYear)}
                  {...register("academicYear")}
                />
                {errors.academicYear ? (
                  <p className="text-xs text-danger">{errors.academicYear.message}</p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone Number (optional)</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+91 98765 43210"
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
              />
              {errors.phone ? (
                <p className="text-xs text-danger">{errors.phone.message}</p>
              ) : null}
            </div>

            <div className="pt-2">
              <Button type="submit" disabled={isSubmitting}>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? "Saving..." : "Save Profile"}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-base">Account Standing</CardTitle>
          <CardDescription>
            Role and email verification are managed by your college SSO and lab
            administrators.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div>
            <p className="text-xs text-muted">College Email</p>
            <p className="mt-0.5 break-all font-medium text-foreground">
              {initialProfile.email}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="accent">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              <span>{ROLE_LABELS[initialProfile.role]}</span>
            </Badge>
            <Badge
              variant={
                initialProfile.status === "active" ? "success" : "danger"
              }
            >
              {initialProfile.status === "active" ? "Active" : "Suspended"}
            </Badge>
          </div>
          <div>
            <p className="text-xs text-muted">Member Since</p>
            <p className="mt-0.5 font-mono text-xs text-foreground">
              {new Date(initialProfile.createdAt).toLocaleDateString()}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
