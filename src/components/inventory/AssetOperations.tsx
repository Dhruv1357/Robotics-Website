"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { showRobotOperationFeedback } from "@/components/layout/RobotOperationFeedback";
import Link from "next/link";
import { ClipboardCheck, History, ScanLine } from "lucide-react";
import type { EquipmentDetailDto } from "@/services/equipment.service";
import type { StorageBoxDto } from "@/services/storage-box.service";
import { createAssetSchema, updateAssetSchema, verifyAssetStockSchema } from "@/schemas/asset";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

type Mode = "register" | "edit" | "verify";
const selectClass = "min-h-11 w-full rounded-lg border border-border bg-canvas px-3 text-sm";

export function AssetOperations({ item, boxes }: { item: EquipmentDetailDto; boxes: StorageBoxDto[] }) {
  const router = useRouter();
  const editable = item.assets.filter(a => a.status !== "RETIRED" && a.status !== "ISSUED");
  const [mode, setMode] = useState<Mode>("register");
  const [assetId, setAssetId] = useState("");
  const [tag, setTag] = useState("");
  const [serial, setSerial] = useState("");
  const [box, setBox] = useState(boxes[0]?.id ?? "");
  const [condition, setCondition] = useState("GOOD");
  const [status, setStatus] = useState(item.stockVerified ? "AVAILABLE" : "UNVERIFIED");
  const [notes, setNotes] = useState("");
  const [reason, setReason] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);
  const key = useRef<{ fingerprint: string; key: string } | null>(null);
  const editing = editable.find(a => a.id === assetId);
  function switchMode(next: Mode) {
    setMode(next); setAssetId(""); setTag(""); setSerial(""); setBox(boxes[0]?.id ?? ""); setCondition("GOOD");
    setStatus(item.stockVerified ? "AVAILABLE" : "UNVERIFIED"); setNotes(""); setReason(""); setConfirmed(false); setFeedback(null);
  }
  function selectAsset(id: string) {
    const asset = editable.find(a => a.id === id);
    setAssetId(id); setTag(asset?.assetTag ?? ""); setSerial(asset?.serialNumber ?? "");
    setBox(asset?.storageBoxId ?? ""); setCondition(asset?.condition ?? "GOOD"); setStatus(asset?.status ?? "UNVERIFIED");
    setNotes(asset?.notes ?? ""); setReason(""); setConfirmed(false);
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const raw = mode === "verify"
      ? { reason, confirmedComplete: confirmed, expectedAssets: item.assets.map(a => ({ id: a.id, updatedAt: a.updatedAt })) }
      : { assetTag: tag, serialNumber: serial.trim() || null, storageBoxId: box || null, condition, notes: notes.trim() || null, reason,
        ...(mode === "register" ? { equipmentId: item.id, physicallyPresent: confirmed } :
          { status, expectedUpdatedAt: editing?.updatedAt, ...(status === "RETIRED" ? { confirmRetirement: confirmed } : {}) }) };
    const fingerprint = JSON.stringify(raw);
    if (!key.current || key.current.fingerprint !== fingerprint) key.current = { fingerprint, key: crypto.randomUUID() };
    const payload = { ...raw, idempotencyKey: key.current.key };
    const parsed = mode === "verify" ? verifyAssetStockSchema.safeParse(payload) : mode === "register" ? createAssetSchema.safeParse(payload) : updateAssetSchema.safeParse(payload);
    if (!parsed.success) { setFeedback({ error: true, text: parsed.error.issues[0]?.message ?? "Check the form." }); return; }
    setBusy(true); setFeedback(null);
    try {
      const url = mode === "verify" ? `/api/equipment/${item.id}/verify-assets` : mode === "register" ? "/api/assets" : `/api/assets/${assetId}`;
      const res = await fetch(url, { method: mode === "edit" ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "Unable to save asset.");
      showRobotOperationFeedback(mode === "verify" ? "verify" : "asset"); key.current = null;
      router.refresh();
    } catch (error) { setFeedback({ error: true, text: error instanceof Error ? error.message : "Unable to save. Retry safely." }); }
    finally { setBusy(false); }
  }

  return <Card className="border-accent/30">
    <CardHeader>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle className="flex items-center gap-2"><ScanLine className="size-5 text-accent" />Individual asset operations</CardTitle>
        <Link href={`/inventory/history?equipmentId=${encodeURIComponent(item.id)}`} className="inline-flex items-center gap-1.5 text-xs text-accent hover:underline"><History className="size-4" /> View history</Link>
      </div>
      <CardDescription>Register each physical unit by unique tag, locate it and record changes to its condition and status.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Asset operation">
        <Button type="button" variant={mode === "register" ? "default" : "outline"} disabled={busy} onClick={() => switchMode("register")}>Register asset</Button>
        <Button type="button" variant={mode === "edit" ? "default" : "outline"} disabled={busy || editable.length === 0} onClick={() => switchMode("edit")}>Edit / relocate asset</Button>
        {!item.stockVerified && <Button type="button" variant={mode === "verify" ? "default" : "outline"} disabled={busy} onClick={() => switchMode("verify")}><ClipboardCheck className="size-4" /> Verify complete assets</Button>}
      </div>
      <form onSubmit={submit} className="space-y-4">
        <fieldset disabled={busy} className="space-y-3">
        {mode === "verify" ? <>
          <div className="rounded-xl border border-accent/25 bg-accent/5 p-3 text-sm">Verify all {item.assets.length} registered asset(s) after checking their unique tags, condition and physical location. Damaged assets are not available for issue. Register missing assets before confirming.</div>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" required checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-1 size-4 accent-accent" /> I have checked every physical asset for this equipment, including a complete count of zero if none exist.</label>
        </> : <>
          {mode === "edit" && <div className="space-y-1"><Label htmlFor="asset-select">Select asset</Label><select id="asset-select" required className={selectClass} value={assetId} onChange={e => selectAsset(e.target.value)}><option value="">Choose asset</option>{editable.map(a => <option key={a.id} value={a.id}>{a.assetTag} — {a.status}</option>)}</select></div>}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1"><Label htmlFor="asset-tag">Unique asset tag</Label><Input id="asset-tag" required minLength={2} maxLength={80} value={tag} onChange={e => setTag(e.target.value)} placeholder="LAB-OSC-001" /></div>
            <div className="space-y-1"><Label htmlFor="asset-serial">Serial number (optional)</Label><Input id="asset-serial" maxLength={100} value={serial} onChange={e => setSerial(e.target.value)} /></div>
            <div className="space-y-1"><Label htmlFor="asset-condition">Condition</Label><select id="asset-condition" className={selectClass} value={condition} onChange={e => { setCondition(e.target.value); if (mode === "edit" && item.stockVerified && e.target.value === "DAMAGED" && status === "AVAILABLE") setStatus("DAMAGED"); }}>{["EXCELLENT","GOOD","FAIR","DAMAGED"].map(x => <option key={x}>{x}</option>)}</select></div>
            {mode === "edit" && <div className="space-y-1"><Label htmlFor="asset-status">Status</Label><select id="asset-status" className={selectClass} value={status} onChange={e => { setStatus(e.target.value); if (["LOST","RETIRED"].includes(e.target.value)) setBox(""); if (e.target.value === "DAMAGED") setCondition("DAMAGED"); }}>{(item.stockVerified ? ["AVAILABLE","DAMAGED","UNDER_REPAIR","LOST","RETIRED"] : ["UNVERIFIED"]).map(x => <option key={x} value={x}>{x.replaceAll("_"," ")}</option>)}</select></div>}
            <div className="space-y-1"><Label htmlFor="asset-box">Physical storage box</Label><select id="asset-box" required={mode === "register" || !["LOST","RETIRED"].includes(status)} disabled={mode === "edit" && ["LOST","RETIRED"].includes(status)} className={selectClass} value={box} onChange={e => setBox(e.target.value)}><option value="">No box / choose box</option>{boxes.map(b => <option key={b.id} value={b.id}>{b.code} — {b.name}</option>)}</select></div>
          </div>
          <div className="space-y-1"><Label htmlFor="asset-notes">Condition / placement notes (optional)</Label><Input id="asset-notes" maxLength={500} value={notes} onChange={e => setNotes(e.target.value)} /></div>
          {mode === "register" && <label className="flex items-start gap-2 text-sm"><input type="checkbox" required checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-1 size-4 accent-accent" /> This tagged asset is physically present in the specified box.</label>}
          {mode === "edit" && status === "RETIRED" && <label className="flex items-start gap-2 text-sm text-danger"><input type="checkbox" required checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-1 size-4" /> Confirm permanent retirement from active stock. The historical record will remain.</label>}
        </>}
        <div className="space-y-1"><Label htmlFor="asset-reason">Reason</Label><textarea id="asset-reason" required minLength={3} maxLength={500} className="min-h-20 w-full rounded-lg border border-border bg-canvas p-3 text-sm" value={reason} onChange={e => setReason(e.target.value)} /></div>
        <Button type="submit" disabled={busy || mode === "edit" && !editing}>{busy ? "Saving…" : mode === "verify" ? "Verify all registered assets" : mode === "register" ? "Register physical asset" : "Save asset change"}</Button>
        </fieldset>
        {feedback && <p role={feedback.error ? "alert" : "status"} className={`rounded-lg border p-3 text-sm ${feedback.error ? "border-danger/30 text-danger" : "border-success/30 text-success"}`}>{feedback.text}</p>}
      </form>
    </CardContent>
  </Card>;
}
