"use client";

import {
  CheckCircle2,
  Clock,
  Flag,
  MessageSquareReply,
  ShieldCheck,
} from "lucide-react";
import { useState, useTransition } from "react";
import { ReplyForm } from "@/components/panel/reviews/ReplyForm";
import { ReportReviewDialog } from "@/components/panel/reviews/ReportReviewDialog";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Stars } from "@/components/ui/Stars";
import {
  replyToReviewAction,
  reportReviewAction,
} from "@/lib/actions/reviews";
import { cn } from "@/lib/utils/cn";
import type { PanelReview, ReviewReportReason } from "@/types";

type FilterMode = "all" | "unanswered" | "answered";

export function ReviewInboxList({
  initialReviews,
}: {
  initialReviews: PanelReview[];
}) {
  const [reviews, setReviews] = useState<PanelReview[]>(initialReviews);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [reportingReview, setReportingReview] = useState<PanelReview | null>(
    null
  );
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [, startTransition] = useTransition();

  const filteredReviews = reviews.filter((review) => {
    if (filter === "unanswered") return !review.professionalReply;
    if (filter === "answered") return Boolean(review.professionalReply);
    return true;
  });

  function handleSaveReply(reviewId: string, replyText: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await replyToReviewAction(reviewId, replyText);
      if (res.status === "error") {
        setFeedback({ tone: "error", text: res.message });
        return;
      }
      setReviews((prev) =>
        prev.map((item) =>
          item.id === reviewId
            ? {
                ...item,
                professionalReply: res.data?.reply ?? replyText,
                repliedAt: res.data?.repliedAt,
              }
            : item
        )
      );
      setReplyingId(null);
      setFeedback({ tone: "ok", text: res.message });
    });
  }

  function handleReportSubmit(reason: ReviewReportReason, comment = "") {
    if (!reportingReview) return;
    const targetId = reportingReview.id;
    setFeedback(null);
    startTransition(async () => {
      const res = await reportReviewAction({
        reviewId: targetId,
        reason,
        comment,
      });
      setReportingReview(null);
      if (res.status === "error") {
        setFeedback({ tone: "error", text: res.message });
        return;
      }
      setReviews((prev) =>
        prev.map((item) =>
          item.id === targetId
            ? { ...item, reportReason: reason, reportedByProfessional: true }
            : item
        )
      );
      setFeedback({ tone: "ok", text: res.message });
    });
  }

  return (
    <section aria-labelledby="lista-opiniones-heading" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="lista-opiniones-heading"
          className="text-lg font-bold text-brand-950"
        >
          Opiniones recibidas
        </h2>

        {/* Filtros accesibles */}
        <div
          role="group"
          aria-label="Filtrar opiniones"
          className="inline-flex flex-wrap gap-1.5"
        >
          {(
            [
              { id: "all", label: `Todas (${reviews.length})` },
              {
                id: "unanswered",
                label: `Sin responder (${reviews.filter((r) => !r.professionalReply).length})`,
              },
              {
                id: "answered",
                label: `Con respuesta (${reviews.filter((r) => Boolean(r.professionalReply)).length})`,
              },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "min-h-11 touch-manipulation rounded-xl border px-3.5 py-2 text-sm font-semibold tabular-nums transition-colors motion-reduce:transition-none",
                  active
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={
            feedback.tone === "error"
              ? "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              : "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
          }
        >
          {feedback.text}
        </div>
      )}

      {filteredReviews.length === 0 ? (
        <Card className="p-6 text-center text-sm text-slate-600">
          No hay opiniones en este filtro.
        </Card>
      ) : (
        <ul className="space-y-4">
          {filteredReviews.map((review) => {
            const isReplying = replyingId === review.id;
            const isUnderReview = review.status === "under_review";

            return (
              <li key={review.id}>
                <Card className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-base font-bold text-brand-950">
                          {review.authorName}
                        </p>
                        {review.verifiedByInvitation && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                            <ShieldCheck size={13} aria-hidden="true" />
                            <span>Opinión verificada por invitación</span>
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Stars rating={review.rating} size={15} />
                        <span className="text-sm tabular-nums text-slate-500">
                          {review.createdAt}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {isUnderReview ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                          <Clock size={13} aria-hidden="true" />
                          <span>En revisión</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          <CheckCircle2 size={13} aria-hidden="true" />
                          <span>Publicada</span>
                        </span>
                      )}
                      {review.isExample && <Badge tone="neutral">Ejemplo</Badge>}
                    </div>
                  </div>

                  {/* Comentario del cliente (nunca editable ni eliminable por el profesional) */}
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {review.comment}
                  </p>

                  {/* Respuesta propia */}
                  {review.professionalReply && !isReplying && (
                    <div className="mt-4 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
                        Tu respuesta
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-brand-950">
                        {review.professionalReply}
                      </p>
                    </div>
                  )}

                  {isReplying && (
                    <ReplyForm
                      initialReply={review.professionalReply}
                      onSave={(text) => handleSaveReply(review.id, text)}
                      onCancel={() => setReplyingId(null)}
                    />
                  )}

                  {/* Acciones permitidas: solo responder/editar respuesta y denunciar */}
                  {!isReplying && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => setReplyingId(review.id)}
                        className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-brand-950 transition-colors hover:bg-slate-50 motion-reduce:transition-none"
                      >
                        <MessageSquareReply size={16} aria-hidden="true" />
                        <span>
                          {review.professionalReply
                            ? "Editar tu respuesta"
                            : "Responder"}
                        </span>
                      </button>

                      {!isUnderReview && (
                        <button
                          type="button"
                          onClick={() => setReportingReview(review)}
                          className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-brand-950 motion-reduce:transition-none"
                        >
                          <Flag size={15} aria-hidden="true" />
                          <span>Denunciar</span>
                        </button>
                      )}
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <ReportReviewDialog
        open={Boolean(reportingReview)}
        authorName={reportingReview?.authorName ?? ""}
        onSubmit={(reason) => handleReportSubmit(reason)}
        onClose={() => setReportingReview(null)}
      />
    </section>
  );
}

