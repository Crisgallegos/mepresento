"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  Camera,
  Car,
  Cog,
  GraduationCap,
  Hammer,
  HardHat,
  HeartPulse,
  KeyRound,
  Laptop,
  MapPin,
  Paintbrush,
  Palette,
  PawPrint,
  Scale,
  Scissors,
  Search,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Trees,
  Truck,
  UtensilsCrossed,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Filters } from "@/components/directory/Filters";
import { Button, ButtonLink } from "@/components/ui/Button";
import { buildDirectoryHref } from "@/lib/utils/directory-url";
import { cn } from "@/lib/utils/cn";
import type { Category, Commune, DirectoryFilters, Region } from "@/types";

type Props = {
  filters: DirectoryFilters;
  categories: Category[];
  regions: Region[];
  communes: Commune[];
  useCategoryRoute?: boolean;
};

function encodeLocationValue(filters: DirectoryFilters): string {
  if (filters.comuna) return `commune:${filters.comuna}`;
  if (filters.region) return `region:${filters.region}`;
  return "";
}

const MAX_QUICK_CATEGORIES = 5;

function CategoryPillIcon({ slug, active }: { slug: string; active: boolean }) {
  const baseClass = "shrink-0";
  const color = (lightClass: string) => (active ? "text-white" : lightClass);

  switch (slug) {
    case "electricistas":
      return <Zap size={14} aria-hidden="true" className={cn(baseClass, color("text-amber-500"))} />;
    case "gasfiteres":
      return <Wrench size={14} aria-hidden="true" className={cn(baseClass, color("text-slate-600"))} />;
    case "maestros-de-construccion":
      return <HardHat size={14} aria-hidden="true" className={cn(baseClass, color("text-amber-600"))} />;
    case "tecnicos-y-mecanicos":
      return <Car size={14} aria-hidden="true" className={cn(baseClass, color("text-rose-500"))} />;
    case "disenadores":
      return <Palette size={14} aria-hidden="true" className={cn(baseClass, color("text-violet-600"))} />;
    case "carpinteria-y-muebleria":
      return <Hammer size={14} aria-hidden="true" className={cn(baseClass, color("text-amber-700"))} />;
    case "pintura-y-terminaciones":
      return <Paintbrush size={14} aria-hidden="true" className={cn(baseClass, color("text-sky-600"))} />;
    case "climatizacion-y-refrigeracion":
      return <Snowflake size={14} aria-hidden="true" className={cn(baseClass, color("text-cyan-600"))} />;
    case "jardineria-y-paisajismo":
      return <Trees size={14} aria-hidden="true" className={cn(baseClass, color("text-emerald-600"))} />;
    case "limpieza-y-mantencion":
      return <Sparkles size={14} aria-hidden="true" className={cn(baseClass, color("text-teal-600"))} />;
    case "fletes-y-mudanzas":
      return <Truck size={14} aria-hidden="true" className={cn(baseClass, color("text-orange-600"))} />;
    case "cerrajeria-y-seguridad":
      return <KeyRound size={14} aria-hidden="true" className={cn(baseClass, color("text-slate-700"))} />;
    case "tecnologia-y-soporte-ti":
      return <Laptop size={14} aria-hidden="true" className={cn(baseClass, color("text-brand-600"))} />;
    case "fotografia-y-video":
      return <Camera size={14} aria-hidden="true" className={cn(baseClass, color("text-indigo-600"))} />;
    case "belleza-y-estetica":
      return <Scissors size={14} aria-hidden="true" className={cn(baseClass, color("text-pink-600"))} />;
    case "salud-y-bienestar":
      return <HeartPulse size={14} aria-hidden="true" className={cn(baseClass, color("text-rose-600"))} />;
    case "clases-y-educacion":
      return <GraduationCap size={14} aria-hidden="true" className={cn(baseClass, color("text-brand-700"))} />;
    case "legal-y-contabilidad":
      return <Scale size={14} aria-hidden="true" className={cn(baseClass, color("text-slate-700"))} />;
    case "eventos-y-gastronomia":
      return <UtensilsCrossed size={14} aria-hidden="true" className={cn(baseClass, color("text-amber-600"))} />;
    case "mascotas-y-veterinaria":
      return <PawPrint size={14} aria-hidden="true" className={cn(baseClass, color("text-emerald-700"))} />;
    default:
      return <Cog size={14} aria-hidden="true" className={cn(baseClass, color("text-brand-600"))} />;
  }
}

