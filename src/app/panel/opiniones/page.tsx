import { Lightbulb } from "lucide-react";
import type { Metadata } from "next";
import { InviteGenerator } from "@/components/panel/reviews/InviteGenerator";
import { InviteList } from "@/components/panel/reviews/InviteList";
import { ReviewInboxList } from "@/components/panel/reviews/ReviewInboxList";
import { ReviewsSummary } from "@/components/panel/reviews/ReviewsSummary";
import { Card } from "@/components/ui/Card";
import { getRealPanelReviewsAndInvites } from "@/lib/data/panel-reviews-real";

export const metadata: Metadata = {
  title: "Opiniones",
};

export default async function PanelReviewsPage() {
  const { hasProfile, professionalName, reviews, invites } =
    await getRealPanelReviewsAndInvites();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
          Opiniones
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Revisa lo que opinan tus clientes, responde sus comentarios e invita a
          nuevos clientes cuando termines un trabajo.
        </p>
      </div>

      <ReviewsSummary reviews={reviews} />

      <InviteGenerator
        professionalName={professionalName}
        hasProfile={hasProfile}
      />

      <ReviewInboxList initialReviews={reviews} />

      <InviteList initialInvites={invites} />

      {/* Buenas prácticas en tono amable */}
      <Card className="border-brand-100 bg-brand-50/50 p-5">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-xs">
            <Lightbulb size={18} aria-hidden="true" />
          </span>
          <div className="space-y-1.5 text-sm text-brand-950">
            <h2 className="font-bold">
              Consejos para recibir opiniones que generen confianza
            </h2>
            <p className="leading-relaxed text-slate-700">
              Pide la opinión apenas termines el trabajo, cuando la experiencia
              está fresca. Para mantener la confianza de todos los perfiles en
              mepresento, las invitaciones deben enviarse solo a clientes reales
              y nunca a familiares ni a ti mismo.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
