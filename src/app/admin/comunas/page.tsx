import type { Metadata } from "next";
import { Suspense } from "react";
import { CommuneEditor } from "@/components/admin/CommuneEditor";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { Badge } from "@/components/ui/Badge";
import { getAdminCommunes, getCurrentAdmin } from "@/lib/data/admin";
import { getRegions } from "@/lib/data/professionals";

export const metadata: Metadata = {
  title: "Comunas",
};

async function CommunesContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().toLowerCase() : "";
  const region = typeof params.region === "string" ? params.region : "";

  const admin = getCurrentAdmin();
  const regions = getRegions();
  const all = getAdminCommunes();

  const filtered = all.filter((c) => {
    if (region && c.regionSlug !== region) return false;
    if (q && !c.name.toLowerCase().includes(q) && !c.regionName.toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <TableToolbar
        searchPlaceholder="Buscar comuna o región…"
        filters={[
          {
            name: "region",
            label: "Región",
            placeholder: "Todas las regiones",
            options: regions.map((r) => ({ value: r.slug, label: r.shortName })),
          },
        ]}
      />

      <CommuneEditor
        key={`${q}|${region}`}
        initialCommunes={filtered}
        regions={regions}
        admin={admin}
      />
    </div>
  );
}

export default function AdminCommunesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = getCurrentAdmin();

  return (
    <PermissionGate
      admin={admin}
      permission="communes:view"
      moduleLabel="Comunas"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-brand-950">
              Regiones y comunas
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Control de cobertura territorial y comunas habilitadas para el
              lanzamiento.
            </p>
          </div>
          <Badge tone="neutral">Datos de ejemplo</Badge>
        </div>

        <Suspense
          fallback={
            <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Cargando comunas…
            </div>
          }
        >
          <CommunesContent searchParams={searchParams} />
        </Suspense>
      </div>
    </PermissionGate>
  );
}

