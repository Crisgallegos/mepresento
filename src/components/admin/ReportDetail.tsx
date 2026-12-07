import { Flag, History } from "lucide-react";
import type { AdminReviewReport, ReviewReportReason } from "@/types";

const REASON_LABELS: Record<ReviewReportReason, string> = {
  offensive: "Contenido ofensivo o insultos",
  not_client: "No fue su cliente",
  personal_data: "Expone datos personales",
  spam: "Spam o publicidad",
  other: "Otro motivo",
};

export function ReportDetail({ report }: { report: AdminReviewReport }) {
  return (
    <div className="space-y-3 rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 text-sm">
      {report.reportReason && (
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 font-semibold text-amber-950">
            <Flag size={14} aria-hidden="true" />
            <span>
              Motivo de denuncia: {REASON_LABELS[report.reportReason]}
            </span>
          </p>
          <p className="text-xs text-slate-600">
            Denunciado por <strong>{report.reportedByName}</strong> el{" "}
            <span className="tabular-nums">{report.reportedAt}</span>
            {report.maskedInviteToken && (
              <>
                {" "}
                · Token invitación:{" "}
                <span translate="no" className="font-mono">
                  {report.maskedInviteToken}
                </span>
              </>
            )}
          </p>
          {report.reportComment && (
            <p className="pt-1 leading-relaxed text-slate-700">
              “{report.reportComment}”
            </p>
          )}
        </div>
      )}

      {report.history.length > 0 && (
        <div className="border-t border-amber-200/70 pt-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
            <History size={13} aria-hidden="true" />
            <span>Historial de decisiones</span>
          </p>
          <ul className="mt-2 space-y-2">
            {report.history.map((entry) => {
              const actionText =
                entry.action === "keep_published"
                  ? "Mantenida publicada"
                  : entry.action === "hide"
                    ? "Ocultada"
                    : "Restaurada";
              return (
                <li
                  key={entry.id}
                  className="rounded-xl bg-white px-3 py-2 text-xs text-slate-700"
                >
                  <span className="font-semibold text-brand-950">
                    {actionText}
                  </span>{" "}
                  por {entry.adminName} ({entry.decidedAt}): {entry.reason}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

