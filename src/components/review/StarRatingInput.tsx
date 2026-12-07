"use client";

import { Star } from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/utils/cn";

const RATING_LABELS: Record<number, string> = {
  1: "Muy mala",
  2: "Regular",
  3: "Buena",
  4: "Muy buena",
  5: "Excelente",
};

type Props = {
  value: number;
  onChange: (rating: number) => void;
  error?: string;
  firstButtonRef?: React.Ref<HTMLButtonElement>;
};

export function StarRatingInput({
  value,
  onChange,
  error,
  firstButtonRef,
}: Props) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function selectAndFocus(nextRating: number) {
    onChange(nextRating);
    buttonRefs.current[nextRating - 1]?.focus();
  }

  function handleKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    star: number
  ) {
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = star < 5 ? star + 1 : 1;
      selectAndFocus(next);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      const prev = star > 1 ? star - 1 : 5;
      selectAndFocus(prev);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectAndFocus(1);
    } else if (event.key === "End") {
      event.preventDefault();
      selectAndFocus(5);
    }
  }

  return (
    <fieldset className="space-y-2.5">
      <legend className="text-sm font-semibold text-brand-950">
        Calificación general <span className="text-red-600">*</span>
      </legend>

      <div
        role="radiogroup"
        aria-label="Calificación de 1 a 5 estrellas"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "review-rating-err" : "review-rating-hint"}
        className="flex items-center gap-1.5 sm:gap-2"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const isSelected = value === star;
          const isFilled = star <= value;
          const tabIndex = value === 0 ? (star === 1 ? 0 : -1) : isSelected ? 0 : -1;

          return (
            <button
              key={star}
              ref={(el) => {
                buttonRefs.current[star - 1] = el;
                if (star === 1 && firstButtonRef) {
                  if (typeof firstButtonRef === "function") {
                    firstButtonRef(el);
                  } else if ("current" in firstButtonRef) {
                    (
                      firstButtonRef as React.MutableRefObject<HTMLButtonElement | null>
                    ).current = el;
                  }
                }
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${star} ${star === 1 ? "estrella" : "estrellas"}: ${RATING_LABELS[star]}`}
              tabIndex={tabIndex}
              onClick={() => onChange(star)}
              onKeyDown={(event) => handleKeyDown(event, star)}
              className={cn(
                "inline-flex h-12 w-12 touch-manipulation items-center justify-center rounded-xl border transition-colors motion-reduce:transition-none",
                isFilled
                  ? "border-amber-300 bg-amber-50 text-amber-400"
                  : "border-slate-200 bg-white text-slate-300 active:bg-slate-50"
              )}
            >
              <Star
                size={26}
                aria-hidden="true"
                fill="currentColor"
                strokeWidth={1.5}
              />
            </button>
          );
        })}
      </div>

      <p
        id="review-rating-hint"
        aria-live="polite"
        className="text-sm text-slate-600"
      >
        {value > 0
          ? `${value} de 5 — ${RATING_LABELS[value]}`
          : "Toca una estrella o usa las flechas del teclado para calificar."}
      </p>

      {error && (
        <p id="review-rating-err" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  );
}

