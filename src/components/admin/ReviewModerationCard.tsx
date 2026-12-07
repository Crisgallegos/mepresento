"use client";

import { CheckCircle2, EyeOff, RotateCcw, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { ReportDetail } from "@/components/admin/ReportDetail";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Stars } from "@/components/ui/Stars";
import type { AdminAccount, AdminReviewReport } from "@/types";

export type ModerationActionKind = "keep_published" | "hide" | "restore";

type Props = {
  report: AdminReviewReport;
  admin: AdminAccount;
  onActionClick: (report: AdminReviewReport, action: ModerationActionKind) => void;
};

export function ReviewModerationCard({ report, admin, onActionClick }: Props) {
  return (
    <Card className="space-y-4 p-5">
      {/* Cabecera */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-base font-bold text-brand-950">
              {report.authorPublicName}
            </p>
            <span className="text-sm text-slate-500">sobre</span>
            <Link
              href={`/p/${report.professionalSlug}`}
              className="text-sm font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
            >
              {report.professionalName}
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Stars rating={report.rating} size={15} />
            <span className="text-xs tabular-nums text-slate-500">
              {report.reviewCreatedAt}
            </span>
            {report.verifiedByInvitation && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                <ShieldCheck size={12} aria-hidden="true" />
                <span>Verificada por invitación</span>
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={report.status} />
          <Badge tone="neutral">Ejemplo</Badge>
        </div>
      </div>

      {/* Texto íntegro de la opinión (nunca editable ni eliminable) */}
      <div className="rounded-2xl border border-slate-100 bg-surface p-4">
        <p className="text-sm leading-relaxed text-slate-800">
          {report.comment}
        </p>
        {report.professionalReply && (
          <div className="mt-3 border-t border-slate-200/80 pt-3">
            <p className="text-xs font-semibold text-brand-700">
              Respuesta del profesional
            </p>
            <p className="mt-1 text-sm text-slate-700">
              {report.professionalReply}
            </p>
          </div>
        )}
      </div>

      {/* Detalle de denuncia e historial */}
      {(report.reportReason || report.history.length > 0) && (
        <ReportDetail report={report} />
      )}

      {/* Acciones de moderación (solo mantener, ocultar o restaurar; jamás editar ni borrar) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <p className="text-xs text-slate-500">
          Las opiniones nunca se editan ni se borran definitivamente.
        </p>

        <PermissionGate
          admin={admin}
          permission="reviews:moderate"
          mode="inline"
        >
          <div className="flex flex-wrap gap-2">
            {report.status !== "published" && (
              <button
                type="button"
                onClick={() =>
                  onActionClick(
                    report,
                    report.status === "hidden" ? "restore" : "keep_published"
                  )
                }
                className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 motion-reduce:transition-none"
              >
                {report.status === "hidden" ? (
                  <>
                    <RotateCcw size={15} aria-hidden="true" />
                    <span>Restaurar opinión</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>Mantener publicada</span>
                  </>
                )}
              </button>
            )}

            {report.status !== "hidden" && (
              <button
                type="button"
                onClick={() => onActionClick(report, "hide")}
                className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 motion-reduce:transition-none"
              >
                <EyeOff size={15} aria-hidden="true" />
                <span>Ocultar opinión</span>
              </button>
            )}
          </div>
        </PermissionGate>
      </div>
    </Card>
  );
}

