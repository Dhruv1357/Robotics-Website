"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Cpu,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  X,
} from "lucide-react";
import type { CategoryDto } from "@/services/category.service";
import type { EquipmentDto } from "@/services/equipment.service";
import { EmptyState } from "@/components/layout/EmptyState";
import { RoboticsArtwork } from "@/components/layout/RoboticsArtwork";
import { CatalogViewSwitch, type CatalogView } from "@/components/layout/CatalogViewSwitch";
import { equipmentArtKind, equipmentArtVariant } from "@/lib/equipment-art";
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
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface EquipmentCatalogClientProps {
  initialEquipment: EquipmentDto[];
  categories: CategoryDto[];
  canManage: boolean;
}

export function EquipmentCatalogClient({
  initialEquipment,
  categories,
  canManage,
}: EquipmentCatalogClientProps) {
  const router = useRouter();
  const [items, setItems] = React.useState<EquipmentDto[]>(initialEquipment);
  const [view, setView] = React.useState<CatalogView>("cards");
  const [query, setQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState("all");
  const [trackingFilter, setTrackingFilter] = React.useState("all");
  const [verificationFilter, setVerificationFilter] = React.useState("all");
  const [showInactive, setShowInactive] = React.useState(canManage);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? "");
  const [trackingType, setTrackingType] = React.useState<
    "QUANTITY" | "INDIVIDUAL"
  >("QUANTITY");
  const [unit, setUnit] = React.useState("pcs");
  const [minStockThreshold, setMinStockThreshold] = React.useState("0");
  const [imageRef, setImageRef] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [confirmToggle, setConfirmToggle] = React.useState<EquipmentDto | null>(
    null
  );
  const [toggling, setToggling] = React.useState(false);

  React.useEffect(() => {
    setItems(initialEquipment);
  }, [initialEquipment]);

  const activeCategories = React.useMemo(
    () => categories.filter((c) => c.isActive),
    [categories]
  );

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setCategoryId(activeCategories[0]?.id ?? "");
    setTrackingType("QUANTITY");
    setUnit("pcs");
    setMinStockThreshold("0");
    setImageRef("");
    setFormOpen(false);
  };

  const openCreateForm = () => {
    resetForm();
    setCategoryId(activeCategories[0]?.id ?? "");
    setFormOpen(true);
    setError(null);
    setNotice(null);
  };

  const startEdit = (item: EquipmentDto) => {
    setEditingId(item.id);
    setName(item.name);
    setDescription(item.description ?? "");
    setCategoryId(item.categoryId);
    setTrackingType(item.trackingType);
    setUnit(item.unit);
    setMinStockThreshold(String(item.minStockThreshold));
    setImageRef(item.imageRef ?? "");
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
      const url = editingId ? `/api/equipment/${editingId}` : "/api/equipment";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          description: description.trim() || null,
          categoryId,
          trackingType,
          unit,
          minStockThreshold: Number(minStockThreshold || 0),
          imageRef: imageRef.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error?.message || "Failed to save equipment item."
        );
      }

      const saved: EquipmentDto = data.equipment;
      if (editingId) {
        setItems((prev) =>
          prev.map((row) => (row.id === saved.id ? saved : row))
        );
        setNotice(`Updated "${saved.name}".`);
      } else {
        setItems((prev) =>
          [...prev, saved].sort((a, b) => a.name.localeCompare(b.name))
        );
        setNotice(
          `Created "${saved.name}" with unverified stock status pending physical verification.`
        );
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save equipment item."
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
      const res = await fetch(`/api/equipment/${confirmToggle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !confirmToggle.isActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error?.message || "Failed to update equipment status."
        );
      }
      const updated: EquipmentDto = data.equipment;
      setItems((prev) =>
        prev.map((row) => (row.id === updated.id ? updated : row))
      );
      setNotice(
        `${updated.isActive ? "Reactivated" : "Deactivated"} "${updated.name}".`
      );
      setConfirmToggle(null);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update equipment."
      );
      setConfirmToggle(null);
    } finally {
      setToggling(false);
    }
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (!showInactive && !item.isActive) return false;
      if (categoryFilter !== "all" && item.categoryId !== categoryFilter) {
        return false;
      }
      if (trackingFilter !== "all" && item.trackingType !== trackingFilter) {
        return false;
      }
      if (verificationFilter === "verified" && !item.stockVerified) {
        return false;
      }
      if (verificationFilter === "unverified" && item.stockVerified) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.description?.toLowerCase().includes(q) ?? false) ||
        item.categoryName.toLowerCase().includes(q)
      );
    });
  }, [
    items,
    query,
    categoryFilter,
    trackingFilter,
    verificationFilter,
    showInactive,
  ]);

  const renderActions = (item: EquipmentDto) => (
    <div className="inline-flex flex-wrap items-center gap-2">
      <Link href={`/inventory/${item.id}`} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-elevated">
        <ExternalLink className="size-3.5" aria-hidden="true" /> View
      </Link>
      {canManage && <>
        <Button type="button" size="sm" variant="outline" onClick={() => startEdit(item)}><Pencil className="size-3.5" aria-hidden="true" /> Edit</Button>
        <Button type="button" size="sm" variant={item.isActive ? "destructive" : "secondary"} onClick={() => setConfirmToggle(item)}>{item.isActive ? "Deactivate" : "Reactivate"}</Button>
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

      <div className="catalog-toolbar">
        <div className="catalog-toolbar__filters">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search equipment..."
              aria-label="Search equipment"
              className="catalog-toolbar__search"
            />
          </div>

          <div className="catalog-toolbar__select">
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
                {cat.isActive ? "" : " (inactive)"}
              </option>
            ))}
          </Select>
          <ChevronDown className="catalog-toolbar__chevron" aria-hidden="true" />
          </div>

          <div className="catalog-toolbar__select">
          <Select
            value={trackingFilter}
            onChange={(e) => setTrackingFilter(e.target.value)}
            aria-label="Filter by tracking mode"
          >
            <option value="all">All tracking modes</option>
            <option value="QUANTITY">Quantity-based</option>
            <option value="INDIVIDUAL">Individual asset</option>
          </Select>
          <ChevronDown className="catalog-toolbar__chevron" aria-hidden="true" />
          </div>

          <div className="catalog-toolbar__select">
          <Select
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
            aria-label="Filter by stock verification"
          >
            <option value="all">All stock states</option>
            <option value="verified">Verified stock</option>
            <option value="unverified">Unverified / unknown</option>
          </Select>
          <ChevronDown className="catalog-toolbar__chevron" aria-hidden="true" />
          </div>
        </div>

        <div className="catalog-toolbar__actions">
          {canManage ? (
            <label className="catalog-toolbar__check">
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
            <Button
              type="button"
              className="catalog-toolbar__add"
              onClick={openCreateForm}
              disabled={activeCategories.length === 0}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Equipment</span>
            </Button>
          ) : null}
        </div>
      </div>

      {canManage && activeCategories.length === 0 ? (
        <div className="rounded-lg border border-warning/40 bg-warning/10 p-3 text-sm text-muted">
          No active categories exist yet. An administrator must create at least
          one category in{" "}
          <Link
            href="/admin/categories"
            className="font-medium text-foreground underline"
          >
            Categories
          </Link>{" "}
          before adding equipment items.
        </div>
      ) : null}

      {canManage && formOpen ? (
        <Card className="border-accent/40">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle className="text-base">
                {editingId ? "Edit Equipment Item" : "New Equipment Item"}
              </CardTitle>
              <CardDescription>
                New items always start with{" "}
                <span className="font-medium text-foreground">
                  Unverified / Unknown Stock
                </span>{" "}
                until counts or individual assets are physically verified in
                Phase 3.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={resetForm}
              aria-label="Close equipment form"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                  <Label htmlFor="eq-name">Equipment Name</Label>
                  <Input
                    id="eq-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Arduino Uno R4"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="eq-category">Category</Label>
                  <Select
                    id="eq-category"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                  >
                    <option value="">Select category</option>
                    {activeCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="eq-tracking">Tracking Mode</Label>
                  <Select
                    id="eq-tracking"
                    value={trackingType}
                    onChange={(e) =>
                      setTrackingType(
                        e.target.value as "QUANTITY" | "INDIVIDUAL"
                      )
                    }
                  >
                    <option value="QUANTITY">
                      Quantity-based (bulk parts)
                    </option>
                    <option value="INDIVIDUAL">
                      Individual asset (serialized)
                    </option>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="eq-unit">Unit</Label>
                  <Input
                    id="eq-unit"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="pcs, kits, meters"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="eq-threshold">Low-Stock Threshold</Label>
                  <Input
                    id="eq-threshold"
                    type="number"
                    min={0}
                    step={1}
                    value={minStockThreshold}
                    onChange={(e) => setMinStockThreshold(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="eq-image">Image Reference (optional)</Label>
                  <Input
                    id="eq-image"
                    value={imageRef}
                    onChange={(e) => setImageRef(e.target.value)}
                    placeholder="URL or storage key"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="eq-desc">Description (optional)</Label>
                <Textarea
                  id="eq-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Specifications, compatibility notes, or safety instructions..."
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={submitting}>
                  {submitting
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Create Equipment Item"}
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
        <div><p className="text-xs uppercase tracking-widest text-accent font-semibold">Equipment index</p><p className="mt-1 text-sm text-muted">{filtered.length} of {items.length} catalog records · Illustrative schematics</p></div>
        <CatalogViewSwitch label="Equipment catalog display" value={view} onChange={setView} />
      </div>
      {filtered.length === 0 ? (
        <EmptyState
          icon={Cpu}
          title="No equipment items found"
          description={
            items.length === 0
              ? "The equipment catalog starts empty. Coordinators and Administrators can add items once categories are created."
              : "No catalog items match your active search or filters."
          }
        />
      ) : view === "cards" ? (
        <div className="robotics-catalog-grid" role="region" aria-label="Equipment image cards">
          {filtered.map(item => (
            <article key={item.id} className="robotics-catalog-card">
              <Link href={`/inventory/${item.id}`} aria-label={item.name} className="robotics-catalog-card__link">
                <RoboticsArtwork kind={equipmentArtKind(item.name, item.categoryName)} variant={equipmentArtVariant(item.name)} recordMark={item.id} indicator={!item.isActive ? "inactive" : !item.stockVerified ? "unknown" : item.availableQty <= item.minStockThreshold ? "attention" : "verified"} />
                <div className="min-w-0 px-4 pt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-accent truncate">{item.categoryName}</p>
                  <h2 className="mt-1 break-words font-semibold leading-snug group-hover:text-accent">{item.name}</h2>
                  <p className="mt-1 min-h-9 line-clamp-2 text-xs leading-relaxed text-muted">{item.description || "No description recorded."}</p>
                </div>
              </Link>
              <div className="px-4 pb-4 pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="neutral">{item.trackingType === "QUANTITY" ? "Quantity tracked" : "Serial tracked"}</Badge>
                  {!item.isActive && <Badge variant="neutral">Inactive</Badge>}
                </div>
                <div className="robotics-catalog-card__stock">
                  {!item.stockVerified ? <><span className="text-sm font-semibold text-warning">Unknown stock</span><span className="text-xs text-muted">Awaiting physical count</span></> :
                    <><span className="text-2xl font-mono font-semibold tracking-tight">{item.availableQty} <span className="text-xs text-muted">{item.unit}</span></span><Badge variant={item.availableQty <= item.minStockThreshold ? "danger" : "success"}>{item.availableQty <= item.minStockThreshold ? "Low stock" : "Available"}</Badge></>}
                </div>
                <div className="mt-3 border-t border-border pt-3">{renderActions(item)}</div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-labelledby="equipment-table-caption"
          className="table-wrapper"
        >
          <table className="w-full border-collapse text-left text-sm">
            <caption id="equipment-table-caption" className="sr-only">
              Robotics lab equipment catalog
            </caption>
            <thead className="border-b border-border bg-elevated text-xs uppercase tracking-wider text-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Equipment
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Category
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Tracking
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Stock Status
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Record
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((item) => (
                <tr key={item.id} className="hover:bg-elevated/40">
                  <td className="px-4 py-3">
                    <Link
                      href={`/inventory/${item.id}`}
                      className="font-medium text-foreground hover:text-accent hover:underline"
                    >
                      {item.name}
                    </Link>
                    {item.description ? (
                      <p className="line-clamp-1 max-w-xs text-xs text-muted">
                        {item.description}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {item.categoryName}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="neutral">
                      {item.trackingType === "QUANTITY"
                        ? "Quantity"
                        : "Individual"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {!item.stockVerified ? (
                      <Badge variant="warning">Unverified / Unknown</Badge>
                    ) : item.availableQty <= item.minStockThreshold ? (
                      <Badge variant="danger">
                        {item.availableQty} {item.unit} (Low)
                      </Badge>
                    ) : (
                      <Badge variant="success">
                        {item.availableQty} {item.unit} available
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={item.isActive ? "success" : "neutral"}>
                      {item.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {renderActions(item)}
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
            ? "Deactivate equipment item?"
            : "Reactivate equipment item?"
        }
        description={
          confirmToggle?.isActive
            ? `Deactivating "${confirmToggle.name}" hides it from active member catalog views while preserving all database records.`
            : `Restore "${confirmToggle?.name}" to active catalog views?`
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
