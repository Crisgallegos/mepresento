import { MapPin, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils/cn";
import type { ReviewInvite } from "@/types";

export function InviteHeader({ invite }: { invite: ReviewInvite }) {
  const { professional } = invite;

  return (
    <div className="flex flex-col items-center border-b border-slate-100 pb-6 text-center">
      <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
        <Badge tone="success" className="px-3 py-1 text-sm">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>Opinión verificada por invitación</span>
        </Badge>
        {invite.isExample && <Badge tone="neutral">Ejemplo</Badge>}
      </div>

      {/* Avatar circular con iniciales (sin imágenes externas) */}
      <div
        aria-hidden="true"
        className={cn(
          "flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold shadow-xs ring-4 ring-brand-50",
          professional.avatarColorClass
        )}
      >
        {professional.initials}
      </div>

      <h1 className="mt-3.5 text-balance text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
        ¿Cómo fue tu experiencia con {professional.fullName}?
      </h1>

      <p className="mt-1.5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-slate-600">
        <span className="font-semibold text-brand-700">
          {professional.category.name}
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1">
          <MapPin size={14} aria-hidden="true" />
          <span>{professional.commune.name}</span>
        </span>
      </p>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">
        Tu opinión ayuda a otras personas a conocer cómo trabaja este
        profesional. Toma menos de un minuto.
      </p>
    </div>
  );
}

