"use client";

import { Flag, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import {
  type FieldErrors,
  validateReviewReport,
} from "@/lib/validation/panel";
import type { ReviewReportReason } from "@/types";

const REPORT_REASONS: Array<{ value: ReviewReportReason; label: string }> = [
  { value: "offensive", label: "Contenido ofensivo o lenguaje inapropiado" },
  { value: "not_client", label: "Esta persona no fue mi cliente" },
  { value: "personal_data", label: "Incluye datos personales o privados" },
  { value: "spam", label: "Spam o publicidad" },
  { value: "other", label: "Otro motivo" },
];

type Props = {
  open: boolean;
  authorName: string;
  onSubmit: (reason: ReviewReportReason, comment: string) => void;
  onClose: () => void;
};

export function ReportReviewDialog({
  open,
  authorName,
  onSubmit,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const reasonId = useId();
  const commentId = useId();

  const [reason, setReason] = useState<ReviewReportReason | "">("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<FieldErrors<"reason" | "comment">>({});

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
      previousFocusRef.current?.focus();
    }
  }, [open]);

  function handleCancel() {
    setReason("");
    setComment("");
    setErrors({});
    onClose();
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateReviewReport({ reason, comment });
    setErrors(nextErrors);

    if (nextErrors.reason) {
      document.getElementById(reasonId)?.focus();
      return;
    }
    if (nextErrors.comment) {
      document.getElementById(commentId)?.focus();
      return;
    }

    onSubmit(reason as ReviewReportReason, comment.trim());
    setReason("");
    setComment("");
    setErrors({});
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleCancel}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          handleCancel();
        }
      }}
      aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Flag size={20} aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Cerrar denuncia"
            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <h2
          id={titleId}
          className="mt-4 text-lg font-bold tracking-tight text-brand-950"
        >
          Denunciar opinión de {authorName}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          Denunciar una opinión <strong>no la elimina automáticamente</strong>.
          El equipo de moderación revisará el caso antes de tomar una decisión.
        </p>

        <form onSubmit={handleFormSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor={reasonId}
              className="mb-1.5 block text-sm font-semibold text-brand-950"
            >
              Motivo de la denuncia
            </label>
            <select
              id={reasonId}
              value={reason}
              onChange={(event) => {
                setReason(event.target.value as ReviewReportReason | "");
                setErrors((prev) => ({ ...prev, reason: undefined }));
              }}
              aria-invalid={Boolean(errors.reason)}
              aria-describedby={errors.reason ? `${reasonId}-err` : undefined}
              className={cn(
                "min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-brand-950 sm:text-sm",
                errors.reason ? "border-red-400" : "border-slate-300"
              )}
            >
              <option value="">Selecciona un motivo</option>
              {REPORT_REASONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.reason && (
              <p
                id={`${reasonId}-err`}
                role="alert"
                className="mt-1.5 text-sm font-medium text-red-700"
              >
                {errors.reason}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={commentId}
              className="mb-1.5 block text-sm font-semibold text-brand-950"
            >
              Detalle adicional (opcional)
            </label>
            <textarea
              id={commentId}
              rows={3}
              maxLength={420}
              value={comment}
              onChange={(event) => {
                setComment(event.target.value);
                setErrors((prev) => ({ ...prev, comment: undefined }));
              }}
              aria-invalid={Boolean(errors.comment)}
              aria-describedby={errors.comment ? `${commentId}-err` : undefined}
              placeholder="Agrega contexto útil para la revisión…"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-brand-950 placeholder:text-slate-400 sm:text-sm"
            />
            {errors.comment && (
              <p
                id={`${commentId}-err`}
                role="alert"
                className="mt-1.5 text-sm font-medium text-red-700"
              >
                {errors.comment}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleCancel}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary" size="md">
              Enviar denuncia
            </Button>
          </div>
        </form>
      </div>
    </dialog>
  );
}