export function SearchBar({
  filters,
  categories,
  regions,
  communes,
  useCategoryRoute = false,
}: Props) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showAllCategories, setShowAllCategories] = useState(false);

  const visibleCategories = (() => {
    if (showAllCategories || categories.length <= MAX_QUICK_CATEGORIES) {
      return categories;
    }
    const base = categories.slice(0, MAX_QUICK_CATEGORIES);
    if (
      filters.categoria &&
      !base.some((c) => c.slug === filters.categoria)
    ) {
      const active = categories.find((c) => c.slug === filters.categoria);
      if (active) return [...base, active];
    }
    return base;
  })();
  const hiddenCount = Math.max(0, categories.length - visibleCategories.length);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const filterTriggerRef = useRef<HTMLButtonElement>(null);

  const currentEncodedLocation = encodeLocationValue(filters);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (drawerOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [drawerOpen]);

  function resolveLocation(encoded: string): {
    region?: string;
    comuna?: string;
  } {
    if (!encoded) return { region: undefined, comuna: undefined };
    if (encoded.startsWith("region:")) {
      return { region: encoded.slice("region:".length), comuna: undefined };
    }
    if (encoded.startsWith("commune:")) {
      const communeSlug = encoded.slice("commune:".length);
      const matched = communes.find((c) => c.slug === communeSlug);
      return { region: matched?.regionSlug, comuna: communeSlug };
    }
    return { region: undefined, comuna: undefined };
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const rawQuery = String(formData.get("q") ?? "");
    const rawLocation = String(formData.get("ubicacion") ?? "");

    const { region, comuna } = resolveLocation(rawLocation);
    const trimmedQuery = rawQuery.trim() || undefined;

    const href = buildDirectoryHref(
      filters,
      {
        q: trimmedQuery,
        region,
        comuna,
        pagina: 1,
      },
      { useCategoryRoute }
    );
    router.push(href);
  }

  function handleDialogClose() {
    setDrawerOpen(false);
    filterTriggerRef.current?.focus();
  }

  const activeAdvancedCount = [
    filters.categoria,
    filters.especialidad,
    filters.region,
    filters.comuna,
  ].filter(Boolean).length;

  return (
    <div className="space-y-4">
      {/* Barra unificada de búsqueda elevada */}
      <form
        key={`${filters.q ?? ""}|${currentEncodedLocation}`}
        onSubmit={handleSubmit}
        role="search"
        aria-label="Buscar profesionales"
        className="w-full"
      >
        <div className="flex flex-col gap-2 rounded-2xl border border-slate-200/90 bg-white/95 p-2 shadow-xl shadow-brand-950/[0.08] backdrop-blur-md md:flex-row md:items-center">
          {/* Bloque unificado: búsqueda + ubicación */}
          <div className="flex flex-1 flex-col divide-y divide-slate-200/80 rounded-xl border border-slate-200/90 bg-white md:flex-row md:divide-x md:divide-y-0">
            {/* 1. Qué profesional o servicio buscas */}
            <div className="relative flex flex-1 items-center rounded-t-xl px-3.5 focus-within:z-10 focus-within:ring-2 focus-within:ring-inset focus-within:ring-brand-600 md:rounded-l-xl md:rounded-tr-none">
              <label htmlFor="directory-search-input" className="sr-only">
                ¿Qué profesional o servicio buscas?
              </label>
              <Briefcase
                size={18}
                aria-hidden="true"
                className="mr-2.5 shrink-0 text-slate-400"
              />
              <input
                id="directory-search-input"
                name="q"
                type="search"
                autoComplete="off"
                defaultValue={filters.q ?? ""}
                placeholder="¿Qué profesional o servicio buscas?…"
                className="h-12 w-full bg-transparent text-base text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {/* 2. Selector Región / Comuna */}
            <div className="relative flex items-center rounded-b-xl px-3.5 focus-within:z-10 focus-within:ring-2 focus-within:ring-inset focus-within:ring-brand-600 md:w-48 md:shrink-0 md:rounded-r-xl md:rounded-bl-none lg:w-52">
              <label htmlFor="directory-location-select" className="sr-only">
                Región o comuna
              </label>
              <MapPin
                size={18}
                aria-hidden="true"
                className="mr-2 shrink-0 text-slate-400"
              />
              <select
                id="directory-location-select"
                name="ubicacion"
                defaultValue={currentEncodedLocation}
                className="h-12 w-full cursor-pointer bg-white pr-1 text-base font-medium text-slate-700 focus:outline-none [&>optgroup]:bg-white [&>optgroup]:text-slate-900 [&>option]:bg-white [&>option]:text-slate-900"
              >
                <option value="">Región / Comuna</option>
                {regions.map((region) => {
                  const regionCommunes = communes.filter(
                    (c) => c.regionSlug === region.slug
                  );
                  return (
                    <optgroup key={region.id} label={region.name}>
                      <option value={`region:${region.slug}`}>
                        Toda {region.shortName}
                      </option>
                      {regionCommunes.map((commune) => (
                        <option key={commune.id} value={`commune:${commune.slug}`}>
                          {commune.name}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
          </div>

          {/* 3. Botón de filtros avanzados + botón Buscar */}
          <div className="flex items-center gap-2">
            <button
              ref={filterTriggerRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-expanded={drawerOpen}
              aria-controls="searchbar-filters-dialog"
              aria-label={
                activeAdvancedCount > 0
                  ? `Abrir filtros avanzados (${activeAdvancedCount} activos)`
                  : "Abrir filtros avanzados"
              }
              className="relative inline-flex h-12 min-w-12 shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 text-slate-600 shadow-2xs transition-colors hover:border-brand-300 hover:bg-brand-50/70 hover:text-brand-700 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 md:px-0 motion-reduce:transition-none"
            >
              <SlidersHorizontal size={18} aria-hidden="true" />
              <span className="text-sm font-semibold md:sr-only">Filtros</span>
              {activeAdvancedCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 text-xs font-bold tabular-nums text-white md:absolute md:-right-1.5 md:-top-1.5 md:h-5 md:min-w-5 md:px-1 md:text-[11px]">
                  {activeAdvancedCount}
                </span>
              )}
            </button>

            <button
              type="submit"
              className="inline-flex h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-base font-semibold text-white shadow-sm transition-[background-color,transform] duration-150 hover:bg-brand-700 active:scale-[0.98] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 md:flex-none md:px-6 motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              <Search size={17} aria-hidden="true" className="shrink-0" />
              <span>Buscar</span>
            </button>
          </div>
        </div>
      </form>

      {/* Accesos rápidos por rubro (estilo píldoras con ícono SVG) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-0.5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600">
          <Sparkles size={14} aria-hidden="true" className="text-slate-400" />
          <span>Rubros frecuentes:</span>
        </span>
        {visibleCategories.map((category) => {
          const isActive = filters.categoria === category.slug;
          const href = buildDirectoryHref(
            filters,
            {
              categoria: isActive ? undefined : category.slug,
              especialidad: undefined,
              pagina: 1,
            },
            { useCategoryRoute: !isActive }
          );

          return (
            <Link
              key={category.id}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium shadow-2xs transition-colors md:min-h-9 motion-reduce:transition-none",
                isActive
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-slate-200/90 bg-white/95 text-slate-800 hover:border-brand-300 hover:bg-brand-50/70 hover:text-brand-900"
              )}
            >
              <CategoryPillIcon slug={category.slug} active={isActive} />
              <span>{category.name}</span>
            </Link>
          );
        })}

        {categories.length > MAX_QUICK_CATEGORIES && (
          <button
            type="button"
            aria-expanded={showAllCategories}
            onClick={() => setShowAllCategories((prev) => !prev)}
            className="inline-flex min-h-11 cursor-pointer touch-manipulation items-center rounded-full border border-brand-200/80 bg-brand-100/80 px-3.5 py-1.5 text-sm font-semibold text-brand-700 transition-colors hover:border-brand-300 hover:bg-brand-100 md:min-h-9 motion-reduce:transition-none"
          >
            {showAllCategories ? "Ver menos" : `+${hiddenCount} más`}
          </button>
        )}
      </div>

      {/* Modal accesible de filtros avanzados */}
      <dialog
        id="searchbar-filters-dialog"
        ref={dialogRef}
        onClose={handleDialogClose}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setDrawerOpen(false);
          }
        }}
        aria-labelledby="searchbar-filters-title"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-xs"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
          <h2
            id="searchbar-filters-title"
            className="text-lg font-bold text-brand-950"
          >
            Filtros del directorio
          </h2>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Cerrar filtros"
            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 motion-reduce:transition-none"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          <Filters
            filters={filters}
            categories={categories}
            regions={regions}
            communes={communes}
            idPrefix="searchbar"
            onNavigate={() => setDrawerOpen(false)}
          />
        </div>

        <div className="sticky bottom-0 flex items-center gap-3 border-t border-slate-100 bg-white px-5 py-4">
          {activeAdvancedCount > 0 && (
            <ButtonLink
              href="/profesionales"
              variant="ghost"
              size="md"
              onClick={() => setDrawerOpen(false)}
              className="touch-manipulation"
            >
              Limpiar
            </ButtonLink>
          )}
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setDrawerOpen(false)}
            className="flex-1 touch-manipulation"
          >
            Ver resultados
          </Button>
        </div>
      </dialog>
    </div>
  );
}
