import { MapPin, Star } from "lucide-react";
import { ProfessionalAvatar } from "@/components/profile/ProfessionalAvatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Stars } from "@/components/ui/Stars";
import { cn } from "@/lib/utils/cn";
import type { Professional } from "@/types";

const COVER_TONES: Record<NonNullable<Professional["coverTone"]>, string> = {
  brand: "from-brand-600 via-brand-700 to-brand-950",
  ocean: "from-brand-700 via-brand-800 to-brand-950",
  slate: "from-brand-800 via-brand-900 to-brand-950",
};

export function ProfileHeader({
  professional,
}: {
  professional: Professional;
}) {
  const coverGradient = COVER_TONES[professional.coverTone ?? "brand"];
  const locationText =
    professional.city && professional.city !== professional.commune.name
      ? `${professional.commune.name}, ${professional.city} · ${professional.commune.region}`
      : `${professional.commune.name}, ${professional.commune.region}`;

  const primaryProfession =
    professional.headline?.trim() ||
    professional.specialties?.[0]?.name ||
    professional.category.name;

  const showSecondaryCategoryTag =
    primaryProfession.toLowerCase() !==
    professional.category.name.toLowerCase();

  return (
    <Card className="overflow-hidden">
      {/* Franja superior azul compacta con degradado de marca */}
      <div
        className={cn(
          "relative h-14 overflow-hidden bg-linear-to-r sm:h-16",
          coverGradient
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 400 120"
          fill="none"
          className="pointer-events-none absolute right-0 top-0 h-full w-auto text-white/[0.09]"
        >
          <circle cx="340" cy="12" r="52" stroke="currentColor" strokeWidth="10" />
          <circle cx="340" cy="12" r="92" stroke="currentColor" strokeWidth="10" />
          <circle cx="340" cy="12" r="132" stroke="currentColor" strokeWidth="10" />
        </svg>

        {professional.isExample && (
          <div className="absolute right-4 top-3">
            <Badge
              tone="neutral"
              className="bg-white/90 text-slate-800 backdrop-blur-xs"
            >
              Ejemplo
            </Badge>
          </div>
        )}
      </div>

      {/* Cuerpo horizontal de la ficha profesional (vertical ordenado en móvil) */}
      <div className="px-5 pb-6 sm:px-7 sm:pb-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
          {/* Fotografía circular alineada a la izquierda */}
          <div className="-mt-10 shrink-0 sm:-mt-11">
            <ProfessionalAvatar
              professional={professional}
              size="xl"
              priority
              className="ring-4 ring-white shadow-md"
            />
          </div>

          {/* Información principal a la derecha */}
          <div className="min-w-0 flex-1 space-y-3 sm:pt-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                <h1 className="break-words text-balance text-2xl font-bold tracking-tight text-brand-950 sm:text-[1.75rem] sm:leading-tight">
                  {professional.fullName}
                </h1>
                {showSecondaryCategoryTag && (
                  <Badge
                    tone="brand"
                    className="border border-brand-100 bg-brand-50 text-brand-700"
                  >
                    {professional.category.name}
                  </Badge>
                )}
              </div>

              <p className="break-words text-base font-semibold leading-snug text-brand-700 sm:text-[1.05rem]">
                {primaryProfession}
              </p>
            </div>

            {/* Ubicación y valoración */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-3">
              <div className="flex min-w-0 items-center gap-1.5 text-sm text-slate-600">
                <MapPin
                  size={15}
                  aria-hidden="true"
                  className="shrink-0 text-brand-600"
                />
                <span className="break-words">{locationText}</span>
              </div>

              <span
                aria-hidden="true"
                className="hidden h-3.5 w-px bg-slate-200 sm:inline-block"
              />

              <div className="flex items-center">
                {professional.reviewsCount > 0 ? (
                  <Stars
                    rating={professional.ratingAverage}
                    count={professional.reviewsCount}
                    size={16}
                  />
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                    <Star
                      size={15}
                      aria-hidden="true"
                      className="shrink-0 text-slate-300"
                    />
                    <span>Aún sin opiniones</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
