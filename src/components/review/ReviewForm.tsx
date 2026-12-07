"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { InviteHeader } from "@/components/review/InviteHeader";
import { StarRatingInput } from "@/components/review/StarRatingInput";
import { ThankYou } from "@/components/review/ThankYou";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { submitReviewByInviteAction } from "@/lib/actions/reviews";
import {
  formatPublicReviewerName,
  REVIEW_COMMENT_MAX_LENGTH,
  type ReviewFieldKey,
  validateReviewSubmission,
} from "@/lib/validation/review";
import { cn } from "@/lib/utils/cn";
import type {
  ReviewInvite,
  ReviewPublicNameMode,
  ReviewSubmission,
} from "@/types";

const NAME_MODES: ReadonlyArray<{
  value: ReviewPublicNameMode;
  label: string;
  example: string;
}> = [
  {
    value: "full",
    label: "Nombre y apellido",
    example: "Ej. Andrea Soto",
  },
  {
    value: "initial",
    label: "Solo nombre y la inicial del apellido",
    example: "Ej. Andrea S.",
  },
  {
    value: "anonymous",
    label: "Anónimo (se muestra como Cliente)",
    example: "Se publica como Cliente",
  },
];

export function ReviewForm({ invite }: { invite: ReviewInvite }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [publicNameMode, setPublicNameMode] =
    useState<ReviewPublicNameMode>("initial");
  const [clientName, setClientName] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<ReviewFieldKey, string>>>(
    {}
  );
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<ReviewSubmission | null>(null);
  const [isPending, startTransition] = useTransition();

  const ratingRef = useRef<HTMLButtonElement>(null);
  const commentRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);

  if (submitted) {
    return (
      <Card className="p-6 sm:p-8">
        <ThankYou
          professionalName={invite.professional.fullName}
          submission={submitted}
          onReset={() => setSubmitted(null)}
        />
      </Card>
    );
  }

  const remainingChars = REVIEW_COMMENT_MAX_LENGTH - comment.length;
  const isOverLimit = remainingChars < 0;
  const showNameInput = publicNameMode !== "anonymous";
  const previewName = formatPublicReviewerName(publicNameMode, clientName);

  const errorMessages = Object.values(errors).filter(
    (msg): msg is string => Boolean(msg)
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = validateReviewSubmission({
      rating,
      comment,
      publicNameMode,
      clientName,
      consentAccepted,
    });

    if (!result.success) {
      setErrors(result.errors);

      if (result.errors.rating) {
        ratingRef.current?.focus();
      } else if (result.errors.comment) {
        commentRef.current?.focus();
      } else if (result.errors.clientName) {
        nameRef.current?.focus();
      } else if (result.errors.consentAccepted) {
        consentRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setServerError(null);

    if (invite.isExample) {
      setSubmitted(result.data);
      return;
    }

    startTransition(async () => {
      const response = await submitReviewByInviteAction(
        invite.token,
        result.data
      );
      if (response.status === "error") {
        setServerError(response.message);
        return;
      }
      setSubmitted(result.data);
    });
  }

  return (
    <Card className="p-5 sm:p-8">
      <InviteHeader invite={invite} />

      {invite.isExample && <DemoNotice className="mt-5" />}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
        {serverError && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-900"
          >
            {serverError}
          </div>
        )}
        {errorMessages.length > 0 && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
          >
            <p className="font-semibold">
              Corrige los siguientes puntos antes de enviar:
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5">
              {errorMessages.map((msg) => (
                <li key={msg}>{msg}</li>
              ))}
            </ul>
          </div>
        )}

        {/* 1. Calificación de 1 a 5 estrellas */}
        <StarRatingInput
          value={rating}
          onChange={(next) => {
            setRating(next);
            if (errors.rating) {
              setErrors((prev) => ({ ...prev, rating: undefined }));
            }
          }}
          error={errors.rating}
          firstButtonRef={ratingRef}
        />

        {/* 2. Comentario escrito opcional con contador */}
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label
              htmlFor="review-comment"
              className="text-sm font-semibold text-brand-950"
            >
              Cuéntanos brevemente tu experiencia{" "}
              <span className="font-normal text-slate-500">(opcional)</span>
            </label>
            <span
              className={cn(
                "text-sm tabular-nums",
                isOverLimit ? "font-semibold text-red-600" : "text-slate-500"
              )}
            >
              {comment.length} / {REVIEW_COMMENT_MAX_LENGTH}
            </span>
          </div>

          <textarea
            ref={commentRef}
            id="review-comment"
            name="comment"
            rows={4}
            placeholder="Ej. Llegó puntual, explicó el problema con claridad y dejó todo limpio…"
            value={comment}
            onChange={(event) => {
              setComment(event.target.value);
              if (errors.comment) {
                setErrors((prev) => ({ ...prev, comment: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.comment)}
            aria-describedby={
              errors.comment ? "review-comment-err" : "review-comment-hint"
            }
            className={cn(
              "w-full rounded-xl border bg-white px-4 py-3 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-brand-600",
              errors.comment || isOverLimit
                ? "border-red-500"
                : "border-slate-200"
            )}
          />

          <p id="review-comment-hint" className="text-sm text-slate-500">
            Evita incluir teléfonos, direcciones exactas u otros datos
            personales.
          </p>

          {errors.comment && (
            <p id="review-comment-err" className="text-sm font-medium text-red-600">
              {errors.comment}
            </p>
          )}
        </div>

        {/* 3. Cómo mostrar el nombre */}
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-brand-950">
            ¿Cómo quieres que se muestre tu nombre?
          </legend>
          <p className="text-sm text-slate-500">
            Esta información será pública junto a tu opinión en el perfil del
            profesional.
          </p>

          <div className="space-y-2">
            {NAME_MODES.map((option) => {
              const checked = publicNameMode === option.value;
              return (
                <label
                  key={option.value}
                  className={cn(
                    "flex min-h-12 cursor-pointer touch-manipulation items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm transition-colors motion-reduce:transition-none",
                    checked
                      ? "border-brand-400 bg-brand-50/60"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  )}
                >
                  <input
                    type="radio"
                    name="publicNameMode"
                    value={option.value}
                    checked={checked}
                    onChange={() => {
                      setPublicNameMode(option.value);
                      if (errors.clientName) {
                        setErrors((prev) => ({
                          ...prev,
                          clientName: undefined,
                        }));
                      }
                    }}
                    className="mt-1 h-4 w-4 shrink-0 accent-brand-600"
                  />
                  <span className="min-w-0">
                    <span className="block font-medium text-brand-950">
                      {option.label}
                    </span>
                    <span className="block text-sm text-slate-500">
                      {option.example}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>

          {showNameInput && (
            <div className="space-y-1.5 pt-1">
              <label
                htmlFor="review-client-name"
                className="block text-sm font-medium text-slate-700"
              >
                Tu nombre y apellido <span className="text-red-600">*</span>
              </label>
              <input
                ref={nameRef}
                id="review-client-name"
                name="clientName"
                type="text"
                autoComplete="name"
                placeholder="Ej. Andrea Soto…"
                value={clientName}
                onChange={(event) => {
                  setClientName(event.target.value);
                  if (errors.clientName) {
                    setErrors((prev) => ({ ...prev, clientName: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.clientName)}
                aria-describedby={
                  errors.clientName
                    ? "review-client-name-err"
                    : "review-client-name-preview"
                }
                className={cn(
                  "h-11 w-full rounded-xl border bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600",
                  errors.clientName ? "border-red-500" : "border-slate-200"
                )}
              />
              {clientName.trim().length > 0 && !errors.clientName && (
                <p
                  id="review-client-name-preview"
                  className="text-sm text-slate-600"
                >
                  Se mostrará como:{" "}
                  <strong className="text-brand-950">{previewName}</strong>
                </p>
              )}
              {errors.clientName && (
                <p
                  id="review-client-name-err"
                  className="text-sm font-medium text-red-600"
                >
                  {errors.clientName}
                </p>
              )}
            </div>
          )}
        </fieldset>

        {/* 4. Consentimiento obligatorio */}
        <div className="space-y-1.5">
          <label
            htmlFor="review-consent"
            className="flex min-h-11 cursor-pointer touch-manipulation items-start gap-3 rounded-xl py-1 text-sm leading-relaxed text-slate-700"
          >
            <input
              ref={consentRef}
              id="review-consent"
              name="consentAccepted"
              type="checkbox"
              checked={consentAccepted}
              onChange={(event) => {
                setConsentAccepted(event.target.checked);
                if (errors.consentAccepted) {
                  setErrors((prev) => ({
                    ...prev,
                    consentAccepted: undefined,
                  }));
                }
              }}
              aria-invalid={Boolean(errors.consentAccepted)}
              aria-describedby={
                errors.consentAccepted ? "review-consent-err" : undefined
              }
              className="mt-1 h-5 w-5 shrink-0 rounded border-slate-300 accent-brand-600"
            />
            <span>
              Acepto que mi opinión y el nombre elegido se publiquen en el
              perfil de {invite.professional.fullName}, de acuerdo con la{" "}
              <Link
                href="/privacidad"
                rel="noreferrer"
                className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900"
              >
                Política de privacidad
              </Link>
              .
            </span>
          </label>
          {errors.consentAccepted && (
            <p
              id="review-consent-err"
              className="text-sm font-medium text-red-600"
            >
              {errors.consentAccepted}
            </p>
          )}
        </div>

        {/* 5. Aviso de transparencia y moderación */}
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-surface px-4 py-3 text-sm leading-relaxed text-slate-600">
          <Lock
            size={16}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-brand-600"
          />
          <p>
            El profesional no puede editar ni borrar tu opinión. Podrá
            responderla públicamente y, si se denuncia, podrá ser revisada por
            moderación.
          </p>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isPending}
          className="w-full touch-manipulation"
        >
          {isPending ? "Publicando opinión…" : "Enviar opinión"}
        </Button>
      </form>
    </Card>
  );
}

