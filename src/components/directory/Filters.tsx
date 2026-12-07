"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { buildDirectoryHref } from "@/lib/utils/directory-url";
import { cn } from "@/lib/utils/cn";
import type { Category, Commune, DirectoryFilters, Region } from "@/types";

type Props = {
  filters: DirectoryFilters;
  categories: Category[];
  regions: Region[];
  communes: Commune[];
  idPrefix?: string;
  onNavigate?: () => void;
};

export function Filters({
  filters,
  categories,
  regions,
  communes,
  idPrefix = "desktop",
  onNavigate,
}: Props) {
  const router = useRouter();

  const activeCategory = categories.find(
    (category) => category.slug === filters.categoria
  );
  const availableSpecialties = activeCategory?.specialties ?? [];
  const filteredCommunes = filters.region
    ? communes.filter((commune) => commune.regionSlug === filters.region)
    : communes;

  function pushFilterUpdate(overrides: Partial<DirectoryFilters>) {
    const href = buildDirectoryHref(
      filters,
      { ...overrides, pagina: 1 },
      { useCategoryRoute: Boolean(overrides.categoria ?? filters.categoria) }
    );
    router.push(href);
    onNavigate?.();
  }

  return (
    <div className="space-y-6">
      {/* Categorías como enlaces SEO reales hacia /profesionales/[categoria] */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-bold text-brand-950">Rubro u oficio</h3>
        <ul className="space-y-1">
          <li>
            <Link
              href={buildDirectoryHref(
                filters,
                { categoria: undefined, especialidad: undefined, pagina: 1 },
                { useCategoryRoute: false }
              )}
              onClick={onNavigate}
              className={cn(
                "flex min-h-11 touch-manipulation items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none",
                !filters.categoria
                  ? "bg-brand-50 font-semibold text-brand-800"
                  : "text-slate-700 hover:bg-slate-100/80 hover:text-brand-950"
              )}
            >
              <span>Todos los rubros</span>
            </Link>
          </li>
          {categories.map((category) => {
            const isActive = filters.categoria === category.slug;
            const href = buildDirectoryHref(
              filters,
              {
                categoria: category.slug,
                especialidad: isActive ? filters.especialidad : undefined,
                pagina: 1,
              },
              { useCategoryRoute: true }
            );

            return (
              <li key={category.id}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 touch-manipulation items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none",
                    isActive
                      ? "bg-brand-50 font-semibold text-brand-800"
                      : "text-slate-700 hover:bg-slate-100/80 hover:text-brand-950"
                  )}
                >
                  <span className="truncate">{category.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Especialidades dependientes de la categoría activa */}
      {availableSpecialties.length > 0 && (
        <div className="space-y-2.5 border-t border-slate-100 pt-5">
          <label
            htmlFor={`${idPrefix}-specialty-select`}
            className="block text-sm font-bold text-brand-950"
          >
            Especialidad
          </label>
          <select
            id={`${idPrefix}-specialty-select`}
            value={filters.especialidad ?? ""}
            onChange={(event) =>
              pushFilterUpdate({
                especialidad: event.target.value || undefined,
              })
            }
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-brand-600 [&>option]:bg-white [&>option]:text-slate-900"
          >
            <option value="">Todas las especialidades</option>
            {availableSpecialties.map((specialty) => (
              <option key={specialty.id} value={specialty.slug}>
                {specialty.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Región y Comuna */}
      <div className="space-y-4 border-t border-slate-100 pt-5">
        <div className="space-y-2">
          <label
            htmlFor={`${idPrefix}-region-select`}
            className="block text-sm font-bold text-brand-950"
          >
            Región
          </label>
          <select
            id={`${idPrefix}-region-select`}
            value={filters.region ?? ""}
            onChange={(event) => {
              const nextRegion = event.target.value || undefined;
              const currentCommuneObj = communes.find(
                (commune) => commune.slug === filters.comuna
              );
              const keepCommune =
                nextRegion && currentCommuneObj?.regionSlug !== nextRegion
                  ? undefined
                  : filters.comuna;

              pushFilterUpdate({
                region: nextRegion,
                comuna: keepCommune,
              });
            }}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-brand-600 [&>option]:bg-white [&>option]:text-slate-900"
          >
            <option value="">Todas las regiones</option>
            {regions.map((region) => (
              <option key={region.id} value={region.slug}>
                {region.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label
            htmlFor={`${idPrefix}-commune-select`}
            className="block text-sm font-bold text-brand-950"
          >
            Comuna
          </label>
          <select
            id={`${idPrefix}-commune-select`}
            value={filters.comuna ?? ""}
            onChange={(event) => {
              const nextCommuneSlug = event.target.value || undefined;
              const matchedCommune = communes.find(
                (commune) => commune.slug === nextCommuneSlug
              );
              pushFilterUpdate({
                comuna: nextCommuneSlug,
                region: matchedCommune
                  ? matchedCommune.regionSlug
                  : filters.region,
              });
            }}
            className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 focus:border-brand-600 [&>option]:bg-white [&>option]:text-slate-900"
          >
            <option value="">Todas las comunas</option>
            {filteredCommunes.map((commune) => (
              <option key={commune.id} value={commune.slug}>
                {commune.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
