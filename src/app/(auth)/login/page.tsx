import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { ArrowRight, FlaskConical } from "lucide-react";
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
import { SignInEntryLink } from "@/components/layout/SignInEntryLink";

export const metadata: Metadata = {
  title: "Sign in",
};

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ authError?: string }>;
}) {
  const [session, authSettings, params, requestHeaders] = await Promise.all([
    getServerSession(),
    getAuthSettings(),
    searchParams,
    headers(),
  ]);

  if (session) {
    redirect("/dashboard");
  }

  const devAuthEnabled = isDevAuthEnabled();
  const localTestMode = devAuthEnabled && process.env.ROBOTICS_LOCAL_TEST === "true";
  const host = requestHeaders.get("host") ?? "";
  // A local development convenience only, not an authentication bypass.
  const showLocalTestShortcut = process.env.NODE_ENV === "development" &&
    !devAuthEnabled && process.env.ROBOTICS_LOCAL_TEST !== "true" &&
    (host === "localhost:3000" || host === "127.0.0.1:3000");

  return (
    <Card data-auth-page-ready className="rounded-[22px] border-0 bg-transparent shadow-none">
      <CardHeader className="lab-auth-card-heading">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Welcome back.
        </h1>
        <CardDescription>
          {localTestMode ? "Try the real workspace using a disposable local test account." : "Sign in with your verified college account to access your lab workspace."}
        </CardDescription>
      </CardHeader>
      <CardContent className="lab-auth-card-form">
        {showLocalTestShortcut ? (
          <div className="mb-5 rounded-xl border border-accent/30 bg-accent/8 p-3.5">
            <p className="flex items-center gap-2 text-sm font-semibold"><FlaskConical className="size-4 text-accent" aria-hidden="true" /> Testing before college sign-in?</p>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">Open the separate local test site to use the full dashboard with disposable accounts.</p>
            <SignInEntryLink href="http://127.0.0.1:3417/login" destination="local" className="lab-primary-action mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-accent-foreground hover:bg-accent-hover">
              Open local test sign-in <ArrowRight className="size-4" aria-hidden="true" />
            </SignInEntryLink>
          </div>
        ) : null}
        {localTestMode ? (
          <div className="mb-5 rounded-xl border border-accent/30 bg-accent/8 p-3.5">
            <p className="text-sm font-semibold">Local test accounts</p>
            <p className="mt-1 text-xs text-muted">Choose an email below and use the development sign-in form. Leave the optional fields blank.</p>
            <ul className="mt-3 space-y-1.5 text-xs">
              <li><span className="font-semibold">Administrator:</span> <span className="font-mono text-accent">admin@robotics.test</span></li>
              <li><span className="font-semibold">Coordinator:</span> <span className="font-mono text-accent">coordinator@robotics.test</span></li>
              <li><span className="font-semibold">Member:</span> <span className="font-mono text-accent">member@robotics.test</span></li>
            </ul>
          </div>
        ) : null}
        <LoginForm
          oidcConfigured={isOidcConfigured()}
          devAuthEnabled={devAuthEnabled}
          allowedDomains={authSettings.allowedEmailDomains}
          initialError={params.authError ?? null}
        />
      </CardContent>
    </Card>
  );
}
