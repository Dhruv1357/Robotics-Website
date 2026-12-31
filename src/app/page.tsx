import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Box, Cpu, Eye, ShieldCheck, Sparkles } from "lucide-react";
import { getServerSession } from "@/lib/auth/session";
import { getBrandingSettings } from "@/services/auth.service";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LabIllustration } from "@/components/layout/LabIllustration";
import { PublicDashboardPreview } from "@/components/dashboard/PublicDashboardPreview";

export const dynamic = "force-dynamic";

const FEATURES = [
  { Icon: Cpu, label: "Equipment catalog", description: "Explore the lab’s robotics components and equipment, with clear tracking and verification status." },
  { Icon: Box, label: "Organized storage", description: "Keep storage boxes and their physical locations organized without guessing unknown quantities." },
  { Icon: ShieldCheck, label: "Verified access", description: "Secure college sign-in and dedicated workspaces for members, coordinators and administrators." },
];

export default async function HomePage() {
  const session = await getServerSession();
  if (session) redirect("/dashboard");
  const branding = await getBrandingSettings();

  return (
    <div className="lab-public min-h-screen text-foreground">
      <header className="lab-public-header sticky top-0 z-20 border-b border-border/70">
        <div className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-accent/35 bg-accent/10 text-accent shadow-[inset_0_1px_0_rgba(255,255,255,.13)]">
              <Cpu className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight sm:text-base">{branding.labName}</p>
              <p className="hidden truncate text-xs text-muted sm:block">{branding.clubName}</p>
            </div>
          </Link>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <a href="#dashboard-preview" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted hover:text-accent lg:inline-flex">Workspace preview</a>
            <ThemeToggle />
            <Link href="/login" className="inline-flex min-h-10 items-center justify-center rounded-full border border-border bg-surface/70 px-3.5 text-xs font-semibold transition-colors hover:border-accent/50 hover:text-accent sm:px-5 sm:text-sm">
              Sign in
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-14">
        <section aria-labelledby="hero-title" className="grid items-center gap-10 lg:grid-cols-[.9fr_1.14fr] lg:gap-12">
          <div className="lab-hero-enter space-y-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/8 px-3 py-1.5 text-xs font-medium text-accent">
              <span className="size-1.5 rounded-full bg-accent shadow-[0_0_9px_currentColor]" aria-hidden="true" />
              College robotics workspace
            </div>
            <h1 id="hero-title" className="max-w-xl text-[clamp(2.4rem,5vw,4.15rem)] font-bold leading-[1.04] tracking-[-0.055em]">
              Your robotics lab.<br />
              <span className="lab-title-accent">In sync.</span>
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              One organized workspace for {branding.labName}. Browse equipment, organize storage and manage member access, so your team can focus on building.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/login" className="lab-primary-action inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:bg-accent-hover sm:px-6">
                Sign in with college email <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a href="#dashboard-preview" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-border bg-surface/60 px-5 py-3 text-sm font-semibold transition-colors hover:border-accent/45 hover:bg-elevated">
                <Eye className="size-4" aria-hidden="true" /> Preview workspace
              </a>
            </div>
            <div className="flex items-start gap-2 text-xs leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
              <span>College-verified accounts · Role-based permissions · <Link href="/register" className="font-semibold text-accent hover:underline">Member onboarding</Link></span>
            </div>
          </div>
          <div className="lab-art-enter min-w-0">
            <PublicDashboardPreview labName={branding.labName} />
          </div>
        </section>

        <section aria-labelledby="workspace-features" className="mt-14 border-t border-border/70 pt-8 lg:mt-18 lg:pt-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="mb-1 text-xs font-semibold uppercase tracking-[.18em] text-accent">Built for the lab</p>
              <h2 id="workspace-features" className="text-xl font-semibold tracking-tight sm:text-3xl">Everything in its place.</h2>
            </div>
            <p className="text-sm text-muted">Designed for real laboratory operations.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {FEATURES.map(({ Icon, label, description }, index) => (
              <article key={label} className="lab-glass lab-feature rounded-[22px] p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs tracking-widest text-muted" aria-hidden="true">0{index + 1}</span>
                </div>
                <h3 className="text-base font-semibold tracking-tight">{label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
              </article>
            ))}
          </div>
        </section>
        <section aria-labelledby="lab-design" className="lab-glass mt-12 grid items-center gap-6 rounded-[26px] p-5 sm:p-7 lg:grid-cols-[1fr_.7fr] lg:gap-10">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.15em] text-accent"><Sparkles className="size-4" aria-hidden="true" /> Purpose-built for robotics</span>
            <h2 id="lab-design" className="text-2xl font-semibold tracking-tight sm:text-3xl">More time building. Less time searching.</h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted sm:text-base">A shared catalog, organized storage, and a role-aware workspace help your lab team keep track of what matters. Explore the interface above before signing in.</p>
            <Link href="/register" className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-4 py-2.5 text-sm font-semibold hover:border-accent/45">How membership works <ArrowRight className="size-4 text-accent" aria-hidden="true" /></Link>
          </div>
          <div className="lab-hero-frame mx-auto w-full max-w-[360px]"><LabIllustration id="home-diagram" /></div>
        </section>
        <footer className="mt-12 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-5 text-xs text-muted">
          <span>{branding.labName} · {branding.clubName}</span>
          <span>Equipment &amp; inventory workspace</span>
        </footer>
      </main>
    </div>
  );
}
