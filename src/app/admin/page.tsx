import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuditLogList } from "@/components/admin/AuditLogList";
import { StatCard } from "@/components/admin/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getRealAdminDashboardData } from "@/lib/data/admin-real";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function AdminDashboardPage() {
  const data = await getRealAdminDashboardData();
  const maxMonthly = Math.max(
    1,
    ...data.monthlyReviews.map((item) => item.count)
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-950">
            Dashboard de administración
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Cola de pendientes operativos, resumen general de la plataforma y
            últimas acciones registradas.
          </p>
        </div>
      </div>

      {/* Cola de pendientes */}
      <section aria-labelledby="pendientes-heading" className="space-y-3">
        <h2
          id="pendientes-heading"
          className="text-base font-bold text-brand-950"
        >
          Cola de pendientes
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Denuncias de opiniones"
            value={data.pendingModerationCount}
            helper="Por revisar en moderación"
            href="/admin/opiniones"
            highlight={data.pendingModerationCount > 0 ? "warning" : "default"}
          />
          <StatCard
            label="Perfiles en revisión"
            value={data.pendingProfilesCount}
            helper="Esperando aprobación previa"
            href="/admin/profesionales?estado=pending_review"
            highlight={data.pendingProfilesCount > 0 ? "warning" : "default"}
          />
          <StatCard
            label="Tarjetas en inventario / bloqueadas"
            value={data.unassignedOrBlockedCardsCount}
            helper="Revisar stock o bloqueos"
            href="/admin/tarjetas"
          />
          <StatCard
            label="Pruebas por vencer (≤ 10 días)"
            value={data.expiringSubscriptionsCount}
            helper="Seguimiento de suscripciones"
            href="/admin/planes"
          />
        </div>
      </section>

      {/* Resumen general por entidad */}
      <section aria-labelledby="resumen-entidades-heading" className="space-y-3">
        <h2
          id="resumen-entidades-heading"
          className="text-base font-bold text-brand-950"
        >
          Resumen general (datos de ejemplo)
        </h2>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="p-5">
            <h3 className="text-sm font-bold text-brand-950">
              Usuarios por estado
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Activos</dt>
                <dd className="font-bold tabular-nums text-brand-950">
                  {data.usersByStatus.active}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Pendientes confirmación</dt>
                <dd className="font-bold tabular-nums text-amber-800">
                  {data.usersByStatus.pending}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Suspendidos</dt>
                <dd className="font-bold tabular-nums text-red-700">
                  {data.usersByStatus.suspended}
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-bold text-brand-950">
              Perfiles por estado
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Publicados</dt>
                <dd className="font-bold tabular-nums text-emerald-700">
                  {data.profilesByStatus.published}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">En revisión</dt>
                <dd className="font-bold tabular-nums text-amber-800">
                  {data.profilesByStatus.pending}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Borrador</dt>
                <dd className="font-bold tabular-nums text-slate-700">
                  {data.profilesByStatus.draft}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Ocultos o suspendidos</dt>
                <dd className="font-bold tabular-nums text-red-700">
                  {data.profilesByStatus.hiddenOrSuspended}
                </dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5">
            <h3 className="text-sm font-bold text-brand-950">
              Tarjetas NFC por estado
            </h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Activas</dt>
                <dd className="font-bold tabular-nums text-emerald-700">
                  {data.cardsByStatus.active}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">En inventario</dt>
                <dd className="font-bold tabular-nums text-slate-700">
                  {data.cardsByStatus.inInventory}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Asignadas</dt>
                <dd className="font-bold tabular-nums text-brand-700">
                  {data.cardsByStatus.assigned}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Bloqueadas o reemplazadas</dt>
                <dd className="font-bold tabular-nums text-red-700">
                  {data.cardsByStatus.blockedOrReplaced}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </section>

      {/* Opiniones por mes (gráfico CSS simple + tabla accesible) */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-brand-950">
              Opiniones recibidas por mes
            </h2>
            <p className="text-xs text-slate-500">
              Evolución ilustrativa (datos de ejemplo)
            </p>
          </div>
          <Badge tone="neutral">Datos de ejemplo</Badge>
        </div>

        {data.monthlyReviews.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">
            Sin opiniones registradas en este conjunto de ejemplo.
          </p>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="mt-5 flex h-40 items-end justify-between gap-3 border-b border-slate-200 pb-2"
            >
              {data.monthlyReviews.map((item) => {
                const height = Math.max(
                  10,
                  Math.round((item.count / maxMonthly) * 100)
                );
                return (
                  <div
                    key={item.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                  >
                    <span className="text-xs font-semibold tabular-nums text-brand-950">
                      {item.count}
                    </span>
                    <div
                      className="w-full max-w-12 rounded-t-lg bg-brand-600"
                      style={{ height: `${height}%` }}
                    />
                    <span className="text-xs font-medium text-slate-600">
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>

            <details className="mt-3">
              <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-700 hover:text-brand-800">
                Ver tabla de opiniones por mes
              </summary>
              <table className="mt-2 w-full max-w-sm border-collapse text-left text-sm">
                <caption className="sr-only">
                  Opiniones recibidas por mes (datos de ejemplo)
                </caption>
                <thead>
                  <tr className="border-b border-slate-200 text-slate-600">
                    <th scope="col" className="py-1.5 pr-4 font-semibold">
                      Mes
                    </th>
                    <th scope="col" className="py-1.5 font-semibold">
                      Opiniones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {data.monthlyReviews.map((item) => (
                    <tr key={`row-${item.month}`}>
                      <th scope="row" className="py-1.5 pr-4 font-medium">
                        {item.month}
                      </th>
                      <td className="py-1.5">{item.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        )}
      </Card>

      {/* Últimas acciones administrativas */}
      <section aria-labelledby="ultimas-acciones-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="ultimas-acciones-heading"
            className="text-base font-bold text-brand-950"
          >
            Últimas acciones administrativas
          </h2>
          <Link
            href="/admin/registro"
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            <span>Ver registro completo</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <AuditLogList initialEntries={data.recentAuditLogs} maxItems={5} />
      </section>
    </div>
  );
}

