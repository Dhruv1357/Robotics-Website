import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function PageLoading({ title = "Loading workspace..." }: { title?: string }) {
  return (
    <div className="space-y-6" role="status" aria-live="polite" aria-label={title}>
      <div className="robot-page-loading">
        <svg viewBox="0 0 116 58" fill="none" className="robot-page-loading__graphic" aria-hidden="true" focusable="false">
          <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="32" y="8" width="52" height="39" rx="7" fill="var(--bg-elevated)"/>
            <path d="M32 18H16m16 9H7m25 9H16m68-18h16m-16 9h25m-25 9h16M44 8V3m14 5V3m14 5V3M44 47v7m14-7v7m14-7v7" strokeOpacity=".6"/>
            <rect x="44" y="17" width="28" height="21" rx="4" fill="var(--bg-surface)"/>
            <path d="M50 28h5l3-5 4 10 4-5h2"/>
            <path className="robot-page-loading__scan" d="M34 8v39" strokeWidth="2.5"/>
          </g>
        </svg>
        <div><p className="font-medium text-foreground">{title}</p><p className="mt-1 text-xs text-muted">Retrieving lab records</p></div>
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
