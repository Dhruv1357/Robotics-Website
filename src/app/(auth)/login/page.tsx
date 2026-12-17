import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isDevAuthEnabled } from "@/lib/auth/dev-auth";
import { isOidcConfigured } from "@/lib/auth/oidc";
import { getServerSession } from "@/lib/auth/session";
import { getAuthSettings } from "@/services/auth.service";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
};

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string }>;
}) {
  const [session, authSettings, params] = await Promise.all([
    getServerSession(),
    getAuthSettings(),
    searchParams,
  ]);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <Card>
      <CardHeader>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Sign in to your account
        </h1>
        <CardDescription>
          Access equipment inventory, requests, and borrowing records with your
          verified college account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <LoginForm
          oidcConfigured={isOidcConfigured()}
          devAuthEnabled={isDevAuthEnabled()}
          allowedDomains={authSettings.allowedEmailDomains}
          initialError={params.authError ?? null}
        />
      </CardContent>
    </Card>
  );
}
