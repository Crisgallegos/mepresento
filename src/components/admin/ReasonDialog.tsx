"use client";

import { AlertTriangle, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import {
  REASON_MAX_LENGTH,
  validateAdminReason,
} from "@/lib/validation/admin";

type Props = {
  open: boolean;
  title: string;
  description: string;
  warningText?: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
};

export function ReasonDialog({
  open,
  title,
  description,
  warningText,
  confirmLabel = "Confirmar acción",
  destructive = false,
  onConfirm,
  onCancel,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const reasonId = useId();

  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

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

  function handleClose() {
    setReason("");
    setError(null);
    onCancel();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateAdminReason(reason);
    if (validationError) {
      setError(validationError);
      document.getElementById(reasonId)?.focus();
      return;
    }

    const cleanReason = reason.trim();
    setReason("");
    setError(null);
    onConfirm(cleanReason);
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={handleClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          handleClose();
        }
      }}
      aria-labelledby={titleId}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div
            className={cn(
              "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl",
              destructive
                ? "bg-red-50 text-red-700"
                : "bg-amber-50 text-amber-700"
            )}
          >
            <AlertTriangle size={20} aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar confirmación"
            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <h2
          id={titleId}
          className="mt-4 text-lg font-bold tracking-tight text-brand-950"
        >
          {title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
          {description}
        </p>

        {warningText && (
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-950">
            {warningText}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor={reasonId}
                className="text-sm font-semibold text-brand-950"
              >
                Motivo obligatorio (quedará en el registro)
              </label>
              <span className="text-xs tabular-nums text-slate-500">
                {reason.length} / {REASON_MAX_LENGTH}
              </span>
            </div>
            <textarea
              id={reasonId}
              rows={3}
              maxLength={REASON_MAX_LENGTH + 20}
              required
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                if (error) setError(null);
              }}
              aria-invalid={Boolean(error)}
              placeholder="Explica brevemente el motivo de esta decisión…"
              className={cn(
                "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-brand-950 placeholder:text-slate-400",
                error ? "border-red-400" : "border-slate-300"
              )}
            />
            {error && (
              <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">
                {error}
              </p>
            )}
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={handleClose}
            >
              Cancelar
            </Button>
            {destructive ? (
              <button
                type="submit"
                className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 motion-reduce:transition-none"
              >
                {confirmLabel}
              </button>
            ) : (
              <Button type="submit" variant="primary" size="md">
                {confirmLabel}
              </Button>
            )}
          </div>
        </form>
      </div>
    </dialog>
  );
}

