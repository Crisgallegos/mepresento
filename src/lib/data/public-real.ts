import "server-only";
import { createHash } from "node:crypto";
import { getPublicMediaUrl } from "@/lib/storage/media";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import type {
  Category,
  Commune,
  GalleryItem,
  PaginatedProfessionals,
  Professional,
  Region,
  Review,
  ReviewInvite,
  SearchProfessionalsParams,
  Service,
  SocialLink,
  Specialty,
} from "@/types";

export function hashTokenSha256(rawToken: string): string {
  return createHash("sha256").update(rawToken.trim()).digest("hex");
}

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface PublicCatalogData {
  regions: Region[];
  communes: Commune[];
  categories: Category[];
}

export async function getPublicCatalog(): Promise<PublicCatalogData> {
  if (!isSupabaseConfigured()) {
    return { regions: [], communes: [], categories: [] };
  }

  const supabase = createPublicSupabaseClient();
  const [regionsRes, communesRes, categoriesRes, specialtiesRes] =
    await Promise.all([
      supabase
        .from("regions")
        .select("id, slug, name, short_name")
        .eq("is_active", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("communes")
        .select("id, slug, name, region_id")
        .eq("is_active", true)
        .order("name", { ascending: true }),
      supabase
        .from("categories")
        .select("id, slug, name, plural_name, description")
        .eq("is_active", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("specialties")
        .select("id, slug, name, category_id")
        .eq("is_active", true)
        .order("display_order", { ascending: true }),
    ]);

  const regions: Region[] = (regionsRes.data ?? []).map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    shortName: r.short_name,
  }));
  const regionById = new Map(regions.map((r) => [r.id, r]));

  const communes: Commune[] = (communesRes.data ?? []).flatMap((c) => {
    const region = regionById.get(c.region_id);
    if (!region) return [];
    return [
      {
        id: c.id,
        slug: c.slug,
        name: c.name,
        regionSlug: region.slug,
        region: region.shortName,
      },
    ];
  });

  const catSlugById = new Map(
    (categoriesRes.data ?? []).map((c) => [c.id, c.slug])
  );
  const specByCatId = new Map<string, Specialty[]>();
  for (const s of specialtiesRes.data ?? []) {
    const catSlug = catSlugById.get(s.category_id);
    if (!catSlug) continue;
    const list = specByCatId.get(s.category_id) ?? [];
    list.push({
      id: s.id,
      slug: s.slug,
      categorySlug: catSlug,
      name: s.name,
    });
    specByCatId.set(s.category_id, list);
  }

  const categories: Category[] = (categoriesRes.data ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    pluralName: c.plural_name ?? undefined,
    description: c.description ?? undefined,
    specialties: specByCatId.get(c.id) ?? [],
  }));

  return { regions, communes, categories };
}

export type PublicProfileLookup =
  | { kind: "not_found" }
  | { kind: "redirect"; toSlug: string }
  | {
      kind: "found";
      professional: Professional;
      services: Service[];
      gallery: GalleryItem[];
      reviews: Review[];
    };

