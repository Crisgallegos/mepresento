import {
  MOCK_CATEGORIES_LIST,
  MOCK_COMMUNES_LIST,
  MOCK_REGIONS,
} from "@/lib/mock/locations";
import {
  MOCK_FEATURED_REVIEW,
  MOCK_GALLERY_ITEMS,
  MOCK_HERO_PROFILE,
  MOCK_PROFESSIONALS,
  MOCK_REVIEWS,
  MOCK_SERVICES,
} from "@/lib/mock/professionals";
import { DIRECTORY_PAGE_SIZE } from "@/lib/utils/directory-url";
import type {
  Category,
  Commune,
  DirectorySort,
  GalleryItem,
  PaginatedProfessionals,
  Professional,
  Region,
  Review,
  ReviewExample,
  SearchProfessionalsParams,
  Service,
} from "@/types";

const ALL_PROFILES: Professional[] = [...MOCK_PROFESSIONALS, MOCK_HERO_PROFILE];

// Parámetros del promedio bayesiano para orden por reputación (ver docs/decisiones.md)
const BAYESIAN_PRIOR_WEIGHT = 5;
const BAYESIAN_PRIOR_MEAN = 4.2;

function normalizeSearchText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function computeBayesianReputationScore(
  ratingAverage: number,
  reviewsCount: number
): number {
  if (reviewsCount <= 0) return -1;
  return (
    (reviewsCount * ratingAverage +
      BAYESIAN_PRIOR_WEIGHT * BAYESIAN_PRIOR_MEAN) /
    (reviewsCount + BAYESIAN_PRIOR_WEIGHT)
  );
}

