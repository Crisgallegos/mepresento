import { Hammer, Lock, MapPin, MessageCircle, Wrench, Zap } from "lucide-react";
import { ProfessionalAvatar } from "@/components/profile/ProfessionalAvatar";
import { Badge } from "@/components/ui/Badge";
import { Stars } from "@/components/ui/Stars";
import { cn } from "@/lib/utils/cn";
import type { Professional } from "@/types";

const GALLERY_TILES = [
  { icon: Zap, className: "bg-brand-100 text-brand-700" },
  { icon: Wrench, className: "bg-amber-100 text-amber-700" },
  { icon: Hammer, className: "bg-emerald-100 text-emerald-700" },
] as const;

type Props = {
  profile: Professional;
  showGallery?: boolean;
  className?: string;
};

// Maqueta ilustrativa de un perfil público. Todo el contenido visual es decorativo
// (aria-hidden) y se describe en un figcaption accesible.
export function ProfilePhoneMockup({
  profile,
  showGallery = false,
  className,
}: Props) {
  const samples = profile.workSamples ?? [];

  return (
    <figure className={cn("w-full", className)}>
      <div
        aria-hidden="true"
        className="rounded-[2.5rem] bg-slate-900 p-2.5 shadow-[0_32px_64px_-24px_rgb(23_37_84/0.5)] ring-1 ring-slate-900/10"
      >
        <div className="relative overflow-hidden rounded-[2rem] bg-white">
          <div className="absolute left-1/2 top-2.5 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-slate-900" />

          <div className="flex items-center justify-between gap-2 bg-surface px-4 pb-3 pt-10">
            <span className="flex min-w-0 items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm text-slate-500 ring-1 ring-slate-200">
              <Lock size={12} className="shrink-0" />
              <span translate="no" className="truncate">
                mepresento.cl/p/{profile.slug}
              </span>
            </span>
            <Badge tone="neutral" className="shrink-0 px-2 py-0.5 text-xs">
              Ejemplo
            </Badge>
          </div>

          <div className="h-16 bg-linear-to-br from-brand-500 via-brand-600 to-brand-800" />

          <div className="-mt-8 space-y-4 px-5 pb-5">
            <div className="flex flex-col items-center text-center">
              <ProfessionalAvatar
                professional={profile}
                size="md"
                decorative
                className="ring-4 ring-white shadow-sm"
              />
              <p className="mt-2.5 w-full break-words text-balance text-lg font-bold leading-snug text-brand-950">
                {profile.fullName}
              </p>
              <p className="w-full break-words text-sm font-medium text-brand-700">
                {profile.category.name}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
              <span className="flex items-center gap-1 text-sm text-slate-500">
                <MapPin size={14} />
                {profile.commune.name}
              </span>
              <Stars
                rating={profile.ratingAverage}
                count={profile.reviewsCount}
                size={14}
              />
            </div>

            <p className="text-center text-sm leading-relaxed text-slate-600">
              {profile.bio}
            </p>

            <div className="flex flex-wrap justify-center gap-1.5">
              {profile.services.map((service) => (
                <span
                  key={service.id}
                  className="rounded-lg bg-surface px-2.5 py-1 text-sm font-medium text-slate-700 ring-1 ring-slate-200"
                >
                  {service.title}
                </span>
              ))}
            </div>

            {showGallery && samples.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-brand-950">
                  Trabajos realizados
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {samples.slice(0, 3).map((sample, index) => {
                    const tile = GALLERY_TILES[index % GALLERY_TILES.length];
                    const Icon = tile.icon;
                    return (
                      <div
                        key={sample.id}
                        className={cn(
                          "flex aspect-square items-center justify-center rounded-xl",
                          tile.className
                        )}
                      >
                        <Icon size={22} />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-sm font-semibold text-white">
              <MessageCircle size={16} />
              <span>Contactar por WhatsApp</span>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="sr-only">
        Maqueta de ejemplo del perfil de {profile.fullName},{" "}
        {profile.category.name} en {profile.commune.name}, con servicios,
        calificación y botón de contacto por WhatsApp.
      </figcaption>
    </figure>
  );
}
