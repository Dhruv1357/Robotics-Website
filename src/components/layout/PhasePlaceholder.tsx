import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";
import { EmptyState } from "@/components/layout/EmptyState";
import { Badge } from "@/components/ui/badge";

interface PhasePlaceholderProps {
  title: string;
  phase: string;
  description: string;
}

export function PhasePlaceholder({
  title,
  phase,
  description,
}: PhasePlaceholderProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1
            tabIndex={-1}
            className="text-2xl font-bold tracking-tight text-foreground"
          >
            {title}
          </h1>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        <Badge variant="accent">{phase}</Badge>
      </div>

      <EmptyState
        icon={Layers}
        title={`${title} scheduled for ${phase}`}
        description="Role-based route protection and navigation are active in Phase 1. Module CRUD, real-time data views, and transactional workflows will be implemented after Phase 1 approval."
        action={
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-elevated px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Dashboard</span>
          </Link>
        }
      />
    </div>
  );
}
