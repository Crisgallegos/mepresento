import { MessageSquare } from "lucide-react";
import { ReviewSummary } from "@/components/profile/ReviewSummary";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { PanelReview } from "@/types";

export function ReviewsSummary({ reviews }: { reviews: PanelReview[] }) {
  if (reviews.length === 0) {
    return (
      <Card className="p-6 text-center">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <MessageSquare size={22} aria-hidden="true" />
        </span>
        <h2 className="mt-3 text-lg font-bold text-brand-950">
          Aún no recibes opiniones
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
          Cuando termines un trabajo, envía un enlace de invitación a tu cliente
          para que pueda calificar su experiencia.
        </p>
      </Card>
    );
  }

  const average =
    reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;

  return (
    <Card className="space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-brand-950">
          Resumen de calificaciones
        </h2>
        <Badge tone="neutral">Datos de ejemplo</Badge>
      </div>
      <ReviewSummary reviews={reviews} average={average} />
    </Card>
  );
}

