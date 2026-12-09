import { MapPin } from "lucide-react";
import { ProfessionalAvatar } from "@/components/profile/ProfessionalAvatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { ShinyButtonLink } from "@/components/ui/shiny-button";
import { Stars } from "@/components/ui/Stars";
import { cn } from "@/lib/utils/cn";
import type { Professional } from "@/types";

const COVER_TONES: Record<NonNullable<Professional["coverTone"]>, string> = {
  brand: "from-brand-600 via-brand-700 to-brand-950",
  ocean: "from-brand-700 via-brand-800 to-brand-950",
  slate: "from-brand-800 via-brand-900 to-brand-950",
};

type Props = {
  professional: Professional;
  showExampleBadge?: boolean;
  showSponsoredBadge?: boolean;
};

export function ProfessionalCard({
  professional,
  showExampleBadge = Boolean(professional.isExample),
  showSponsoredBadge = false,
}: Props) {
  const coverGradient = COVER_TONES[professional.coverTone ?? "brand"];

  return (
    <Card
      className={cn(
        "flex h-full flex-col justify-between overflow-hidden",
        showSponsoredBadge && "border-amber-200/90 bg-amber-50/20"
      )}
    >
      <div>
        {/* Cabecera azul con degradado de marca hasta la mitad de la foto */}
        <div
          className={cn(
            "relative h-22 overflow-hidden bg-linear-to-br",
            coverGradient
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 320 120"
            fill="none"
            className="pointer-events-none absolute right-0 top-0 h-full w-auto text-white/[0.08]"
          >
            <circle cx="270" cy="18" r="46" stroke="currentColor" strokeWidth="10" />
            <circle cx="270" cy="18" r="82" stroke="currentColor" strokeWidth="10" />
          </svg>

          {(showSponsoredBadge || showExampleBadge) && (
            <div className="relative z-10 flex flex-wrap items-center justify-end gap-1.5 p-3">
              {showSponsoredBadge && (
                <Badge tone="sponsored">Patrocinado</Badge>
              )}
              {showExampleBadge && (
                <Badge
                  tone="neutral"
                  className="bg-white/90 text-brand-950 backdrop-blur-xs"
                >
                  Ejemplo
                </Badge>
              )}
            </div>
          )}
        </div>

        <div className="px-6">
          <div className="flex flex-col items-center text-center">
            <ProfessionalAvatar
              professional={professional}
              size="lg"
              className="relative z-10 -mt-10 shadow-sm ring-4 ring-white"
            />

            <h3 className="mt-3.5 w-full break-words text-balance text-lg font-bold leading-snug text-brand-950">
              {professional.fullName}
            </h3>

            <p className="mt-0.5 w-full break-words text-sm font-semibold text-brand-700">
              {professional.headline || professional.category.name}
            </p>

            {professional.headline &&
              professional.headline.toLowerCase() !==
                professional.category.name.toLowerCase() && (
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {professional.category.name}
                </p>
              )}

            <div className="mt-1.5 inline-flex max-w-full items-center gap-1.5 text-sm text-slate-500">
              <MapPin size={14} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{professional.commune.name}</span>
            </div>
          </div>

          <p className="mt-4 line-clamp-3 break-words text-center text-sm leading-relaxed text-slate-600">
            {professional.bio}
          </p>
        </div>
      </div>

      <div className="mt-5 px-6 pb-6">
        <div className="flex flex-col items-center space-y-4 border-t border-slate-100 pt-4">
          {professional.reviewsCount > 0 ? (
            <Stars
              rating={professional.ratingAverage}
              count={professional.reviewsCount}
            />
          ) : (
            <p className="text-sm text-slate-500">Aún sin opiniones</p>
          )}
          <ShinyButtonLink
            href={`/p/${professional.slug}`}
            size="md"
            className="w-full"
          >
            Ver perfil
          </ShinyButtonLink>
        </div>
      </div>
    </Card>
  );
}
