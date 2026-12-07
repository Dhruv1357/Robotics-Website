import type { Metadata } from "next";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Verify College Email",
};

export default function VerifyEmailPage() {
  return (
    <Card>
      <CardHeader>
        <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl border border-accent/40 bg-accent/15 text-accent">
          <MailCheck className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Verify your college email
        </h1>
        <CardDescription>
          Your college email address must be verified before you can access the
          robotics lab dashboard or request equipment.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ol className="list-decimal space-y-2 pl-5 text-sm text-muted">
          <li>Open the verification email sent to your college inbox.</li>
          <li>Click the confirmation link to verify your address.</li>
          <li>Return to the sign-in page and log in again.</li>
        </ol>
        <Link
          href="/login"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
        >
          Back to Sign in
        </Link>
      </CardContent>
    </Card>
  );
}
