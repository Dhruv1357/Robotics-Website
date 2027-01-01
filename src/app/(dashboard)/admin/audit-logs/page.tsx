import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { requirePageSession } from "@/lib/auth/session";
import { listAuditLogs } from "@/services/audit-log.service";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Audit Logs" };
export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<{ page?: string; filter?: string }> }) {
  const user = await requirePageSession("admin");
  const params = await searchParams;
  const page = Math.min(10000, Math.max(1, Number.isSafeInteger(Number(params.page)) ? Number(params.page) : 1));
  const filter = params.filter === "inventory" ? "inventory" : undefined;
  const { total, rows } = await listAuditLogs(user, page, filter);
  const href = (p: number) => `/admin/audit-logs?page=${p}${filter ? "&filter=inventory" : ""}`;
  return <div className="space-y-6">
    <div className="lab-dashboard-hero rounded-[26px] border border-border p-6"><span className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-accent"><ShieldCheck className="size-4" /> Administration</span><h1 className="mt-2 text-2xl font-bold tracking-tight">Audit Logs</h1><p className="mt-1 text-sm text-muted">Read-only record of administrative and inventory changes, with actor, reason and timestamp.</p></div>
    <Card><CardHeader><CardTitle>{total} audit events</CardTitle></CardHeader><CardContent className="space-y-4">
      <div className="flex gap-3 text-sm"><Link className={!filter ? "font-semibold text-accent" : "text-muted hover:underline"} href="/admin/audit-logs">All events</Link><Link className={filter ? "font-semibold text-accent" : "text-muted hover:underline"} href="/admin/audit-logs?filter=inventory">Inventory only</Link></div>
      {rows.length === 0 ? <p className="rounded-lg border border-dashed border-border p-6 text-center text-muted">No events on this page.</p> : <ol className="divide-y divide-border">
        {rows.map(row => <li key={row.id} className="flex flex-wrap justify-between gap-3 py-3"><div><p className="flex flex-wrap items-center gap-2 font-medium"><Badge variant="accent">{row.entityType}</Badge>{row.action.replaceAll(".", " · ").replaceAll("_", " ")}</p><p className="mt-1 text-sm text-muted">{row.reason || "No reason recorded"}</p>{row.entity ? <Link href={row.entity.href} className="mt-1 inline-block text-xs text-accent hover:underline">{row.entity.label}</Link> : <p className="mt-1 break-all font-mono text-[10px] text-muted">{row.entityId}</p>}</div><div className="text-left sm:text-right"><p className="text-sm">{row.actor?.fullName ?? "System"} {row.actorRole ? `· ${row.actorRole}` : ""}</p><time className="text-xs text-muted" dateTime={row.createdAt}>{new Date(row.createdAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})} IST</time></div></li>)}
      </ol>}
      <div className="flex justify-between text-sm"><span className="text-muted">Page {page} of {Math.max(1,Math.ceil(total/30))}</span><div className="flex gap-3">{page>1 && <Link className="text-accent hover:underline" href={href(page-1)}>Previous</Link>}{page*30<total && <Link className="text-accent hover:underline" href={href(page+1)}>Next</Link>}</div></div>
    </CardContent></Card>
  </div>;
}
