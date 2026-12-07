"use client";

import {
  Ban,
  CheckCircle2,
  ExternalLink,
  EyeOff,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useAuditLog } from "@/components/admin/AuditLogContext";
import { DataTable } from "@/components/admin/DataTable";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { ReasonDialog } from "@/components/admin/ReasonDialog";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { updateProfessionalStatusAdminAction } from "@/lib/actions/admin";
import { hasAdminPermission } from "@/lib/data/admin";
import type {
  AdminAccount,
  AdminProfessionalRecord,
  AdminProfileStatus,
  AuditActionType,
} from "@/types";

type ProActionKind =
  | "approve"
  | "hide"
  | "suspend"
  | "restore"
  | "toggle_sponsored";

export function ProfessionalsManager({
  initialItems,
  admin,
}: {
  initialItems: AdminProfessionalRecord[];
  admin: AdminAccount;
}) {
  const { recordDemoAction } = useAuditLog();
  const [items, setItems] = useState<AdminProfessionalRecord[]>(initialItems);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    pro: AdminProfessionalRecord;
    action: ProActionKind;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const selected = items.find((item) => item.id === selectedId) ?? null;
  const canModerate = hasAdminPermission(admin, "professionals:moderate");
  const canSponsor = hasAdminPermission(admin, "professionals:sponsor");

  function handleConfirmReason(reason: string) {
    if (!pendingAction) return;
    const { pro, action } = pendingAction;

    const statusByAction: Partial<Record<ProActionKind, AdminProfileStatus>> = {
      approve: "published",
      hide: "hidden",
      suspend: "suspended",
      restore: "published",
    };

    const nextStatus = statusByAction[action];
    if (pro.isExample === false && nextStatus) {
      startTransition(async () => {
        const res = await updateProfessionalStatusAdminAction({
          professionalId: pro.id,
          professionalLabel: pro.fullName,
          nextStatus,
          reason,
        });
        if (res.status === "ok") {
          setItems((prev) =>
            prev.map((item) =>
              item.id === pro.id ? { ...item, status: nextStatus } : item
            )
          );
        }
        setFeedback(res.message);
        setPendingAction(null);
      });
      return;
    }

    const actionMeta: Record<
      ProActionKind,
      { type: AuditActionType; label: string }
    > = {
      approve: { type: "approve_profile", label: "Aprobación de perfil" },
      hide: { type: "hide_profile", label: "Ocultamiento de perfil" },
      suspend: { type: "suspend_profile", label: "Suspensión de perfil" },
      restore: { type: "restore_profile", label: "Restauración de perfil" },
      toggle_sponsored: {
        type: "toggle_sponsored",
        label: pro.isSponsored
          ? "Retiro de promoción comercial"
          : "Activación de promoción comercial",
      },
    };

    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== pro.id) return item;
        if (action === "toggle_sponsored") {
          return { ...item, isSponsored: !item.isSponsored };
        }
        return { ...item, status: statusByAction[action] ?? item.status };
      })
    );

    recordDemoAction({
      actionType: actionMeta[action].type,
      actionLabel: actionMeta[action].label,
      targetType: "Perfil",
      targetLabel: `${pro.fullName} (${pro.categoryName})`,
      reason,
    });

    setFeedback(
      `${actionMeta[action].label} sobre ${pro.fullName} anotada en el registro de sesión (demostración).`
    );
    setPendingAction(null);
  }

  return (
    <div className="space-y-5">
      <div aria-live="polite">
        {feedback && (
          <DemoNotice
            title="Acción registrada en demostración"
            description={feedback}
          />
        )}
      </div>

      {/* Panel de revisión rápida cuando hay un perfil seleccionado */}
      {selected && (
        <Card className="border-brand-200 p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-brand-950">
                  Revisión: {selected.fullName}
                </h2>
                <StatusBadge status={selected.status} />
                {selected.isSponsored && (
                  <Badge tone="sponsored">Patrocinado</Badge>
                )}
              </div>
              <p className="text-sm text-slate-600">
                {selected.categoryName} · {selected.communeName} (
                {selected.regionName}) · {selected.planName} · Completitud{" "}
                <strong className="tabular-nums">
                  {selected.completenessPercent}%
                </strong>
              </p>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-700">
                {selected.bioExcerpt}
              </p>
              <p className="text-xs text-slate-500">
                El administrador no edita el texto del profesional. Si algo es
                inadecuado, se oculta o suspende el perfil indicando el motivo.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
              <Link
                href={`/p/${selected.slug}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-brand-950 hover:bg-slate-50"
              >
                <span>Ver perfil público</span>
                <ExternalLink size={15} aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="inline-flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Cerrar detalle
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
            <PermissionGate
              admin={admin}
              permission="professionals:moderate"
              mode="inline"
            >
              <>
                {selected.status === "pending_review" && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAction({ pro: selected, action: "approve" })
                    }
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>Aprobar y publicar</span>
                  </button>
                )}

                {selected.status === "published" && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAction({ pro: selected, action: "hide" })
                    }
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-brand-950 hover:bg-slate-50"
                  >
                    <EyeOff size={15} aria-hidden="true" />
                    <span>Ocultar del directorio</span>
                  </button>
                )}

                {(selected.status === "hidden" ||
                  selected.status === "suspended") && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAction({ pro: selected, action: "restore" })
                    }
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    <RotateCcw size={15} aria-hidden="true" />
                    <span>Restaurar perfil</span>
                  </button>
                )}

                {selected.status !== "suspended" && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAction({ pro: selected, action: "suspend" })
                    }
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Ban size={15} aria-hidden="true" />
                    <span>Suspender</span>
                  </button>
                )}
              </>
            </PermissionGate>

            {canSponsor && (
              <button
                type="button"
                onClick={() =>
                  setPendingAction({
                    pro: selected,
                    action: "toggle_sponsored",
                  })
                }
                className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-semibold text-amber-950 hover:bg-amber-100"
              >
                <Sparkles size={15} aria-hidden="true" />
                <span>
                  {selected.isSponsored
                    ? "Quitar patrocinado"
                    : "Marcar patrocinado (comercial)"}
                </span>
              </button>
            )}
          </div>
          {canSponsor && (
            <p className="mt-2 text-xs text-slate-500">
              Nota: el estado comercial &ldquo;Patrocinado&rdquo; se muestra en
              una franja separada y nunca altera la reputación ni el orden
              orgánico del directorio.
            </p>
          )}
        </Card>
      )}

      {/* Tabla / Tarjetas */}
      <DataTable
        caption="Listado de perfiles profesionales"
        rows={items}
        rowKey={(pro) => pro.id}
        emptyTitle="No se encontraron perfiles profesionales"
        columns={[
          {
            key: "name",
            header: "Profesional",
            cell: (pro) => (
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="font-semibold text-brand-950">{pro.fullName}</p>
                  {pro.isSponsored && (
                    <Badge tone="sponsored">Patrocinado</Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {pro.categoryName} · {pro.communeName}
                </p>
              </div>
            ),
          },
          {
            key: "status",
            header: "Estado",
            cell: (pro) => <StatusBadge status={pro.status} />,
          },
          {
            key: "plan",
            header: "Plan",
            className: "text-slate-700",
            cell: (pro) => pro.planName,
          },
          {
            key: "completeness",
            header: "Completitud",
            className: "tabular-nums text-slate-700",
            cell: (pro) => `${pro.completenessPercent}%`,
          },
          {
            key: "reviews",
            header: "Opiniones",
            className: "tabular-nums text-slate-700",
            cell: (pro) =>
              pro.reviewsCount > 0
                ? `${pro.reviewsCount} (${pro.ratingAverage.toFixed(1).replace(".", ",")})`
                : "0",
          },
          {
            key: "date",
            header: "Fecha",
            className: "whitespace-nowrap tabular-nums text-slate-600",
            cell: (pro) => pro.createdAt,
          },
          {
            key: "actions",
            header: "Revisión",
            cell: (pro) => (
              <button
                type="button"
                onClick={() => setSelectedId(pro.id)}
                className="inline-flex min-h-10 touch-manipulation items-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
              >
                {canModerate ? "Revisar" : "Ver detalle"}
              </button>
            ),
          },
        ]}
        mobileCard={(pro) => (
          <Card className="space-y-3 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-bold text-brand-950">{pro.fullName}</p>
                <p className="text-xs text-slate-600">
                  {pro.categoryName} · {pro.communeName}
                </p>
              </div>
              <StatusBadge status={pro.status} />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs tabular-nums text-slate-600">
              <span>Plan: {pro.planName}</span>
              <span>Completitud: {pro.completenessPercent}%</span>
              <span>Opiniones: {pro.reviewsCount}</span>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(pro.id)}
              className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              {canModerate ? "Revisar perfil" : "Ver detalle"}
            </button>
          </Card>
        )}
      />

      <ReasonDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.action === "approve"
            ? `Aprobar perfil de ${pendingAction.pro.fullName}`
            : pendingAction?.action === "hide"
              ? `Ocultar perfil de ${pendingAction.pro.fullName}`
              : pendingAction?.action === "suspend"
                ? `Suspender perfil de ${pendingAction.pro.fullName}`
                : pendingAction?.action === "restore"
                  ? `Restaurar perfil de ${pendingAction.pro.fullName}`
                  : `Cambiar estado patrocinado de ${pendingAction?.pro.fullName ?? ""}`
        }
        description="Esta decisión quedará registrada en el historial de acciones administrativas."
        warningText={
          pendingAction?.action === "toggle_sponsored"
            ? "Recuerda: la promoción comercial nunca altera la reputación ni las calificaciones del profesional."
            : undefined
        }
        destructive={
          pendingAction?.action === "hide" ||
          pendingAction?.action === "suspend"
        }
        onConfirm={handleConfirmReason}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}

