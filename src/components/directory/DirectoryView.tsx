import Image from "next/image";
import { Sparkles } from "lucide-react";
import { ActiveFilters } from "@/components/directory/ActiveFilters";
import { DirectoryHeroCollage } from "@/components/directory/DirectoryHeroCollage";
import { EmptyResults } from "@/components/directory/EmptyResults";
import { Pagination } from "@/components/directory/Pagination";
import { ResultsList } from "@/components/directory/ResultsList";
import { SearchBar } from "@/components/directory/SearchBar";
import { SortSelect } from "@/components/directory/SortSelect";
import { SponsoredStrip } from "@/components/directory/SponsoredStrip";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  getCategories,
  getCommunesByRegion,
  getRegions,
  getSponsoredProfessionals,
  searchProfessionals,
} from "@/lib/data/professionals";
import {
  getPublicCatalog,
  searchRealProfessionals,
} from "@/lib/data/public-real";
import {
  buildDirectoryHref,
  DIRECTORY_PAGE_SIZE,
} from "@/lib/utils/directory-url";
import type { Category, DirectoryFilters } from "@/types";

export function DirectorySkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando directorio de profesionales…"
      className="bg-surface"
    >
      <div className="border-b border-slate-200/80 bg-white py-10">
        <div className="mx-auto max-w-6xl space-y-4 px-4 sm:px-6 lg:px-8">
          <div className="h-5 w-40 rounded-lg bg-slate-100" />
          <div className="h-9 w-80 max-w-full rounded-xl bg-slate-200/80" />
          <div className="h-12 w-full rounded-xl bg-slate-100" />
        </div>
      </div>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Card key={i} className="h-64 p-6" />
          ))}
        </div>
      </div>
    </div>
  );
}

type Props = {
  rawFilters: DirectoryFilters;
  routeCategory?: Category;
};

