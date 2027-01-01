"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { showRobotOperationFeedback } from "@/components/layout/RobotOperationFeedback";
import { ArrowLeftRight, ClipboardCheck, History, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import type { EquipmentDetailDto } from "@/services/equipment.service";
import type { StorageBoxDto } from "@/services/storage-box.service";
import { adjustStockSchema, transferStockSchema } from "@/schemas/stock";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const selectClass = "min-h-11 w-full rounded-lg border border-border bg-canvas px-3 text-sm text-foreground disabled:opacity-60";
const number = (value: string) => value.trim() === "" ? Number.NaN : Number(value);
type Row = { storageBoxId: string; quantity: string };
type Mode = "verify" | "adjust" | "transfer";

export function StockOperations({ item, boxes }: { item: EquipmentDetailDto; boxes: StorageBoxDto[] }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(item.stockVerified ? "adjust" : "verify");
  const [rows, setRows] = useState<Row[]>(item.locations.length > 0
    ? item.locations.map(loc => ({ storageBoxId: loc.storageBoxId, quantity: "" }))
    : [{ storageBoxId: boxes[0]?.id ?? "", quantity: "" }]);
  const [boxId, setBoxId] = useState(item.locations[0]?.storageBoxId ?? boxes[0]?.id ?? "");
  const [from, setFrom] = useState(item.locations.find(x => x.quantityAvailable > 0)?.storageBoxId ?? "");
  const [to, setTo] = useState(boxes.find(x => x.id !== from)?.id ?? "");
  const [count, setCount] = useState("");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);
  const key = useRef<{ fingerprint: string; key: string } | null>(null);
  const existing = (id: string) => item.locations.find(loc => loc.storageBoxId === id)?.quantityAvailable ?? null;
  const boxOptions = (excluded?: string) => boxes.filter(box => box.id !== excluded).map(box =>
    <option key={box.id} value={box.id}>{box.code} — {box.name}</option>);
  const changeMode = (next: Mode) => { setMode(next); setCount(""); setFeedback(null); setReason(""); setConfirmed(false); };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setFeedback(null);
    const raw = mode === "verify"
      ? { mode, reason, confirmedComplete: confirmed, locations: rows.map(row => ({ storageBoxId: row.storageBoxId, quantity: number(row.quantity) })) }
      : mode === "adjust" ? { mode, reason, storageBoxId: boxId, quantity: number(count), expectedQuantity: existing(boxId) }
      : { equipmentId: item.id, fromBoxId: from, toBoxId: to, quantity: number(count), expectedFromQuantity: existing(from), expectedToQuantity: existing(to), reason };
    const fingerprint = JSON.stringify(raw);
    if (!key.current || key.current.fingerprint !== fingerprint) key.current = { fingerprint, key: crypto.randomUUID() };
    const payload = { ...raw, idempotencyKey: key.current.key };
    const parsed = mode === "transfer" ? transferStockSchema.safeParse(payload) : adjustStockSchema.safeParse(payload);
    if (!parsed.success) {
      setFeedback({ error: true, text: parsed.error.issues[0]?.message ?? "Check the count and selected boxes." });
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(mode === "transfer" ? "/api/storage-boxes/transfer" : `/api/equipment/${item.id}/adjust-stock`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "The stock operation failed.");
      showRobotOperationFeedback(mode === "transfer" ? "transfer" : mode === "verify" ? "verify" : "adjust");
      setCount(""); setReason(""); setConfirmed(false);
      key.current = null;
      router.refresh();
    } catch (error) {
      setFeedback({ error: true, text: error instanceof Error ? error.message : "Unable to save. Retry the same operation safely." });
    } finally { setBusy(false); }
  }

  return (
    <Card className="border-accent/30">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2"><ClipboardCheck className="size-5 text-accent" />Stock operations</CardTitle>
          <Link href={`/inventory/history?equipmentId=${encodeURIComponent(item.id)}`} className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"><History className="size-4" /> View history</Link>
        </div>
        <CardDescription>Record physical counts and move verified stock. Each change is recorded with your name and reason.</CardDescription>
      </CardHeader>
      <CardContent>
        {boxes.length === 0 ? <p className="text-sm text-muted">Create an active <Link href="/storage" className="text-accent underline">storage box</Link> first.</p> : (
          <form onSubmit={submit} className="space-y-4">
            {item.stockVerified && <div className="flex flex-wrap gap-2" role="group" aria-label="Stock operation">
              <Button variant={mode === "adjust" ? "default" : "outline"} type="button" disabled={busy} onClick={() => changeMode("adjust")}>Correct / add count</Button>
              <Button variant={mode === "transfer" ? "default" : "outline"} type="button" disabled={busy} onClick={() => changeMode("transfer")}><ArrowLeftRight className="size-4" /> Transfer between boxes</Button>
            </div>}
            <fieldset disabled={busy} className="space-y-4">
              {mode === "verify" ? <>
                <div className="rounded-xl border border-accent/25 bg-accent/5 p-3 text-sm text-muted">Count every box containing this equipment, including a zero count if none is present. Confirm the full count once; later changes use corrections or transfers.</div>
                {rows.map((row, index) => <div key={index} className="grid items-end gap-2 sm:grid-cols-[1fr_140px_auto]">
                  <div className="space-y-1"><Label htmlFor={`verify-box-${index}`}>Box {index + 1}</Label><select id={`verify-box-${index}`} required className={selectClass} value={row.storageBoxId} onChange={e => setRows(v => v.map((r,i) => i === index ? { ...r, storageBoxId: e.target.value } : r))}><option value="">Choose storage box</option>{boxOptions()}</select></div>
                  <div className="space-y-1"><Label htmlFor={`verify-qty-${index}`}>Count ({item.unit})</Label><Input id={`verify-qty-${index}`} required type="number" min="0" max="1000000" step="1" value={row.quantity} onChange={e => setRows(v => v.map((r,i) => i === index ? { ...r, quantity: e.target.value } : r))} /></div>
                  <Button variant="outline" aria-label={`Remove box ${index + 1}`} disabled={rows.length === 1} type="button" onClick={() => setRows(v => v.filter((_,i) => i !== index))}><Trash2 className="size-4" /></Button>
                </div>)}
                <Button variant="outline" type="button" disabled={rows.length >= Math.min(100,boxes.length)} onClick={() => setRows(v => [...v, { storageBoxId: boxes.find(b => !v.some(r => r.storageBoxId === b.id))?.id ?? "", quantity: "" }])}><Plus className="size-4" /> Add another box</Button>
                <label className="flex items-start gap-2 text-sm"><input type="checkbox" required checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-1 size-4 accent-accent" /> I physically counted all available units of this item and included every location.</label>
                <p className="text-sm font-medium">Total counted: {rows.reduce((n,r) => n + (Number.isFinite(number(r.quantity)) ? number(r.quantity) : 0),0)} {item.unit}</p>
              </> : mode === "adjust" ? <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1"><Label htmlFor="adjust-box">Storage box</Label><select id="adjust-box" required className={selectClass} value={boxId} onChange={e => { setBoxId(e.target.value); setCount(""); }}><option value="">Choose storage box</option>{boxOptions()}</select><p className="text-xs text-muted">Current count: {existing(boxId) ?? "Not yet assigned"}</p></div>
                  <div className="space-y-1"><Label htmlFor="adjust-count">New physical count ({item.unit})</Label><Input id="adjust-count" required type="number" min="0" max="1000000" step="1" value={count} onChange={e => setCount(e.target.value)} /><p className="text-xs text-muted">Enter the new absolute count, not the difference.</p></div>
                </div>
                <p className="text-xs text-muted">Use transfers for stock moved between boxes. A count correction changes the verified total.</p>
              </> : <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1"><Label htmlFor="transfer-source">Source box</Label><select id="transfer-source" required className={selectClass} value={from} onChange={e => { setFrom(e.target.value); if (e.target.value === to) setTo(""); }}><option value="">Choose source</option>{item.locations.filter(loc => loc.stockVerified && loc.quantityAvailable > 0 && boxes.some(b => b.id === loc.storageBoxId)).map(loc => <option key={loc.id} value={loc.storageBoxId}>{loc.boxCode} ({loc.quantityAvailable} {item.unit})</option>)}</select></div>
                  <div className="space-y-1"><Label htmlFor="transfer-destination">Destination box</Label><select id="transfer-destination" required className={selectClass} value={to} onChange={e => setTo(e.target.value)}><option value="">Choose destination</option>{boxOptions(from)}</select><p className="text-xs text-muted">Currently {existing(to) ?? "0 recorded"} {item.unit}</p></div>
                  <div className="space-y-1"><Label htmlFor="transfer-qty">Units moved</Label><Input id="transfer-qty" required type="number" min="1" max={existing(from) ?? 0} step="1" value={count} onChange={e => setCount(e.target.value)} /></div>
                </div>
                <p className="text-xs text-muted">Total verified stock remains unchanged. For a new destination location, confirm there are no previously unrecorded units.</p>
              </>}
              <div className="space-y-1"><Label htmlFor="stock-reason">Reason / count notes</Label><textarea id="stock-reason" className="w-full min-h-20 rounded-lg border border-border bg-canvas px-3 py-2 text-sm" required minLength={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} placeholder="Physical count, delivery, discrepancy, or reason for transfer" /></div>
              <Button type="submit" disabled={busy}>{busy ? "Saving…" : mode === "verify" ? "Verify complete stock" : mode === "adjust" ? "Save corrected count" : "Record transfer"}</Button>
            </fieldset>
            {feedback && <p role={feedback.error ? "alert" : "status"} className={`rounded-lg border p-3 text-sm ${feedback.error ? "border-danger/30 text-danger" : "border-success/30 text-success"}`}>{feedback.text}</p>}
          </form>
        )}
      </CardContent>
    </Card>
  );
}
