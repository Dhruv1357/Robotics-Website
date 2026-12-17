"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Tags,
  X,
} from "lucide-react";
import type { CategoryDto } from "@/services/category.service";
import { EmptyState } from "@/components/layout/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function CategoryManager({
  initialCategories,
}: {
  initialCategories: CategoryDto[];
}) {
  const router = useRouter();
  const [categories, setCategories] =
    React.useState<CategoryDto[]>(initialCategories);
  const [query, setQuery] = React.useState("");
  const [showInactive, setShowInactive] = React.useState(true);

  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  const [error, setError] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState<string | null>(null);
  const [confirmToggle, setConfirmToggle] = React.useState<CategoryDto | null>(
    null
  );
  const [toggling, setToggling] = React.useState(false);

  React.useEffect(() => {
    setCategories(initialCategories);
  }, [initialCategories]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
  };

  const startEdit = (cat: CategoryDto) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description ?? "");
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
        ? `/api/categories/${editingId}`
        : "/api/categories";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          ...(slug.trim() ? { slug } : {}),
          description: description.trim() || null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || "Failed to save category.");
      }

      const saved: CategoryDto = data.category;
      if (editingId) {
        setCategories((prev) =>
          prev.map((item) => (item.id === saved.id ? saved : item))
        );
        setNotice(`Updated category "${saved.name}".`);
      } else {
        setCategories((prev) =>
          [...prev, saved].sort((a, b) => a.name.localeCompare(b.name))
        );
        setNotice(`Created category "${saved.name}".`);
      }
      resetForm();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save category.");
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
      const nextActive = !confirmToggle.isActive;
      const res = await fetch(`/api/categories/${confirmToggle.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error?.message || "Failed to update category.");
      }
      const updated: CategoryDto = data.category;
      setCategories((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setNotice(
        `${updated.isActive ? "Reactivated" : "Deactivated"} category "${updated.name}".`
      );
      setConfirmToggle(null);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update category."
      );
      setConfirmToggle(null);
    } finally {
      setToggling(false);
    }
  };

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((cat) => {
      if (!showInactive && !cat.isActive) return false;
      if (!q) return true;
      return (
        cat.name.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q) ||
        (cat.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [categories, query, showInactive]);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="h-fit">
        <CardHeader>
          <CardTitle className="text-base">
            {editingId ? "Edit Category" : "Create Category"}
          </CardTitle>
          <CardDescription>
            Organize equipment types by engineering domain (e.g., Microcontrollers,
            Sensors, Actuators).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Category Name</Label>
              <Input
                id="cat-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Microcontrollers"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-slug">Slug (optional)</Label>
              <Input
                id="cat-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated if empty"
                className="font-mono text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Description (optional)</Label>
              <Textarea
                id="cat-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief note on items grouped here..."
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={submitting} className="flex-1">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? "Saving..."
                    : editingId
                      ? "Save Changes"
                      : "Add Category"}
                </span>
              </Button>
              {editingId ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  aria-label="Cancel editing"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4 lg:col-span-2">
        {error ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-foreground"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}

        {notice ? (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-lg border border-success/40 bg-success/10 p-3 text-sm text-foreground"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search categories..."
              aria-label="Search categories"
              className="pl-10"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            <span>Show inactive</span>
          </label>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={Tags}
            title="No categories yet"
            description="Create your first equipment category on the left before adding equipment items to the catalog."
          />
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="categories-table-caption"
            className="table-wrapper"
          >
            <table className="w-full border-collapse text-left text-sm">
              <caption id="categories-table-caption" className="sr-only">
                Equipment categories
              </caption>
              <thead className="border-b border-border bg-elevated text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Equipment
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
                {filtered.map((cat) => (
                  <tr key={cat.id} className="hover:bg-elevated/40">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{cat.name}</p>
                      <p className="font-mono text-xs text-muted">{cat.slug}</p>
                      {cat.description ? (
                        <p className="mt-0.5 text-xs text-muted">
                          {cat.description}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-foreground">
                      {cat.equipmentCount}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={cat.isActive ? "success" : "neutral"}>
                        {cat.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => startEdit(cat)}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant={cat.isActive ? "destructive" : "secondary"}
                          onClick={() => setConfirmToggle(cat)}
                        >
                          {cat.isActive ? "Deactivate" : "Reactivate"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmToggle !== null}
        title={
          confirmToggle?.isActive
            ? "Deactivate category?"
            : "Reactivate category?"
        }
        description={
          confirmToggle?.isActive
            ? `Deactivating "${confirmToggle.name}" hides it from active category selection while preserving existing equipment associations (${confirmToggle.equipmentCount} linked item(s)).`
            : `Make "${confirmToggle?.name}" active again for equipment cataloging?`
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
