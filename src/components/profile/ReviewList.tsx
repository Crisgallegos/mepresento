import { MessageSquare, ShieldCheck } from "lucide-react";
import { ReviewSummary } from "@/components/profile/ReviewSummary";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Stars } from "@/components/ui/Stars";
import type { Review } from "@/types";

const dateFormatter = new Intl.DateTimeFormat("es-CL", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatReviewDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  );
  return dateFormatter.format(date);
}

export function ReviewList({
  reviews,
  ratingAverage,
  professionalName,
}: {
  reviews: Review[];
  ratingAverage: number;
  professionalName: string;
}) {
  return (
    <section aria-labelledby="opiniones-heading">
      <Card className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="opiniones-heading"
            className="text-lg font-bold tracking-tight text-brand-950 sm:text-xl"
          >
            Opiniones de clientes
          </h2>
          {reviews.length > 0 && <Badge tone="neutral">Ejemplo</Badge>}
        </div>

        {reviews.length === 0 ? (
          <div className="mt-5 rounded-2xl border border-slate-100 bg-surface p-6 text-center sm:p-8">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-400 ring-1 ring-slate-200/80">
              <MessageSquare size={20} aria-hidden="true" />
            </span>
            <p className="mt-3 text-base font-semibold text-brand-950">
              Aún sin opiniones publicadas
            </p>
            <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-slate-600">
              Las opiniones aparecen aquí cuando los clientes de{" "}
              {professionalName} reciben un enlace personal tras un servicio.
            </p>
          </div>
        ) : (
          <div className="mt-5 space-y-6">
            <ReviewSummary reviews={reviews} average={ratingAverage} />

            <ul className="space-y-4">
              {reviews.map((review) => (
                <li
                  key={review.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Stars rating={review.rating} size={16} />
                    <span className="text-sm text-slate-500">
                      {formatReviewDate(review.createdAt)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <p className="break-words text-sm font-semibold text-brand-950">
                      {review.authorName}
                    </p>
                    {review.verifiedByInvitation && (
                      <Badge tone="success" className="px-2.5 py-0.5 text-sm">
                        <ShieldCheck size={14} aria-hidden="true" />
                        <span>Opinión verificada por invitación</span>
                      </Badge>
                    )}
                    {review.isExample && <Badge tone="neutral">Ejemplo</Badge>}
                  </div>

                  <p className="mt-3 break-words text-base leading-relaxed text-slate-700">
                    “{review.comment}”
                  </p>

                  {review.professionalReply && (
                    <div className="mt-4 rounded-xl border border-slate-100 bg-surface p-4">
                      <p className="text-sm font-semibold text-brand-950">
                        Respuesta del profesional
                      </p>
                      <p className="mt-1 break-words text-sm leading-relaxed text-slate-600">
                        {review.professionalReply}
                      </p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </section>
  );
}

