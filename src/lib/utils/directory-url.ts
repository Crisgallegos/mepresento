import type { DirectoryFilters, DirectorySort } from "@/types";

export const DIRECTORY_PAGE_SIZE = 12;

const VALID_SORTS: ReadonlyArray<DirectorySort> = [
  "reputacion",
  "opiniones",
  "recientes",
  "nombre",
];

type RawSearchParams = Record<string, string | string[] | undefined>;

function firstString(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (Array.isArray(value) && value.length > 0) {
    const trimmed = value[0]?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  }
  return undefined;
}

export function parseDirectorySearchParams(
  raw: RawSearchParams,
  forcedCategorySlug?: string
): DirectoryFilters {
  const q = firstString(raw.q);
  const categoria = forcedCategorySlug ?? firstString(raw.categoria);
  const especialidad = firstString(raw.especialidad);
  const region = firstString(raw.region);
  const comuna = firstString(raw.comuna);

  const rawSort = firstString(raw.orden);
  const orden: DirectorySort = VALID_SORTS.includes(rawSort as DirectorySort)
    ? (rawSort as DirectorySort)
    : "reputacion";

  const rawPage = Number.parseInt(firstString(raw.pagina) ?? "1", 10);
  const pagina = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;

  return {
    q,
    categoria,
    especialidad,
    region,
    comuna,
    orden,
    pagina,
  };
}

/**
 * Construye una URL limpia y canónica para el directorio preservando los filtros activos.
 * Si `categoryRouteSlug` está presente, usa `/profesionales/[categoria]` y omite `categoria` de la query.
 */
export function buildDirectoryHref(
  current: DirectoryFilters,
  overrides: Partial<DirectoryFilters>,
  options?: { useCategoryRoute?: boolean }
): string {
  const merged: DirectoryFilters = {
    ...current,
    ...overrides,
  };

  const useCategoryRoute = options?.useCategoryRoute ?? false;
  const basePath =
    useCategoryRoute && merged.categoria
      ? `/profesionales/${merged.categoria}`
      : "/profesionales";

  const params = new URLSearchParams();

  if (merged.q) params.set("q", merged.q);
  if (!useCategoryRoute && merged.categoria) {
    params.set("categoria", merged.categoria);
  }
  if (merged.especialidad) params.set("especialidad", merged.especialidad);
  if (merged.region) params.set("region", merged.region);
  if (merged.comuna) params.set("comuna", merged.comuna);
  if (merged.orden && merged.orden !== "reputacion") {
    params.set("orden", merged.orden);
  }
  if (merged.pagina && merged.pagina > 1) {
    params.set("pagina", String(merged.pagina));
  }

  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