export async function DirectoryView({ rawFilters, routeCategory }: Props) {
  const realResult = await searchRealProfessionals({
    q: rawFilters.q,
    categorySlug: routeCategory?.slug ?? rawFilters.categoria,
    specialtySlug: rawFilters.especialidad,
    regionSlug: rawFilters.region,
    communeSlug: rawFilters.comuna,
    sort: rawFilters.orden,
    page: rawFilters.pagina,
    pageSize: DIRECTORY_PAGE_SIZE,
  });

  const usingRealData = realResult !== null;
  const realCatalog = usingRealData ? await getPublicCatalog() : null;

  const categories =
    realCatalog && realCatalog.categories.length > 0
      ? realCatalog.categories
      : getCategories();
  const regions =
    realCatalog && realCatalog.regions.length > 0
      ? realCatalog.regions
      : getRegions();
  const allCommunes =
    realCatalog && realCatalog.communes.length > 0
      ? realCatalog.communes
      : getCommunesByRegion();

  const activeCategory =
    routeCategory ??
    categories.find((category) => category.slug === rawFilters.categoria);

  const validSpecialtySlug = activeCategory?.specialties?.some(
    (s) => s.slug === rawFilters.especialidad
  )
    ? rawFilters.especialidad
    : undefined;

  const validRegion = regions.find((r) => r.slug === rawFilters.region);
  const matchedCommune = allCommunes.find((c) => c.slug === rawFilters.comuna);
  const validCommuneSlug =
    matchedCommune &&
    (!validRegion || matchedCommune.regionSlug === validRegion.slug)
      ? matchedCommune.slug
      : undefined;

  const normalizedFilters: DirectoryFilters = {
    q: rawFilters.q,
    categoria: activeCategory?.slug,
    especialidad: validSpecialtySlug,
    region: validRegion?.slug ?? matchedCommune?.regionSlug,
    comuna: validCommuneSlug,
    orden: rawFilters.orden,
    pagina: rawFilters.pagina,
  };

  const useCategoryRoute = Boolean(routeCategory);

  const result =
    realResult ??
    searchProfessionals({
      q: normalizedFilters.q,
      categorySlug: normalizedFilters.categoria,
      specialtySlug: normalizedFilters.especialidad,
      regionSlug: normalizedFilters.region,
      communeSlug: normalizedFilters.comuna,
      sort: normalizedFilters.orden,
      page: normalizedFilters.pagina,
      pageSize: DIRECTORY_PAGE_SIZE,
    });

  // Los patrocinados solo se muestran en la primera página y en su propia franja separada.
  const sponsored =
    result.page === 1
      ? usingRealData
        ? result.items.filter((item) => item.isSponsored)
        : getSponsoredProfessionals({
            q: normalizedFilters.q,
            categorySlug: normalizedFilters.categoria,
            specialtySlug: normalizedFilters.especialidad,
            regionSlug: normalizedFilters.region,
            communeSlug: normalizedFilters.comuna,
          })
      : [];

  const rangeStart =
    result.total === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const rangeEnd = Math.min(result.page * result.pageSize, result.total);

  const headingTitle = activeCategory
    ? (activeCategory.pluralName ?? activeCategory.name)
    : "Directorio de profesionales";

  const headingDescription = activeCategory?.description
    ? activeCategory.description
    : "Busca trabajadores independientes por oficio, especialidad y comuna, y contáctalos directo a su WhatsApp.";

  const resetCategoryHref = buildDirectoryHref(
    {
      categoria: routeCategory?.slug,
      orden: normalizedFilters.orden,
      pagina: 1,
    },
    {},
    { useCategoryRoute }
  );

  return (
    <div className="bg-surface">
      {/* Encabezado y buscador con fondo editorial y franja azul derecha */}
      <section
        aria-labelledby="directorio-heading"
        className="relative overflow-hidden border-b border-slate-200/80 bg-white py-9 sm:py-11 lg:py-14"
      >
        {/* Capa 1: imagen de ambiente sutil desenfocada que se funde a blanco hacia la izquierda */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <Image
            src="/images/hero-buscando-profesional.webp"
            alt=""
            fill
            sizes="100vw"
            priority
            className="scale-105 object-cover object-center opacity-[0.14] blur-[3px]"
          />
          <div className="absolute inset-0 bg-linear-to-r from-white via-white/90 to-white/60" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-white/90 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-8">
            <div className="space-y-6 lg:col-span-7">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200/80 bg-brand-50/90 px-3 py-1 text-xs font-semibold text-brand-700 shadow-2xs">
                    <Sparkles size={13} aria-hidden="true" />
                    <span>
                      {routeCategory
                        ? "Categoría del directorio"
                        : "Búsqueda abierta"}
                    </span>
                  </span>
                  {!usingRealData && <Badge tone="neutral">Datos de ejemplo</Badge>}
                </div>
                <h1
                  id="directorio-heading"
                  className="text-balance text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl lg:text-[2.55rem] lg:leading-[1.12]"
                >
                  {headingTitle}
                </h1>
                <p className="max-w-xl text-pretty text-base leading-relaxed text-slate-600">
                  {headingDescription}
                </p>
              </div>

              <SearchBar
                filters={normalizedFilters}
                categories={categories}
                regions={regions}
                communes={allCommunes}
                useCategoryRoute={useCategoryRoute}
              />
            </div>

            <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
              <DirectoryHeroCollage />
            </div>
          </div>
        </div>
      </section>

      {/* Cuerpo del directorio a ancho completo */}
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm tabular-nums text-slate-600">
            {result.total === 0 ? (
              "Sin resultados para estos filtros"
            ) : (
              <>
                Mostrando{" "}
                <span className="font-semibold text-brand-950">
                  {rangeStart}–{rangeEnd}
                </span>{" "}
                de{" "}
                <span className="font-semibold text-brand-950">
                  {result.total}
                </span>{" "}
                {result.total === 1 ? "perfil" : "perfiles"}
              </>
            )}
          </p>

          <SortSelect
            filters={normalizedFilters}
            useCategoryRoute={useCategoryRoute}
          />
        </div>

        <ActiveFilters
          filters={normalizedFilters}
          categories={categories}
          regions={regions}
          communes={allCommunes}
          useCategoryRoute={useCategoryRoute}
        />

        {/* Franja separada de patrocinados (nunca mezclada con resultados orgánicos) */}
        {sponsored.length > 0 && <SponsoredStrip professionals={sponsored} />}

        {/* Listado orgánico */}
        <section
          aria-labelledby="resultados-organicos-heading"
          className="space-y-6"
        >
          <h2
            id="resultados-organicos-heading"
            className={
              sponsored.length > 0
                ? "text-base font-bold text-brand-950"
                : "sr-only"
            }
          >
            Todos los resultados
          </h2>

          {result.items.length === 0 ? (
            <EmptyResults resetHref={resetCategoryHref} />
          ) : (
            <>
              <ResultsList professionals={result.items} />
              <Pagination
                filters={normalizedFilters}
                currentPage={result.page}
                totalPages={result.totalPages}
                useCategoryRoute={useCategoryRoute}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

