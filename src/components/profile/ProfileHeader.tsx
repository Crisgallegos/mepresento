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

  return (
    <Card className="overflow-hidden">
      {/* Portada con degradado de la paleta brand */}
      <div
        className={cn(
          "relative h-28 overflow-hidden bg-linear-to-br sm:h-36",
          coverGradient
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 400 160"
          fill="none"
          className="pointer-events-none absolute right-0 top-0 h-full w-auto text-white/[0.08]"
        >
          <circle cx="340" cy="20" r="60" stroke="currentColor" strokeWidth="12" />
          <circle cx="340" cy="20" r="105" stroke="currentColor" strokeWidth="12" />
          <circle cx="340" cy="20" r="150" stroke="currentColor" strokeWidth="12" />
        </svg>

        {professional.isExample && (
          <div className="absolute right-4 top-4">
            <Badge
              tone="neutral"
              className="bg-white/90 text-slate-800 backdrop-blur-xs"
            >
              Ejemplo
            </Badge>
          </div>
        )}
      </div>

      <div className="px-5 pb-6 text-center sm:px-8 sm:pb-8">
        <div className="-mt-12 flex justify-center sm:-mt-14">
          <ProfessionalAvatar
            professional={professional}
            size="xl"
            priority
            className="ring-4 ring-white shadow-md"
          />
        </div>

        <div className="mt-4 space-y-2">
          <h1 className="mx-auto max-w-3xl break-words text-balance text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
            {professional.fullName}
          </h1>

          <p className="text-base font-semibold text-brand-700">
            {professional.category.name}
          </p>

          <p className="mx-auto max-w-2xl break-words text-base leading-relaxed text-slate-600">
            {professional.headline}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 border-t border-slate-100 pt-4">
          <div className="flex min-w-0 items-center gap-1.5 text-sm text-slate-600">
            <MapPin
              size={16}
              aria-hidden="true"
              className="shrink-0 text-brand-600"
            />
            <span className="break-words">{locationText}</span>
          </div>

          <div className="flex items-center">
            {professional.reviewsCount > 0 ? (
              <Stars
                rating={professional.ratingAverage}
                count={professional.reviewsCount}
                size={17}
              />
            ) : (
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
                <Star
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-slate-300"
                />
                <span>Aún sin opiniones</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
