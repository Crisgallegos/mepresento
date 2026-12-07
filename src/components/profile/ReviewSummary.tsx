import { Star } from "lucide-react";
import { Stars } from "@/components/ui/Stars";
import type { Review } from "@/types";

const RATING_LEVELS = [5, 4, 3, 2, 1] as const;

export function ReviewSummary({
  reviews,
  average,
}: {
  reviews: Review[];
  average: number;
}) {
  const total = reviews.length;
  if (total === 0) return null;

  const formattedAverage = average.toFixed(1).replace(".", ",");

  return (
    <div className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-100 bg-surface p-5 sm:grid-cols-12 sm:items-center">
      <div className="space-y-1.5 sm:col-span-5">
        <p className="text-4xl font-extrabold tracking-tight tabular-nums text-brand-950">
          {formattedAverage}
        </p>
        <Stars rating={average} size={18} />
        <p className="text-sm tabular-nums text-slate-600">
          Basado en {total} {total === 1 ? "opinión" : "opiniones"}
        </p>
      </div>

      <div className="space-y-2 sm:col-span-7">
        {RATING_LEVELS.map((stars) => {
          const count = reviews.filter(
            (review) => Math.round(review.rating) === stars
          ).length;
          const percentage = total > 0 ? Math.round((count / total) * 100) : 0;

          return (
            <div key={stars} className="flex items-center gap-3 text-sm">
              <span className="inline-flex w-9 shrink-0 items-center gap-1 font-medium tabular-nums text-slate-700">
                <span>{stars}</span>
                <Star
                  size={13}
                  aria-hidden="true"
                  fill="currentColor"
                  strokeWidth={0}
                  className="text-amber-400"
                />
              </span>

              <div
                role="progressbar"
                aria-label={`Opiniones con ${stars} ${stars === 1 ? "estrella" : "estrellas"}`}
                aria-valuenow={count}
                aria-valuemin={0}
                aria-valuemax={total}
                className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200/80"
              >
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <span className="w-7 shrink-0 text-right tabular-nums text-slate-500">
                {count}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

