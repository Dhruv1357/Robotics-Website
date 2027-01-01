import type { Metadata } from "next";
import Link from "next/link";
import { Box, History, ArrowLeftRight, ClipboardCheck } from "lucide-react";
import { requirePageSession } from "@/lib/auth/session";
import { listStockHistory } from "@/services/stock.service";
import { listEquipment } from "@/services/equipment.service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Inventory History" };
export const dynamic = "force-dynamic";

const labels: Record<string, string> = { STOCK_VERIFIED: "Initial verification", STOCK_ADDED: "Stock added", STOCK_REMOVED: "Stock removed", STOCK_TRANSFERRED: "Box transfer", INVENTORY_CORRECTION: "Count correction", ASSET_CREATED: "Asset registered", ASSET_UPDATED: "Asset updated" };

export default async function InventoryHistoryPage({ searchParams }: { searchParams: Promise<{ equipmentId?: string; page?: string }> }) {
  const actor = await requirePageSession("coordinator");
  const params = await searchParams;
  const equipmentId = typeof params.equipmentId === "string" ? params.equipmentId : undefined;
  const page = Math.min(10000, Math.max(1, Number.isSafeInteger(Number(params.page)) ? Number(params.page) : 1));
  const [data, catalog] = await Promise.all([listStockHistory(actor, equipmentId || undefined, page), listEquipment({ includeInactive: true })]);
  const url = (p: number) => `/inventory/history?page=${p}${equipmentId ? "&equipmentId=" + encodeURIComponent(equipmentId) : ""}`;
  return <div className="space-y-6">
    <div className="lab-dashboard-hero rounded-[26px] border border-border p-6">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-accent"><History className="size-4" /> Inventory ledger</div>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">Inventory History</h1>
      <p className="mt-1 text-sm text-muted">Append-only record of physical stock counts, corrections and transfers. No record is edited or deleted through the app.</p>
    </div>
    <Card>
      <CardHeader><CardTitle className="text-base">{data.total} recorded transactions</CardTitle></CardHeader>
      <CardContent className="space-y-5">
        <form action="/inventory/history" className="flex flex-wrap items-end gap-2">
          <label className="space-y-1 text-sm font-medium">Equipment
            <select className="block min-h-11 max-w-full rounded-lg border border-border bg-canvas px-3 text-sm" name="equipmentId" defaultValue={equipmentId ?? ""}>
              <option value="">All equipment</option>{catalog.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label><button type="submit" className="min-h-11 rounded-lg bg-accent px-4 text-sm font-semibold text-accent-foreground">Filter history</button>
          {equipmentId && <Link href="/inventory/history" className="px-2 py-3 text-sm text-accent hover:underline">Clear filter</Link>}
        </form>
        {data.transactions.length === 0 ? <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted"><ClipboardCheck className="mx-auto mb-3 size-8 text-accent" />No stock changes recorded on this page.</div> :
          <ol className="divide-y divide-border">{data.transactions.map(row => <li key={row.id} className="grid gap-3 py-4 sm:grid-cols-[1fr_auto]">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="grid size-9 place-items-center rounded-lg border border-accent/20 bg-accent/10 text-accent">{row.action === "STOCK_TRANSFERRED" ? <ArrowLeftRight className="size-4" /> : <Box className="size-4" />}</span>
                <Link href={`/inventory/${row.equipmentId}`} className="font-semibold hover:text-accent hover:underline">{row.equipmentName}</Link>
                <Badge variant="accent">{labels[row.action] ?? row.action.replaceAll("_", " ")}</Badge>
              </div>
              <p className="text-sm text-muted">{row.assetTag ? `${row.assetTag} · ` : ""}{row.reason ?? "No reason recorded"}{row.fromBox && row.fromBox === row.toBox ? ` · ${row.fromBox}` : row.fromBox || row.toBox ? ` · ${row.fromBox ?? "—"} → ${row.toBox ?? "—"}` : ""}</p>
              {(row.locationChanges.length > 0 || row.beforeAsset || row.afterAsset) && <details className="mt-2 text-xs text-muted">
                <summary className="cursor-pointer font-medium text-accent">Before / after details</summary>
                <ul className="mt-2 space-y-1">
                  {row.locationChanges.map(loc => <li key={loc.boxId}>{loc.box}: {loc.before ?? "Unknown"} → {loc.after ?? "Unknown"} {row.unit}</li>)}
                  {(row.beforeAsset || row.afterAsset) && <li>Asset status: {row.beforeAsset?.status.replaceAll("_"," ") ?? "Not registered"} → {row.afterAsset?.status.replaceAll("_"," ") ?? "—"} · Condition: {row.beforeAsset?.condition ?? "—"} → {row.afterAsset?.condition ?? "—"}</li>}
                </ul>
              </details>}
              <p className="text-xs text-muted">{row.actor} · <time dateTime={row.createdAt}>{new Date(row.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} IST</time></p>
            </div>
            <div className="text-left sm:text-right">
              <p className="font-mono text-lg font-semibold text-foreground">{row.action === "STOCK_TRANSFERRED" ? `${row.movedQty ?? "—"} moved` : row.after === null ? "Not yet verified" : row.quantityDelta === 0 ? "No count change" : `${row.quantityDelta > 0 ? "+" : ""}${row.quantityDelta} ${row.unit}`}</p>
              <p className="text-xs text-muted">Available: {row.before ?? "Unknown"} → {row.after ?? "Unknown"}</p>
            </div>
          </li>)}</ol>}
        <div className="flex items-center justify-between text-sm"><span className="text-muted">Page {page} of {Math.max(1, Math.ceil(data.total/30))}</span><div className="flex gap-3">{page > 1 && <Link className="text-accent hover:underline" href={url(page - 1)}>Previous</Link>}{page * 30 < data.total && <Link className="text-accent hover:underline" href={url(page + 1)}>Next</Link>}</div></div>
      </CardContent>
    </Card>
  </div>;
}
