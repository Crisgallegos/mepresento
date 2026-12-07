import { ProfessionalCard } from "@/components/profile/ProfessionalCard";
import { Badge } from "@/components/ui/Badge";
import type { Professional } from "@/types";

export function SponsoredStrip({
  professionals,
}: {
  professionals: Professional[];
}) {
  if (professionals.length === 0) return null;

  return (
    <section
      aria-labelledby="espacio-patrocinado-heading"
      className="rounded-3xl border border-amber-200/80 bg-amber-50/40 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Badge tone="sponsored" className="px-3 py-1 text-sm">
            Patrocinado
          </Badge>
          <h2
            id="espacio-patrocinado-heading"
            className="text-sm font-semibold text-brand-950"
          >
            Perfiles destacados comercialmente
          </h2>
        </div>
        <p className="text-sm text-slate-600">
          Visibilidad pagada. No altera las calificaciones ni el orden del
          directorio.
        </p>
      </div>

      <ul className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {professionals.map((professional) => (
          <li key={`sponsored-${professional.id}`}>
            <ProfessionalCard
              professional={professional}
              showSponsoredBadge
              showExampleBadge
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

