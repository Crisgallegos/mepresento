import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { CardInventoryTable } from "@/components/admin/CardInventoryTable";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getCurrentAdmin, searchAdminCards } from "@/lib/data/admin";
import type { AdminCardStatus } from "@/types";

export const metadata: Metadata = {
  title: "Tarjetas NFC",
};

async function CardsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = (typeof params.estado === "string" ? params.estado : "") as
    | AdminCardStatus
    | "";
  const batch = typeof params.lote === "string" ? params.lote : "";

  const admin = getCurrentAdmin();
  const cards = searchAdminCards({ q, status, batch });

  return (
    <div className="space-y-5">
      <TableToolbar
        searchPlaceholder="Buscar por código, lote o profesional…"
        filters={[
          {
            name: "estado",
            label: "Estado",
            placeholder: "Todos los estados",
            options: [
              { value: "in_inventory", label: "En inventario" },
              { value: "assigned", label: "Asignada" },
              { value: "active", label: "Activa" },
              { value: "blocked", label: "Bloqueada" },
              { value: "replaced", label: "Reemplazada" },
            ],
          },
          {
            name: "lote",
            label: "Lote",
            placeholder: "Todos los lotes",
            options: [
              { value: "LOTE-2026-01", label: "LOTE-2026-01" },
              { value: "LOTE-2026-02", label: "LOTE-2026-02" },
            ],
          },
        ]}
      />

      <CardInventoryTable
        key={`${q}|${status}|${batch}`}
        initialCards={cards}
        admin={admin}
      />
    </div>
  );
}

export default function AdminCardsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = getCurrentAdmin();

  return (
    <PermissionGate
      admin={admin}
      permission="cards:view"
      moduleLabel="Tarjetas NFC"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-brand-950">
              Inventario de tarjetas NFC
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Control por lote, asignación, bloqueo y reemplazo de tarjetas.
            </p>
          </div>
          <Badge tone="neutral">Datos de ejemplo</Badge>
        </div>

        <Card className="border-brand-100 bg-brand-50/50 p-4">
          <div className="flex items-start gap-3 text-sm text-slate-700">
            <ShieldCheck
              size={18}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-brand-700"
            />
            <p className="leading-relaxed">
              Cada tarjeta NFC almacena únicamente un enlace corto (`/t/[codigo]`)
              independiente del slug. El <strong>UID físico del chip</strong>{" "}
              nunca se usa como identificador público ni mecanismo de
              autenticación.
            </p>
          </div>
        </Card>

        <Suspense
          fallback={
            <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Cargando inventario…
            </div>
          }
        >
          <CardsContent searchParams={searchParams} />
        </Suspense>
      </div>
    </PermissionGate>
  );
}

