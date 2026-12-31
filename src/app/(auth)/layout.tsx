import Link from "next/link";
import { Cpu, ShieldCheck } from "lucide-react";
import { getBrandingSettings } from "@/services/auth.service";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LabIllustration } from "@/components/layout/LabIllustration";

export const dynamic = "force-dynamic";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const branding = await getBrandingSettings();

  return (
    <div data-auth-scene className="lab-public lab-auth-scene flex min-h-screen flex-col text-foreground">
      <header className="lab-public-header border-b border-border/70">
        <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-accent/35 bg-accent/10 text-accent">
              <Cpu className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold sm:text-base">{branding.labName}</p>
              <p className="hidden truncate text-xs text-muted sm:block">{branding.clubName}</p>
            </div>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="lab-auth-main relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-9 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_0.88fr] lg:gap-16 lg:py-10">
        <aside className="lab-auth-intro hidden min-w-0 space-y-5 lg:block" aria-label="Robotics lab introduction">
          <p className="lab-auth-kicker text-xs font-semibold uppercase tracking-[.19em] text-accent">Your lab workspace</p>
          <h2 className="lab-auth-title text-4xl font-bold leading-tight tracking-[-.045em] xl:text-5xl">Your next build<br /><span className="lab-title-accent">starts here.</span></h2>
          <p className="lab-auth-description max-w-md text-sm leading-relaxed text-muted">Everything your lab team needs to explore equipment, organize storage and access its workspace using a verified college account.</p>
          <div className="lab-hero-frame lab-shared-art lab-auth-art max-w-[430px]"><LabIllustration id="auth-diagram" /></div>
        </aside>
        <div className="lab-auth-panel mx-auto w-full max-w-md space-y-4 lg:mx-0">
          <div className="lab-glass lab-auth-card rounded-[26px] p-1 sm:p-2">{children}<span className="lab-auth-card-sheen" aria-hidden="true" /></div>
          <div className="lab-auth-security flex items-center justify-center gap-2 text-center text-xs text-muted">
            <ShieldCheck className="size-4 shrink-0 text-accent" aria-hidden="true" />
            Secure college account access
          </div>
        </div>
      </main>
    </div>
  );
}
