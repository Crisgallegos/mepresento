"use client";

import { BookOpen } from "lucide-react";
import { useState, useTransition } from "react";
import { useAuditLog } from "@/components/admin/AuditLogContext";
import { ReasonDialog } from "@/components/admin/ReasonDialog";
import {
  type ModerationActionKind,
  ReviewModerationCard,
} from "@/components/admin/ReviewModerationCard";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { moderateReviewAdminAction } from "@/lib/actions/admin";
import { cn } from "@/lib/utils/cn";
import type {
  AdminAccount,
  AdminReviewReport,
  AdminReviewStatus,
} from "@/types";

type TabFilter = "all" | AdminReviewStatus;

export function ModerationQueue({
  initialReports,
  admin,
}: {
  initialReports: AdminReviewReport[];
  admin: AdminAccount;
}) {
  const { recordDemoAction } = useAuditLog();
  const [reports, setReports] = useState<AdminReviewReport[]>(initialReports);
  const [activeTab, setActiveTab] = useState<TabFilter>("under_review");
  const [pendingAction, setPendingAction] = useState<{
    report: AdminReviewReport;
    action: ModerationActionKind;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const filtered = reports.filter((item) =>
    activeTab === "all" ? true : item.status === activeTab
  );

  function handleConfirmReason(reason: string) {
    if (!pendingAction) return;
    const { report, action } = pendingAction;
    const nextStatus: AdminReviewStatus =
      action === "hide" ? "hidden" : "published";

    if (report.isExample === false) {
      startTransition(async () => {
        const res = await moderateReviewAdminAction({
          reportId: report.id,
          reviewId: report.reviewId,
          targetLabel: `Opinión sobre ${report.professionalName} (${report.authorPublicName})`,
          decision: action === "hide" ? "hide_review" : "keep_published",
          reason,
        });
        if (res.status === "ok") {
          const nowLabel = new Date()
            .toISOString()
            .slice(0, 16)
            .replace("T", " ");
          setReports((prev) =>
            prev.map((item) =>
              item.id === report.id
                ? {
                    ...item,
                    status: nextStatus,
                    history: [
                      {
                        id: `dec-${Date.now()}`,
                        decidedAt: nowLabel,
                        adminName: admin.fullName,
                        action,
                        reason,
                      },
                      ...item.history,
                    ],
                  }
                : item
            )
          );
        }
        setFeedback(res.message);
        setPendingAction(null);
      });
      return;
    }

    const nowLabel = new Date().toISOString().slice(0, 16).replace("T", " ");

    setReports((prev) =>
      prev.map((item) =>
        item.id === report.id
          ? {
              ...item,
              status: nextStatus,
              history: [
                {
                  id: `dec-demo-${Date.now()}`,
                  decidedAt: nowLabel,
                  adminName: admin.fullName,
                  action,
                  reason,
                },
                ...item.history,
              ],
            }
          : item
      )
    );

    const actionType =
      action === "hide"
        ? "hide_review"
        : action === "restore"
          ? "restore_review"
          : "keep_review";

    const actionLabel =
      action === "hide"
        ? "Ocultamiento de opinión"
        : action === "restore"
          ? "Restauración de opinión"
          : "Opinión mantenida publicada";

    recordDemoAction({
      actionType,
      actionLabel,
      targetType: "Opinión",
      targetLabel: `Opinión sobre ${report.professionalName} (${report.authorPublicName})`,
      reason,
    });

    const visibilityNote =
      action === "hide"
        ? "El público dejará de ver esta opinión y el profesional verá que fue ocultada por moderación."
        : "El público y el profesional verán la opinión publicada normalmente en el perfil.";

    setFeedback(`${actionLabel} registrada en demostración. ${visibilityNote}`);
    setPendingAction(null);
  }

  const tabs: Array<{ id: TabFilter; label: string; count: number }> = [
    {
      id: "under_review",
      label: "En revisión",
      count: reports.filter((r) => r.status === "under_review").length,
    },
    {
      id: "published",
      label: "Publicadas",
      count: reports.filter((r) => r.status === "published").length,
    },
    {
      id: "hidden",
      label: "Ocultas",
      count: reports.filter((r) => r.status === "hidden").length,
    },
    { id: "all", label: "Todas", count: reports.length },
  ];

  return (
    <div className="space-y-6">
      {/* Criterios de moderación */}
      <Card className="border-brand-100 bg-brand-50/50 p-5">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-xs">
            <BookOpen size={18} aria-hidden="true" />
          </span>
          <div className="space-y-1.5 text-sm text-slate-700">
            <h2 className="font-bold text-brand-950">
              Criterios de moderación
            </h2>
            <p className="leading-relaxed">
              <strong>Ocultar cuando:</strong> contiene insultos, amenazas,
              datos personales de terceros (teléfonos, direcciones, RUT), spam o
              publicidad ajena al servicio.
            </p>
            <p className="leading-relaxed">
              <strong>Mantener publicada cuando:</strong> es una crítica
              respetuosa sobre puntualidad, precio o calidad del trabajo (aunque
              tenga baja calificación), especialmente si es verificada por
              invitación.
            </p>
          </div>
        </div>
      </Card>

      {/* Pestañas de estado */}
      <div
        role="group"
        aria-label="Filtrar opiniones por estado"
        className="flex flex-wrap gap-2"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "min-h-11 touch-manipulation rounded-xl border px-3.5 py-2 text-sm font-semibold tabular-nums transition-colors motion-reduce:transition-none",
                active
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {feedback && (
          <DemoNotice
            title="Decisión anotada en el registro de sesión (demostración)"
            description={feedback}
          />
        )}
      </div>

      {filtered.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-base font-bold text-brand-950">
            No hay opiniones en este estado
          </p>
          <p className="mt-1 text-sm text-slate-600">
            La cola para este filtro está al día.
          </p>
        </Card>
      ) : (
        <ul className="space-y-4">
          {filtered.map((report) => (
            <li key={report.id}>
              <ReviewModerationCard
                report={report}
                admin={admin}
                onActionClick={(target, action) =>
                  setPendingAction({ report: target, action })
                }
              />
            </li>
          ))}
        </ul>
      )}

      <ReasonDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.action === "hide"
            ? "Ocultar opinión del perfil público"
            : pendingAction?.action === "restore"
              ? "Restaurar opinión oculta"
              : "Mantener opinión publicada"
        }
        description={
          pendingAction?.action === "hide"
            ? "La opinión dejará de ser visible para el público y el profesional verá que fue ocultada. No se borra de la base de datos."
            : "La opinión permanecerá o volverá a mostrarse públicamente en el perfil del profesional."
        }
        confirmLabel={
          pendingAction?.action === "hide"
            ? "Confirmar ocultamiento"
            : pendingAction?.action === "restore"
              ? "Confirmar restauración"
              : "Confirmar mantener publicada"
        }
        destructive={pendingAction?.action === "hide"}
        onConfirm={handleConfirmReason}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}

