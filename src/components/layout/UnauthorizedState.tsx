import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { ROLE_LABELS } from "@/lib/constants";
import type { UserRole } from "@/types/domain";
import { Card, CardContent } from "@/components/ui/card";

interface UnauthorizedStateProps {
  role: UserRole;
  title?: string;
  description?: string;
}

export function UnauthorizedState({
  role,
  title = "Access restricted",
  description = "You do not have permission to view or perform that action.",
}: UnauthorizedStateProps) {
  return (
    <Card className="border-warning/40 bg-warning/5" role="alert">
      <CardContent className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldAlert
            className="mt-0.5 h-5 w-5 shrink-0 text-warning"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            <p className="mt-0.5 text-sm text-muted">
              {description} Signed in as{" "}
              <span className="font-medium text-foreground">
                {ROLE_LABELS[role]}
              </span>
              .
            </p>
          </div>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex min-h-9 shrink-0 items-center rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface"
        >
          Dismiss
        </Link>
      </CardContent>
    </Card>
  );
}
