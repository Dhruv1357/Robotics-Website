import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  backHref?: string;
  backLabel?: string;
}

export function ErrorState({
  title = "Something went wrong",
  description = "An unexpected error occurred while loading this page.",
  onRetry,
  backHref = "/dashboard",
  backLabel = "Return to Dashboard",
}: ErrorStateProps) {
  return (
    <Card className="border-danger/40">
      <CardContent className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-danger/40 bg-danger/10 text-danger">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {onRetry ? (
            <Button type="button" variant="outline" onClick={onRetry}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Try again</span>
            </Button>
          ) : null}
          <Link
            href={backHref}
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-elevated px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface"
          >
            {backLabel}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
