import Link from "next/link";
import { X } from "lucide-react";
import { buildDirectoryHref } from "@/lib/utils/directory-url";
import type { Category, Commune, DirectoryFilters, Region } from "@/types";

type Props = {
  filters: DirectoryFilters;
  categories: Category[];
  regions: Region[];
  communes: Commune[];
  useCategoryRoute?: boolean;
};

type Chip = {
  key: string;
  label: string;
  removeHref: string;
};

export function ActiveFilters({
  filters,
  categories,
  regions,
  communes,
  useCategoryRoute = false,
}: Props) {
  const chips: Chip[] = [];

  const activeCategory = categories.find((c) => c.slug === filters.categoria);
  const activeSpecialty = activeCategory?.specialties?.find(
    (s) => s.slug === filters.especialidad
  );
  const activeRegion = regions.find((r) => r.slug === filters.region);
  const activeCommune = communes.find((c) => c.slug === filters.comuna);

  if (filters.q) {
    chips.push({
      key: "q",
      label: `Búsqueda: “${filters.q}”`,
      removeHref: buildDirectoryHref(
        filters,
        { q: undefined, pagina: 1 },
        { useCategoryRoute }
      ),
    });
  }

  if (activeCategory) {
    chips.push({
      key: "categoria",
      label: activeCategory.name,
      removeHref: buildDirectoryHref(
        filters,
        { categoria: undefined, especialidad: undefined, pagina: 1 },
        { useCategoryRoute: false }
      ),
    });
  }

  if (activeSpecialty) {
    chips.push({
      key: "especialidad",
      label: activeSpecialty.name,
      removeHref: buildDirectoryHref(
        filters,
        { especialidad: undefined, pagina: 1 },
        { useCategoryRoute }
      ),
    });
  }

  if (activeRegion) {
    chips.push({
      key: "region",
      label: activeRegion.shortName,
      removeHref: buildDirectoryHref(
        filters,
        {
          region: undefined,
          comuna:
            activeCommune?.regionSlug === activeRegion.slug
              ? undefined
              : filters.comuna,
          pagina: 1,
        },
        { useCategoryRoute }
      ),
    });
  }

  if (activeCommune) {
    chips.push({
      key: "comuna",
      label: activeCommune.name,
      removeHref: buildDirectoryHref(
        filters,
        { comuna: undefined, pagina: 1 },
        { useCategoryRoute }
      ),
    });
  }

  if (chips.length === 0) return null;

  const clearAllHref = buildDirectoryHref(
    { orden: filters.orden, pagina: 1 },
    {},
    { useCategoryRoute: false }
  );

  return (
    <div
      aria-label="Filtros aplicados"
      className="flex flex-wrap items-center gap-2"
    >
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={chip.removeHref}
          aria-label={`Quitar filtro ${chip.label}`}
          className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50/80 px-3.5 py-1.5 text-sm font-medium text-brand-900 transition-colors hover:border-brand-300 hover:bg-brand-100/70 motion-reduce:transition-none"
        >
          <span className="max-w-[220px] truncate">{chip.label}</span>
          <X size={14} aria-hidden="true" className="shrink-0 text-brand-700" />
        </Link>
      ))}

      {chips.length > 1 && (
        <Link
          href={clearAllHref}
          className="inline-flex min-h-11 touch-manipulation items-center rounded-full px-3 py-1.5 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 motion-reduce:transition-none"
        >
          Limpiar todo
        </Link>
      )}
    </div>
  );
}