function filterProfessionals(
  list: Professional[],
  params: Pick<
    SearchProfessionalsParams,
    "q" | "categorySlug" | "specialtySlug" | "regionSlug" | "communeSlug"
  >
): Professional[] {
  const normalizedQuery = params.q ? normalizeSearchText(params.q) : "";

  return list.filter((pro) => {
    if (params.categorySlug && pro.category.slug !== params.categorySlug) {
      return false;
    }

    if (
      params.specialtySlug &&
      !pro.specialties?.some((spec) => spec.slug === params.specialtySlug)
    ) {
      return false;
    }

    if (params.regionSlug && pro.commune.regionSlug !== params.regionSlug) {
      return false;
    }

    if (params.communeSlug && pro.commune.slug !== params.communeSlug) {
      return false;
    }

    if (normalizedQuery) {
      const searchableFields = [
        pro.fullName,
        pro.category.name,
        pro.commune.name,
        pro.city,
        pro.headline,
        pro.bio,
        ...(pro.specialties?.map((s) => s.name) ?? []),
        ...pro.services.map((s) => s.title),
      ]
        .map(normalizeSearchText)
        .join(" ");

      if (!searchableFields.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}

function sortProfessionals(
  list: Professional[],
  sort: DirectorySort
): Professional[] {
  const copy = [...list];

  if (sort === "nombre") {
    return copy.sort((a, b) => a.fullName.localeCompare(b.fullName, "es-CL"));
  }

  if (sort === "opiniones") {
    return copy.sort((a, b) => {
      if (b.reviewsCount !== a.reviewsCount) {
        return b.reviewsCount - a.reviewsCount;
      }
      if (b.ratingAverage !== a.ratingAverage) {
        return b.ratingAverage - a.ratingAverage;
      }
      return a.slug.localeCompare(b.slug);
    });
  }

  if (sort === "recientes") {
    return copy.sort((a, b) => {
      const dateA = a.createdAt ?? "";
      const dateB = b.createdAt ?? "";
      if (dateB !== dateA) return dateB.localeCompare(dateA);
      return a.slug.localeCompare(b.slug);
    });
  }

  // Default: "reputacion" — primero perfiles con opiniones por puntaje bayesiano;
  // después perfiles sin opiniones (visibles, pero nunca por encima de quienes tienen opiniones).
  return copy.sort((a, b) => {
    const aHasReviews = a.reviewsCount > 0;
    const bHasReviews = b.reviewsCount > 0;

    if (aHasReviews && !bHasReviews) return -1;
    if (!aHasReviews && bHasReviews) return 1;

    if (aHasReviews && bHasReviews) {
      const scoreA = computeBayesianReputationScore(
        a.ratingAverage,
        a.reviewsCount
      );
      const scoreB = computeBayesianReputationScore(
        b.ratingAverage,
        b.reviewsCount
      );
      if (Math.abs(scoreB - scoreA) > 1e-9) {
        return scoreB - scoreA;
      }
      if (b.reviewsCount !== a.reviewsCount) {
        return b.reviewsCount - a.reviewsCount;
      }
      return a.slug.localeCompare(b.slug);
    }

    const dateA = a.createdAt ?? "";
    const dateB = b.createdAt ?? "";
    if (dateB !== dateA) return dateB.localeCompare(dateA);
    return a.fullName.localeCompare(b.fullName, "es-CL");
  });
}

// En etapas futuras estas funciones consultarán Supabase en lugar del mock local.
export function getFeaturedProfessionals(): Professional[] {
  return MOCK_PROFESSIONALS.filter((professional) => professional.isFeatured).slice(
    0,
    3
  );
}

export function getHeroProfileExample(): Professional {
  return MOCK_HERO_PROFILE;
}

export function getFeaturedReviewExample(): ReviewExample {
  return MOCK_FEATURED_REVIEW;
}

export function getAllProfessionalSlugs(): string[] {
  return ALL_PROFILES.map((professional) => professional.slug);
}

export function getProfessionalBySlug(slug: string): Professional | null {
  return (
    ALL_PROFILES.find((professional) => professional.slug === slug) ?? null
  );
}

export function getServicesByProfessional(professionalId: string): Service[] {
  return MOCK_SERVICES.filter(
    (service) => service.professionalId === professionalId
  );
}

export function getGalleryByProfessional(
  professionalId: string
): GalleryItem[] {
  return MOCK_GALLERY_ITEMS.filter(
    (item) => item.professionalId === professionalId
  );
}

export function getReviewsByProfessional(professionalId: string): Review[] {
  return MOCK_REVIEWS.filter(
    (review) => review.professionalId === professionalId
  );
}

export function getCategories(): Category[] {
  return MOCK_CATEGORIES_LIST;
}

export function getCategoryBySlug(slug: string): Category | null {
  return MOCK_CATEGORIES_LIST.find((cat) => cat.slug === slug) ?? null;
}

export function getRegions(): Region[] {
  return MOCK_REGIONS;
}

export function getCommunesByRegion(regionSlug?: string): Commune[] {
  const list = regionSlug
    ? MOCK_COMMUNES_LIST.filter((commune) => commune.regionSlug === regionSlug)
    : MOCK_COMMUNES_LIST;
  return [...list].sort((a, b) => a.name.localeCompare(b.name, "es-CL"));
}

/**
 * Devuelve hasta 2 perfiles con promoción activa que coincidan con los filtros
 * de categoría y ubicación actuales. Se renderizan siempre en una franja separada
 * y nunca alteran el listado orgánico ni se presentan como mejor reputación.
 */
export function getSponsoredProfessionals(
  params: Pick<
    SearchProfessionalsParams,
    "q" | "categorySlug" | "specialtySlug" | "regionSlug" | "communeSlug"
  > = {}
): Professional[] {
  const sponsored = MOCK_PROFESSIONALS.filter((pro) => pro.isSponsored);
  return filterProfessionals(sponsored, params).slice(0, 2);
}

/**
 * Firma preparada para reemplazar por consulta paginada a Supabase (`count: 'exact'` + `.range()`).
 * El listado orgánico incluye a todos los profesionales que cumplen los filtros sin alterar
 * su orden por `isSponsored`.
 */
export function searchProfessionals(
  params: SearchProfessionalsParams = {}
): PaginatedProfessionals {
  const pageSize = params.pageSize ?? DIRECTORY_PAGE_SIZE;
  const sort = params.sort ?? "reputacion";

  const filtered = filterProfessionals(MOCK_PROFESSIONALS, params);
  const sorted = sortProfessionals(filtered, sort);

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, params.page ?? 1), totalPages);
  const start = (safePage - 1) * pageSize;
  const items = sorted.slice(start, start + pageSize);

  return {
    items,
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}
