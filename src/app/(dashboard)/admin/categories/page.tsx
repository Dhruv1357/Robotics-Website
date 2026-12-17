import type { Metadata } from "next";
import { requirePageSession } from "@/lib/auth/session";
import { listCategories } from "@/services/category.service";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const metadata: Metadata = {
  title: "Categories",
};

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requirePageSession("admin");
  const categories = await listCategories({ includeInactive: true });

  return (
    <div className="space-y-6">
      <div>
        <h1
          tabIndex={-1}
          className="text-2xl font-bold tracking-tight text-foreground"
        >
          Category Management
        </h1>
        <p className="mt-1 text-sm text-muted">
          Create, edit, and deactivate equipment catalog categories.
        </p>
      </div>

      <CategoryManager initialCategories={categories} />
    </div>
  );
}
