import type { Metadata } from "next";
import { Suspense } from "react";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { ProfessionalsManager } from "@/components/admin/ProfessionalsManager";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { Badge } from "@/components/ui/Badge";
import {
  getAdminCategories,
  getAdminCommunes,
  searchAdminProfessionals,
} from "@/lib/data/admin";
import {
  getRealAdminAccount,
  getRealAdminProfessionals,
} from "@/lib/data/admin-real";
import type { AdminProfileStatus } from "@/types";

export const metadata: Metadata = {
  title: "Profesionales",
};

async function ProfessionalsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = (typeof params.estado === "string" ? params.estado : "") as
    | AdminProfileStatus
    | "";
  const category = typeof params.categoria === "string" ? params.categoria : "";
  const commune = typeof params.comuna === "string" ? params.comuna : "";
  const plan = typeof params.plan === "string" ? params.plan : "";

  const [admin, realPros] = await Promise.all([
    getRealAdminAccount(),
    getRealAdminProfessionals(),
  ]);

  const items =
    realPros.length > 0
      ? realPros.filter((p) => {
          if (status && p.status !== status) return false;
          if (category && p.categorySlug !== category) return false;
          if (commune && p.communeSlug !== commune) return false;
          if (q) {
            const needle = q.toLowerCase();
            if (
              !p.fullName.toLowerCase().includes(needle) &&
              !p.categoryName.toLowerCase().includes(needle) &&
              !p.communeName.toLowerCase().includes(needle)
            ) {
              return false;
            }
          }
          return true;
        })
      : searchAdminProfessionals({
          q,
          status,
          category,
          commune,
          plan,
        });
  const categories = getAdminCategories();
  const communes = getAdminCommunes();

  return (
    <div className="space-y-5">
      <TableToolbar
        searchPlaceholder="Buscar por nombre, rubro o comuna…"
        filters={[
          {
            name: "estado",
            label: "Estado",
            placeholder: "Todos los estados",
            options: [
              { value: "pending_review", label: "En revisión" },
              { value: "published", label: "Publicado" },
              { value: "draft", label: "Borrador" },
              { value: "hidden", label: "Oculto" },
              { value: "suspended", label: "Suspendido" },
            ],
          },
          {
            name: "categoria",
            label: "Categoría",
            placeholder: "Todas las categorías",
            options: categories.map((c) => ({ value: c.slug, label: c.name })),
          },
          {
            name: "comuna",
            label: "Comuna",
            placeholder: "Todas las comunas",
            options: communes.map((c) => ({ value: c.slug, label: c.name })),
          },
          {
            name: "plan",
            label: "Plan",
            placeholder: "Todos los planes",
            options: [
              { value: "Plan Básico", label: "Plan Básico" },
              { value: "Plan Plus", label: "Plan Plus" },
            ],
          },
        ]}
      />

      <ProfessionalsManager
        key={`${q}|${status}|${category}|${commune}|${plan}`}
        initialItems={items}
        admin={admin}
      />
    </div>
  );
}

export default async function AdminProfessionalsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await getRealAdminAccount();

  return (
    <PermissionGate
      admin={admin}
      permission="professionals:view"
      moduleLabel="Profesionales"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-brand-950">
              Profesionales
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Revisión previa de perfiles antes de publicarse en el directorio y
              gestión de estados.
            </p>
          </div>
          <Badge tone="neutral">Datos de ejemplo</Badge>
        </div>

        <Suspense
          fallback={
            <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Cargando profesionales…
            </div>
          }
        >
          <ProfessionalsContent searchParams={searchParams} />
        </Suspense>
      </div>
    </PermissionGate>
  );
}

