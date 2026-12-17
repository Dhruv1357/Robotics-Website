import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Cpu, LockKeyhole, ShieldCheck } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { getBrandingSettings } from "@/services/auth.service";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getServerSession();
  if (session) {
    redirect("/dashboard");
  }

  const branding = await getBrandingSettings();

  return (
    <div className="min-h-screen bg-canvas text-foreground">
      <header className="border-b border-border bg-surface/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-accent/40 bg-accent/15 text-accent">
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">
                {branding.labName}
              </p>
              <p className="text-xs text-muted">{branding.clubName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="inline-flex min-h-10 items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
        <div className="max-w-3xl space-y-6">
          <Badge variant="accent">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>College Verified Access</span>
          </Badge>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            {branding.labName} Equipment &amp; Inventory System
          </h1>

          <p className="text-base leading-relaxed text-muted sm:text-lg">
            Centralized tracking for robotics components, individual assets,
            storage boxes, equipment requests, borrowing deadlines, project
            allocations, and verified returns.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/login"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
            >
              <span>Sign in with College Email</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-border bg-surface px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-elevated"
            >
              <span>Member Registration</span>
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <LockKeyhole className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Role-Based Access</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted">
              Verified college email authentication with server-enforced Member,
              Coordinator, and Administrator permissions.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Cpu className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Transactional Stock</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted">
              Hybrid quantity and individual-asset tracking backed by atomic
              PostgreSQL transactions and append-only audit logs.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Return &amp; Allocation Control</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted">
              Clear separation between return-expected loans and non-returnable
              project allocations, with verified physical returns.
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