export async function getPublicProfessionalBySlug(
  slug: string
): Promise<PublicProfileLookup> {
  if (!isSupabaseConfigured()) return { kind: "not_found" };

  const normalized = slug.trim().toLowerCase();
  const supabase = createPublicSupabaseClient();

  const { data: row } = await supabase
    .from("professional_profiles")
    .select(
      "id, slug, display_name, avatar_storage_path, cover_tone, category_id, commune_id, headline, bio, years_experience, whatsapp_phone, public_email, social_links, opening_hours_note, is_sponsored, rating_average, reviews_count, created_at"
    )
    .eq("slug", normalized)
    .eq("status", "published")
    .is("deleted_at", null)
    .maybeSingle();

  if (!row) {
    // Verificar si es un slug antiguo redirigido (301)
    const { data: redirectRow } = await supabase
      .from("professional_slug_redirects")
      .select("professional_id, professional_profiles(slug, status, deleted_at)")
      .eq("old_slug", normalized)
      .maybeSingle();

    const target = Array.isArray(redirectRow?.professional_profiles)
      ? redirectRow?.professional_profiles[0]
      : redirectRow?.professional_profiles;

    if (target && target.status === "published" && !target.deleted_at) {
      return { kind: "redirect", toSlug: target.slug };
    }

    return { kind: "not_found" };
  }

  const [catalog, servicesRes, galleryRes, reviewsRes, specsRes] =
    await Promise.all([
      getPublicCatalog(),
      supabase
        .from("services")
        .select(
          "id, professional_id, title, description, reference_price_clp, price_note"
        )
        .eq("professional_id", row.id)
        .order("display_order", { ascending: true }),
      supabase
        .from("gallery")
        .select(
          "id, professional_id, storage_path, title, description, alt_text, completed_at"
        )
        .eq("professional_id", row.id)
        .order("display_order", { ascending: true }),
      supabase
        .from("reviews")
        .select(
          "id, professional_id, author_public_name, rating, comment, verified_by_invitation, professional_reply, created_at"
        )
        .eq("professional_id", row.id)
        .in("status", ["published", "under_review"])
        .order("created_at", { ascending: false }),
      supabase
        .from("professional_specialties")
        .select("specialty_id")
        .eq("professional_id", row.id),
    ]);

  // Registrar visita diaria agregada (sin bloquear)
  void supabase.rpc("record_profile_metric", {
    p_professional_id: row.id,
    p_metric_type: "profile_view",
  });

  const category: Category = catalog.categories.find(
    (c) => c.id === row.category_id
  ) ?? {
    id: row.category_id,
    slug: "oficios-del-hogar",
    name: "Profesional",
    specialties: [],
  };
  const commune = catalog.communes.find((c) => c.id === row.commune_id) ?? {
    id: row.commune_id,
    slug: "chile",
    name: "Chile",
    regionSlug: "chile",
    region: "Chile",
  };

  const specIds = new Set((specsRes.data ?? []).map((s) => s.specialty_id));
  const specialties = (category.specialties ?? []).filter((s) =>
    specIds.has(s.id)
  );

  const services: Service[] = (servicesRes.data ?? []).map((s) => ({
    id: s.id,
    professionalId: s.professional_id,
    title: s.title,
    description: s.description ?? undefined,
    referencePriceClp: s.reference_price_clp ?? undefined,
    priceNote: s.price_note ?? undefined,
  }));

  const gallery: GalleryItem[] = (galleryRes.data ?? []).map((g) => ({
    id: g.id,
    professionalId: g.professional_id,
    title: g.title ?? "Trabajo realizado",
    description: g.description ?? "",
    completedAt: g.completed_at ?? undefined,
    illustration: "tablero",
    imageUrl: getPublicMediaUrl(g.storage_path) ?? undefined,
    altText: g.alt_text,
    isExample: false,
  }));

  const reviews: Review[] = (reviewsRes.data ?? []).map((r) => ({
    id: r.id,
    professionalId: r.professional_id,
    authorName: r.author_public_name,
    rating: r.rating,
    comment: r.comment ?? "",
    createdAt: r.created_at?.slice(0, 10) ?? "",
    verifiedByInvitation: Boolean(r.verified_by_invitation),
    professionalReply: r.professional_reply ?? undefined,
    isExample: false,
  }));

  const professional: Professional = {
    id: row.id,
    slug: row.slug,
    fullName: row.display_name,
    initials: computeInitials(row.display_name),
    avatarUrl: getPublicMediaUrl(row.avatar_storage_path) ?? undefined,
    avatarColorClass: "bg-brand-600",
    coverTone: (row.cover_tone as "brand" | "ocean" | "slate") ?? "brand",
    category,
    specialties,
    commune,
    city: commune.name,
    headline: row.headline ?? "",
    bio: row.bio ?? "",
    yearsExperience: row.years_experience ?? undefined,
    whatsappPhone: row.whatsapp_phone,
    email: row.public_email ?? undefined,
    openingHoursNote: row.opening_hours_note ?? undefined,
    socialLinks: Array.isArray(row.social_links)
      ? (row.social_links as SocialLink[])
      : [],
    ratingAverage: Number(row.rating_average ?? 0),
    reviewsCount: Number(row.reviews_count ?? 0),
    services,
    createdAt: row.created_at?.slice(0, 10),
    isFeatured: false,
    isSponsored: Boolean(row.is_sponsored),
    isExample: false,
  };

  return { kind: "found", professional, services, gallery, reviews };
}

/**
 * Busca profesionales publicados reales en Supabase.
 * Devuelve `null` si aún no hay perfiles reales publicados en la base de datos.
 */
