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
    <Card className="rounded-[22px] border-0 bg-transparent shadow-none">
      <CardHeader>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Welcome back.
        </h1>
        <CardDescription>
          Sign in with your verified college account to access your lab workspace.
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
