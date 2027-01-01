"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Box,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  Search,
  X,
} from "lucide-react";
import type { StorageBoxDto } from "@/services/storage-box.service";
import { EmptyState } from "@/components/layout/EmptyState";
import { storageArtVariant } from "@/lib/equipment-art";
import { RoboticsArtwork } from "@/components/layout/RoboticsArtwork";
import { CatalogViewSwitch, type CatalogView } from "@/components/layout/CatalogViewSwitch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface StorageBoxesClientProps {
  initialBoxes: StorageBoxDto[];
  canManage: boolean;
}

export function StorageBoxesClient({
  initialBoxes,
  canManage,
}: StorageBoxesClientProps) {
  const router = useRouter();
  const [boxes, setBoxes] = React.useState<StorageBoxDto[]>(initialBoxes);
  const [view, setView] = React.useState<CatalogView>("cards");
  const [query, setQuery] = React.useState("");
  const [showInactive, setShowInactive] = React.useState(canManage);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [code, setCode] = React.useState("");
  const [name, setName] = React.useState("");
  const [physicalLocation, setPhysicalLocation] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [confirmToggle, setConfirmToggle] =
    React.useState<StorageBoxDto | null>(null);
  const [toggling, setToggling] = React.useState(false);

  React.useEffect(() => {
    setBoxes(initialBoxes);
  }, [initialBoxes]);

  const resetForm = () => {
    setEditingId(null);
    setCode("");
    setName("");
    setPhysicalLocation("");
    setDescription("");
    setNotes("");
    setFormOpen(false);
  };

  const openCreateForm = () => {
    resetForm();
    setFormOpen(true);
    setError(null);
    setNotice(null);
  };

  const startEdit = (box: StorageBoxDto) => {
    setEditingId(box.id);
    setCode(box.code);
    setName(box.name);
    setPhysicalLocation(box.physicalLocation);
    setDescription(box.description ?? "");
    setNotes(box.notes ?? "");
    setFormOpen(true);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      const url = editingId
        ? `/api/storage-boxes/${editingId}`
        : "/api/storage-boxes";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          name,
          physicalLocation,
          description: description.trim() || null,
          notes: notes.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || "Failed to save storage box.");
      }

      const saved: StorageBoxDto = data.storageBox;
      if (editingId) {
        setBoxes((prev) =>
          prev.map((row) => (row.id === saved.id ? saved : row))
        );
        setNotice(`Updated storage box "${saved.code}".`);
      } else {
        setBoxes((prev) =>
          [...prev, saved].sort((a, b) => a.code.localeCompare(b.code))
        );
        setNotice(
          `Created storage box "${saved.code}" with unverified quantities pending Phase 3.`
        );
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save storage box."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmToggle = async () => {
    if (!confirmToggle) return;
    setToggling(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/storage-boxes/${confirmToggle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !confirmToggle.isActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error?.message || "Failed to update storage box."
        );
      }
      const updated: StorageBoxDto = data.storageBox;
      setBoxes((prev) =>
        prev.map((row) => (row.id === updated.id ? updated : row))
      );
      setNotice(
        `${updated.isActive ? "Reactivated" : "Deactivated"} storage box "${updated.code}".`
      );
      setConfirmToggle(null);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update storage box."
      );
      setConfirmToggle(null);
    } finally {
      setToggling(false);
    }
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return boxes.filter((box) => {
      if (!showInactive && !box.isActive) return false;
      if (!q) return true;
      return (
        box.code.toLowerCase().includes(q) ||
        box.name.toLowerCase().includes(q) ||
        box.physicalLocation.toLowerCase().includes(q) ||
        (box.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [boxes, query, showInactive]);

  const renderActions = (box: StorageBoxDto) => (
    <div className="inline-flex flex-wrap items-center gap-2">
      <Link href={`/storage/${box.id}`} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-elevated">
        <ExternalLink className="size-3.5" aria-hidden="true" /> View
      </Link>
      {canManage && <>
        <Button type="button" size="sm" variant="outline" onClick={() => startEdit(box)}><Pencil className="size-3.5" aria-hidden="true" /> Edit</Button>
        <Button type="button" size="sm" variant={box.isActive ? "destructive" : "secondary"} onClick={() => setConfirmToggle(box)}>{box.isActive ? "Deactivate" : "Reactivate"}</Button>
      </>}
    </div>
  );

  return (
    <div className="space-y-5">
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-foreground"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-danger"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      ) : null}

      {notice ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-lg border border-success/40 bg-success/10 p-3 text-sm text-foreground"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-success"
            aria-hidden="true"
          />
          <span>{notice}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by box code, name, or location..."
            aria-label="Search storage boxes"
            className="pl-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {canManage ? (
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted">
              <input
                type="checkbox"
                checked={showInactive}
                onChange={(e) => setShowInactive(e.target.checked)}
                className="h-4 w-4 accent-accent"
              />
              <span>Show inactive</span>
            </label>
          ) : null}

          {canManage ? (
            <Button type="button" onClick={openCreateForm}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Storage Box</span>
            </Button>
          ) : null}
        </div>
      </div>

      {canManage && formOpen ? (
        <Card className="border-accent/40">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="text-base">
                {editingId ? "Edit Storage Box" : "New Storage Box"}
              </CardTitle>
              <CardDescription>
                Register physical boxes and shelf locations. Contents stay
                marked as{" "}
                <span className="font-medium text-foreground">
                  Quantities Unverified
                </span>{" "}
                until physically verified in Phase 3.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={resetForm}
              aria-label="Close storage box form"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="box-code">Box Code / Identifier</Label>
                  <Input
                    id="box-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="e.g. BOX-A1"
                    className="font-mono uppercase"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="box-name">Box Name</Label>
                  <Input
                    id="box-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Sensors & Modules Bin"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="box-location">Physical Location</Label>
                  <Input
                    id="box-location"
                    value={physicalLocation}
                    onChange={(e) => setPhysicalLocation(e.target.value)}
                    placeholder="e.g. Rack 1, Shelf B"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="box-desc">Description (optional)</Label>
                  <Textarea
                    id="box-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Intended contents or labeling details..."
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="box-notes">Notes (optional)</Label>
                  <Textarea
                    id="box-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Handling notes or access restrictions..."
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Storage Box"}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="text-xs uppercase tracking-widest text-accent font-semibold">Storage systems</p><p className="mt-1 text-sm text-muted">{filtered.length} of {boxes.length} recorded boxes · Illustrative modules</p></div>
        <CatalogViewSwitch label="Storage box display" value={view} onChange={setView} />
      </div>
      {filtered.length === 0 ? (
        <EmptyState
          icon={Box}
          title="No storage boxes configured"
          description={
            boxes.length === 0
              ? "Add real lab storage boxes and physical shelf locations. No fabricated box numbers are preloaded."
              : "No storage boxes match your current search or filter."
          }
        />
      ) : view === "cards" ? (
        <div className="robotics-catalog-grid" role="region" aria-label="Storage module cards">
          {filtered.map(box => (
            <article key={box.id} className="robotics-catalog-card">
              <Link href={`/storage/${box.id}`} aria-label={`${box.code} — ${box.name}`} className="robotics-catalog-card__link">
                <RoboticsArtwork kind="storage" variant={storageArtVariant(box.name, box.code)} recordMark={box.code} indicator={!box.isActive ? "inactive" : box.quantityVerificationStatus === "VERIFIED" ? "verified" : "unknown"} />
                <div className="px-4 pt-4">
                  <p className="font-mono text-xs font-semibold text-accent">{box.code}</p>
                  <h2 className="mt-1 break-words font-semibold leading-snug">{box.name}</h2>
                  <p className="mt-1 flex items-start gap-1.5 text-xs text-muted"><MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true"/>{box.physicalLocation}</p>
                </div>
              </Link>
              <div className="px-4 pb-4 pt-3">
                <div className="flex flex-wrap items-center gap-1.5"><Badge variant={box.quantityVerificationStatus === "VERIFIED" ? "success" : "warning"}>{box.quantityVerificationStatus === "VERIFIED" ? "Quantities verified" : "Needs verification"}</Badge>{!box.isActive && <Badge variant="neutral">Inactive</Badge>}</div>
                <div className="robotics-storage-card__entries"><div><span>{box.locationCount}</span><p>Bulk records</p></div><div><span>{box.assetCount}</span><p>Tagged assets</p></div></div>
                <div className="mt-3 border-t border-border pt-3">{renderActions(box)}</div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="storage-boxes-caption"
          className="table-wrapper"
        >
          <table className="w-full border-collapse text-left text-sm">
            <caption id="storage-boxes-caption" className="sr-only">
              Laboratory storage boxes
            </caption>
            <thead className="border-b border-border bg-elevated text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Box
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Physical Location
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Verification
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Linked Entries
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((box) => (
                <tr key={box.id} className="hover:bg-elevated/40">
                  <td className="px-4 py-3">
                    <Link
                      href={`/storage/${box.id}`}
                      className="font-mono text-xs font-semibold text-accent hover:underline"
                    >
                      {box.code}
                    </Link>
                    <p className="font-medium text-foreground">{box.name}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{box.physicalLocation}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        box.quantityVerificationStatus === "VERIFIED"
                          ? "success"
                          : "warning"
                      }
                    >
                      {box.quantityVerificationStatus === "VERIFIED"
                        ? "Verified"
                        : "Unverified"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">
                    {box.locationCount} bulk · {box.assetCount} asset(s)
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={box.isActive ? "success" : "neutral"}>
                      {box.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {renderActions(box)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={confirmToggle !== null}
        title={
          confirmToggle?.isActive
            ? "Deactivate storage box?"
            : "Reactivate storage box?"
        }
        description={
          confirmToggle?.isActive
            ? `Deactivating "${confirmToggle.code}" hides it from active member views while keeping linked location and asset history intact.`
            : `Restore "${confirmToggle?.code}" as an active storage box?`
        }
        confirmLabel={confirmToggle?.isActive ? "Deactivate" : "Reactivate"}
        destructive={Boolean(confirmToggle?.isActive)}
        pending={toggling}
        onConfirm={handleConfirmToggle}
        onCancel={() => setConfirmToggle(null)}
      />
    </div>
  );
}
