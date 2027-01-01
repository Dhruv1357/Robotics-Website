"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { showRobotOperationFeedback } from "@/components/layout/RobotOperationFeedback";
import { ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import type { StorageBoxDetailDto } from "@/services/storage-box.service";

export function VerifyBoxForm({ box }: { box: StorageBoxDetailDto }) {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function verify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (busy) return;
    setBusy(true); setError("");
    try {
      const res = await fetch(`/api/storage-boxes/${box.id}/verify`, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedUpdatedAt: box.updatedAt, confirmedComplete: confirmed, reason }) });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error?.message ?? "Box verification failed.");
      showRobotOperationFeedback("verify");
      router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : "Verification failed."); }
    finally { setBusy(false); }
  }
  return <Card className="border-accent/30">
    <CardHeader><CardTitle className="flex items-center gap-2"><ClipboardCheck className="size-5 text-accent" />Verify whole-box quantities</CardTitle></CardHeader>
    <CardContent>
      <form onSubmit={verify} className="space-y-3">
        <p className="text-sm text-muted">Inspect every quantity-tracked item in this box against the contents below. Future stock changes invalidate this whole-box certification.</p>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" required disabled={busy} checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-1 size-4 accent-accent" /> All quantity counts match the physical contents, and no bulk equipment is unrecorded.</label>
        <div className="space-y-1"><Label htmlFor="box-verify-reason">Verification notes</Label><textarea id="box-verify-reason" className="w-full min-h-20 rounded-lg border border-border bg-canvas p-3 text-sm" required minLength={3} maxLength={500} value={reason} onChange={e => setReason(e.target.value)} disabled={busy} /></div>
        <Button type="submit" disabled={busy}>{busy ? "Verifying…" : "Certify box quantities"}</Button>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      </form>
    </CardContent>
  </Card>;
}
