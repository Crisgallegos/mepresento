import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuditLogList } from "@/components/admin/AuditLogList";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { Badge } from "@/components/ui/Badge";
import { searchAuditLogs } from "@/lib/data/admin";
import { getRealAdminAccount, getRealAuditLogs } from "@/lib/data/admin-real";
import type { AuditActionType } from "@/types";

export const metadata: Metadata = {
  title: "Registro de acciones",
};

function buildPageHref(
  params: { q: string; admin: string; tipo: string },
  page: number
) {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.admin) qs.set("admin", params.admin);
  if (params.tipo) qs.set("tipo", params.tipo);
  if (page > 1) qs.set("pagina", String(page));
  const str = qs.toString();
  return str ? `/admin/registro?${str}` : "/admin/registro";
}

async function AuditLogContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const adminFilter = typeof params.admin === "string" ? params.admin : "";
  const tipo = (typeof params.tipo === "string" ? params.tipo : "") as
    | AuditActionType
    | "";
  const page = Number(params.pagina ?? 1) || 1;

  const realLogs = await getRealAuditLogs();
  const demoResult = searchAuditLogs({
    q,
    admin: adminFilter,
    actionType: tipo,
    page,
    pageSize: 6,
  });

  const filteredReal =
    realLogs.length > 0
      ? realLogs.filter((entry) => {
          if (adminFilter && entry.adminName !== adminFilter) return false;
          if (tipo && entry.actionType !== tipo) return false;
          if (q) {
            const needle = q.toLowerCase();
            if (
              !entry.targetLabel.toLowerCase().includes(needle) &&
              !entry.reason.toLowerCase().includes(needle) &&
              !entry.adminName.toLowerCase().includes(needle)
            ) {
              return false;
            }
          }
          return true;
        })
      : null;

  const result =
    filteredReal !== null
      ? {
          items: filteredReal.slice((page - 1) * 10, page * 10),
          total: filteredReal.length,
          page,
          totalPages: Math.max(1, Math.ceil(filteredReal.length / 10)),
          admins: Array.from(new Set(realLogs.map((r) => r.adminName))),
        }
      : demoResult;

  const hasFilters = Boolean(q || adminFilter || tipo || page > 1);

  return (
    <div className="space-y-5">
      <TableToolbar
        searchPlaceholder="Buscar por objeto, acción o motivo…"
        filters={[
          {
            name: "admin",
            label: "Administrador",
            placeholder: "Todos los administradores",
            options: [
              { value: "Cristóbal Morales", label: "Cristóbal Morales" },
              { value: "Valentina Soto", label: "Valentina Soto" },
              { value: "Diego Riquelme", label: "Diego Riquelme" },
            ],
          },
          {
            name: "tipo",
            label: "Tipo de acción",
            placeholder: "Todas las acciones",
            options: [
              { value: "hide_review", label: "Ocultamiento de opinión" },
              { value: "keep_review", label: "Opinión mantenida" },
              { value: "approve_profile", label: "Aprobación de perfil" },
              { value: "suspend_user", label: "Suspensión de usuario" },
              { value: "block_card", label: "Bloqueo de tarjeta" },
              { value: "register_card_batch", label: "Registro de lote" },
            ],
          },
        ]}
      />

      <AuditLogList
        initialEntries={result.items}
        showSessionEntries={!hasFilters}
      />

      {result.totalPages > 1 && (
        <nav
          aria-label="Paginación del registro de acciones"
          className="flex items-center justify-between gap-2 pt-2"
        >
          <span className="text-sm tabular-nums text-slate-600">
            Página {result.page} de {result.totalPages}
          </span>
          <div className="flex gap-2">
            {result.page > 1 && (
              <Link
                href={buildPageHref(
                  { q, admin: adminFilter, tipo },
                  result.page - 1
                )}
                className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-brand-950 hover:bg-slate-50"
              >
                Anterior
              </Link>
            )}
            {result.page < result.totalPages && (
              <Link
                href={buildPageHref(
                  { q, admin: adminFilter, tipo },
                  result.page + 1
                )}
                className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-brand-950 hover:bg-slate-50"
              >
                Siguiente
              </Link>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}

export default async function AdminAuditLogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await getRealAdminAccount();

  return (
    <PermissionGate
      admin={admin}
      permission="audit:view"
      moduleLabel="Registro de acciones"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-brand-950">
              Registro de acciones administrativas
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Historial cronológico de solo lectura. Nadie puede editar ni
              eliminar entradas. Las acciones que pruebes en esta sesión se
              muestran arriba marcadas como &ldquo;Sesión demo&rdquo;.
            </p>
          </div>
          <Badge tone="neutral">Solo lectura · Ejemplo</Badge>
        </div>

        <Suspense
          fallback={
            <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Cargando registro…
            </div>
          }
        >
          <AuditLogContent searchParams={searchParams} />
        </Suspense>
      </div>
    </PermissionGate>
  );
}

