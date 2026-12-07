import type { Metadata } from "next";
import { CategoryEditor } from "@/components/admin/CategoryEditor";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { Badge } from "@/components/ui/Badge";
import { getAdminCategories } from "@/lib/data/admin";
import { getRealAdminAccount } from "@/lib/data/admin-real";

export const metadata: Metadata = {
  title: "Categorías",
};

export default async function AdminCategoriesPage() {
  const admin = await getRealAdminAccount();
  const categories = getAdminCategories();

  return (
    <PermissionGate
      admin={admin}
      permission="categories:view"
      moduleLabel="Categorías"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-brand-950">
              Categorías y especialidades
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Administra el catálogo de oficios visibles en el directorio y su
              orden de presentación.
            </p>
          </div>
          <Badge tone="neutral">Datos de ejemplo</Badge>
        </div>

        <CategoryEditor initialCategories={categories} admin={admin} />
      </div>
    </PermissionGate>
  );
}

