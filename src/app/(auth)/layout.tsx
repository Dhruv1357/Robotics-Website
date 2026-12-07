import Link from "next/link";
import { Cpu } from "lucide-react";
import { getBrandingSettings } from "@/services/auth.service";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

export const dynamic = "force-dynamic";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const branding = await getBrandingSettings();

  return (
    <div className="min-h-screen bg-canvas text-foreground flex flex-col">
      <header className="flex h-16 items-center justify-between border-b border-border bg-surface/80 px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-semibold text-foreground"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-accent/40 bg-accent/15 text-accent">
            <Cpu className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>{branding.labName}</span>
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
