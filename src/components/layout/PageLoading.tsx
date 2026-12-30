import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function PageLoading({ title = "Loading workspace..." }: { title?: string }) {
  return (
    <div className="space-y-6" role="status" aria-live="polite" aria-label={title}>
      <div className="space-y-2">
        <div className="h-7 w-56 motion-safe:animate-pulse rounded-lg bg-elevated" />
        <div className="h-4 w-80 max-w-full motion-safe:animate-pulse rounded-md bg-elevated/70" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={idx}>
            <CardHeader className="pb-2">
              <div className="h-3 w-28 motion-safe:animate-pulse rounded bg-elevated" />
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="h-7 w-16 motion-safe:animate-pulse rounded bg-elevated" />
              <div className="h-3 w-36 motion-safe:animate-pulse rounded bg-elevated/70" />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="space-y-3 py-6">
          <div className="h-5 w-44 motion-safe:animate-pulse rounded bg-elevated" />
          <div className="h-12 w-full motion-safe:animate-pulse rounded-lg bg-elevated/60" />
          <div className="h-12 w-full motion-safe:animate-pulse rounded-lg bg-elevated/60" />
        </CardContent>
      </Card>
    </div>
  );
}
