import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isOidcConfigured } from "@/lib/auth/oidc";
import { getServerSession } from "@/lib/auth/session";
import { getAuthSettings } from "@/services/auth.service";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Member Onboarding",
};

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const [session, authSettings] = await Promise.all([
    getServerSession(),
    getAuthSettings(),
  ]);

  if (session) {
    redirect("/dashboard");
  }

  return (
    <Card className="rounded-[22px] border-0 bg-transparent shadow-none">
      <CardHeader>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Join the lab.
        </h1>
        <CardDescription>
          New verified college accounts start with the Member role. Coordinators
          and Administrators are assigned by an existing lab administrator.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <RegisterForm
          oidcConfigured={isOidcConfigured()}
          allowedDomains={authSettings.allowedEmailDomains}
        />
      </CardContent>
    </Card>
  );
}