export async function searchRealProfessionals(
  params: SearchProfessionalsParams = {}
): Promise<PaginatedProfessionals | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = createPublicSupabaseClient();
  const { count: totalPublished } = await supabase
    .from("professional_profiles")
    .select("id", { count: "exact", head: true })
    .eq("status", "published")
    .is("deleted_at", null);

  if (!totalPublished || totalPublished === 0) {
    return null;
  }

  const catalog = await getPublicCatalog();
  const categoryById = new Map(catalog.categories.map((c) => [c.id, c]));
  const communeById = new Map(catalog.communes.map((c) => [c.id, c]));

  let query = supabase
    .from("professional_profiles")
    .select(
      "id, slug, display_name, avatar_storage_path, cover_tone, category_id, commune_id, headline, bio, years_experience, whatsapp_phone, is_sponsored, rating_average, reviews_count, reputation_score, created_at"
    )
    .eq("status", "published")
    .is("deleted_at", null);

  if (params.categorySlug) {
    const cat = catalog.categories.find((c) => c.slug === params.categorySlug);
    if (cat) query = query.eq("category_id", cat.id);
    else return { items: [], total: 0, page: 1, pageSize: params.pageSize ?? 9, totalPages: 1 };
  }

  if (params.communeSlug) {
    const com = catalog.communes.find((c) => c.slug === params.communeSlug);
    if (com) query = query.eq("commune_id", com.id);
    else return { items: [], total: 0, page: 1, pageSize: params.pageSize ?? 9, totalPages: 1 };
  } else if (params.regionSlug) {
    const communeIds = catalog.communes
      .filter((c) => c.regionSlug === params.regionSlug)
      .map((c) => c.id);
    if (communeIds.length > 0) query = query.in("commune_id", communeIds);
    else return { items: [], total: 0, page: 1, pageSize: params.pageSize ?? 9, totalPages: 1 };
  }

  const q = params.q?.trim();
  if (q) {
    query = query.or(
      `display_name.ilike.%${q}%,headline.ilike.%${q}%,bio.ilike.%${q}%`
    );
  }

  const sort = params.sort ?? "reputacion";
  if (sort === "opiniones") {
    query = query.order("reviews_count", { ascending: false });
  } else if (sort === "recientes") {
    query = query.order("created_at", { ascending: false });
  } else if (sort === "nombre") {
    query = query.order("display_name", { ascending: true });
  } else {
    query = query.order("reputation_score", { ascending: false });
  }

  const { data: rows } = await query;
  const allItems: Professional[] = (rows ?? []).map((row) => {
    const category = categoryById.get(row.category_id) ?? {
      id: row.category_id,
      slug: "oficios-del-hogar",
      name: "Profesional",
    };
    const commune = communeById.get(row.commune_id) ?? {
      id: row.commune_id,
      slug: "chile",
      name: "Chile",
      regionSlug: "chile",
      region: "Chile",
    };

    return {
      id: row.id,
      slug: row.slug,
      fullName: row.display_name,
      initials: computeInitials(row.display_name),
      avatarUrl: getPublicMediaUrl(row.avatar_storage_path) ?? undefined,
      avatarColorClass: "bg-brand-600",
      coverTone: (row.cover_tone as "brand" | "ocean" | "slate") ?? "brand",
      category,
      commune,
      city: commune.name,
      headline: row.headline ?? "",
      bio: row.bio ?? "",
      yearsExperience: row.years_experience ?? undefined,
      whatsappPhone: row.whatsapp_phone,
      ratingAverage: Number(row.rating_average ?? 0),
      reviewsCount: Number(row.reviews_count ?? 0),
      services: [],
      createdAt: row.created_at?.slice(0, 10),
      isFeatured: false,
      isSponsored: Boolean(row.is_sponsored),
      isExample: false,
    };
  });

  const pageSize = Math.max(1, params.pageSize ?? 9);
  const total = allItems.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, params.page ?? 1), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: allItems.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

/**
 * Busca una invitación real a opinar por su token en claro (calcula SHA-256 en servidor).
 */
export async function getPublicReviewInviteByToken(
  rawToken: string
): Promise<ReviewInvite | null> {
  if (!isSupabaseConfigured() || !rawToken.trim()) return null;

  const supabase = createPublicSupabaseClient();
  const tokenHash = hashTokenSha256(rawToken);
  const { data } = await supabase.rpc("get_review_invite_by_hash", {
    p_token_hash: tokenHash,
  });

  const row = Array.isArray(data) ? data[0] : null;
  if (!row) return null;

  return {
    token: rawToken,
    status: row.invite_status as ReviewInvite["status"],
    professional: {
      id: row.professional_id,
      slug: row.professional_slug,
      fullName: row.professional_name,
      initials: computeInitials(row.professional_name),
      avatarColorClass: "bg-brand-600",
      category: {
        id: "",
        slug: "",
        name: row.category_name,
      },
      commune: {
        id: "",
        slug: "",
        name: "",
        regionSlug: "",
        region: "",
      },
    },
    expiresAt: row.expires_at ?? "",
    maxUses: 1,
    usedCount: row.invite_status === "used" ? 1 : 0,
    isExample: false,
  };
}

export async function resolvePublicNfcCard(code: string): Promise<{
  cardStatus: string | null;
  professionalSlug: string | null;
  professionalId: string | null;
}> {
  if (!isSupabaseConfigured() || !code.trim()) {
    return { cardStatus: null, professionalSlug: null, professionalId: null };
  }

  const supabase = createPublicSupabaseClient();
  const { data } = await supabase.rpc("resolve_nfc_card", {
    p_public_code: code.trim(),
  });

  const row = Array.isArray(data) ? data[0] : null;
  if (!row) {
    return { cardStatus: null, professionalSlug: null, professionalId: null };
  }

  if (row.professional_id && row.professional_slug) {
    void supabase.rpc("record_profile_metric", {
      p_professional_id: row.professional_id,
      p_metric_type: "card_or_qr_scan",
    });
  }

  return {
    cardStatus: row.card_status ?? null,
    professionalSlug: row.professional_slug ?? null,
    professionalId: row.professional_id ?? null,
  };
}
