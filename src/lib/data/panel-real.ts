import "server-only";
import { cache } from "react";
import { requireUser } from "@/lib/auth/session";
import { getRealCatalog, type RealCatalog } from "@/lib/data/catalog";
import {
  ALLOWED_MEDIA_MIME_TYPES,
  DEFAULT_MAX_IMAGE_SIZE_BYTES,
  getPublicMediaUrl,
} from "@/lib/storage/media";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizeSlug } from "@/lib/utils/slug";
import type {
  PanelGalleryItem,
  PlanLimits,
  Professional,
  Service,
  SocialLink,
  WeeklyScheduleDay,
} from "@/types";

export const DEFAULT_WEEKLY_SCHEDULE: WeeklyScheduleDay[] = [
  { day: "lunes", label: "Lunes", mode: "open", openTime: "09:00", closeTime: "18:00" },
  { day: "martes", label: "Martes", mode: "open", openTime: "09:00", closeTime: "18:00" },
  { day: "miercoles", label: "Miércoles", mode: "open", openTime: "09:00", closeTime: "18:00" },
  { day: "jueves", label: "Jueves", mode: "open", openTime: "09:00", closeTime: "18:00" },
  { day: "viernes", label: "Viernes", mode: "open", openTime: "09:00", closeTime: "18:00" },
  { day: "sabado", label: "Sábado", mode: "unspecified", openTime: "09:00", closeTime: "14:00" },
  { day: "domingo", label: "Domingo", mode: "closed", openTime: "09:00", closeTime: "14:00" },
];

export type RealProfileStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "hidden"
  | "suspended";

export interface RealPanelBundle {
  hasProfile: boolean;
  profileStatus: RealProfileStatus | null;
  professional: Professional;
  coverImageUrl: string;
  schedule: WeeklyScheduleDay[];
  services: Service[];
  gallery: PanelGalleryItem[];
  limits: PlanLimits;
  catalog: RealCatalog;
}

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function mimeTypesToExtensions(mimeTypes: string[]): string[] {
  const exts: string[] = [];
  for (const m of mimeTypes) {
    if (m === "image/jpeg") exts.push("JPG");
    else if (m === "image/png") exts.push("PNG");
    else if (m === "image/webp") exts.push("WebP");
  }
  return exts.length > 0 ? exts : ["JPG", "PNG", "WebP"];
}

function parseSchedule(raw: unknown): WeeklyScheduleDay[] {
  if (!Array.isArray(raw) || raw.length !== 7) {
    return DEFAULT_WEEKLY_SCHEDULE;
  }
  return raw as WeeklyScheduleDay[];
}

function parseSocialLinks(raw: unknown): SocialLink[] {
  if (!Array.isArray(raw)) return [];
  return raw as SocialLink[];
}

async function resolvePlanLimits(
  supabase: Awaited<ReturnType<typeof createServerSupabaseClient>>,
  professionalId: string | null
): Promise<PlanLimits> {
  const fallback: PlanLimits = {
    planName: "Plan Profesional",
    maxServices: 8,
    maxGalleryImages: 6,
    maxImageSizeBytes: DEFAULT_MAX_IMAGE_SIZE_BYTES,
    allowedImageTypes: [...ALLOWED_MEDIA_MIME_TYPES],
    allowedImageExtensions: ["JPG", "PNG", "WebP"],
    maxBioLength: 500,
  };

  if (professionalId) {
    const { data: sub } = await supabase
      .from("subscriptions")
      .select(
        "plan_version_id, plan_versions(name, max_services, max_gallery_images, max_image_size_bytes, allowed_image_types, max_bio_length)"
      )
      .eq("professional_id", professionalId)
      .in("status", ["trial", "active"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const pv = Array.isArray(sub?.plan_versions)
      ? sub?.plan_versions[0]
      : sub?.plan_versions;

    if (pv) {
      const allowed = Array.isArray(pv.allowed_image_types)
        ? pv.allowed_image_types
        : [...ALLOWED_MEDIA_MIME_TYPES];
      return {
        planName: pv.name,
        maxServices: pv.max_services,
        maxGalleryImages: pv.max_gallery_images,
        maxImageSizeBytes: pv.max_image_size_bytes,
        allowedImageTypes: allowed,
        allowedImageExtensions: mimeTypesToExtensions(allowed),
        maxBioLength: pv.max_bio_length,
      };
    }
  }

  // Respaldo: versión vigente del primer plan disponible en BD
  const { data: defaultPlan } = await supabase
    .from("plan_versions")
    .select(
      "name, max_services, max_gallery_images, max_image_size_bytes, allowed_image_types, max_bio_length, plans!inner(status, display_order)"
    )
    .eq("is_current_version", true)
    .eq("plans.status", "available")
    .limit(1)
    .maybeSingle();

  if (defaultPlan) {
    const allowed = Array.isArray(defaultPlan.allowed_image_types)
      ? defaultPlan.allowed_image_types
      : [...ALLOWED_MEDIA_MIME_TYPES];
    return {
      planName: defaultPlan.name,
      maxServices: defaultPlan.max_services,
      maxGalleryImages: defaultPlan.max_gallery_images,
      maxImageSizeBytes: defaultPlan.max_image_size_bytes,
      allowedImageTypes: allowed,
      allowedImageExtensions: mimeTypesToExtensions(allowed),
      maxBioLength: defaultPlan.max_bio_length,
    };
  }

  return fallback;
}

/**
 * Carga todo el contexto real del panel para el profesional autenticado.
 * Cacheado por petición con `react.cache()`.
 */
export const getRealPanelBundle = cache(async (): Promise<RealPanelBundle> => {
  const user = await requireUser("/panel");
  const supabase = await createServerSupabaseClient();

  const [catalog, profileRes] = await Promise.all([
    getRealCatalog(),
    supabase
      .from("professional_profiles")
      .select(
        "id, slug, display_name, avatar_storage_path, cover_tone, cover_storage_path, category_id, commune_id, headline, bio, years_experience, whatsapp_phone, public_email, social_links, weekly_schedule, opening_hours_note, status, is_sponsored, rating_average, reviews_count, created_at"
      )
      .eq("user_id", user.id)
      .is("deleted_at", null)
      .maybeSingle(),
  ]);

  const row = profileRes.data;
  const fallbackCategory = catalog.categories[0] ?? {
    id: "",
    slug: "oficios-del-hogar",
    name: "Oficios del hogar",
    specialties: [],
  };
  const fallbackCommune = catalog.communes[0] ?? {
    id: "",
    slug: "concepcion",
    name: "Concepción",
    regionSlug: "biobio",
    region: "Biobío",
  };

  if (!row) {
    const limits = await resolvePlanLimits(supabase, null);
    const fullName = user.fullName || "Tu perfil";
    const suggestedSlug = normalizeSlug(fullName) || "mi-perfil";

    return {
      hasProfile: false,
      profileStatus: null,
      coverImageUrl: "",
      schedule: DEFAULT_WEEKLY_SCHEDULE,
      services: [],
      gallery: [],
      limits,
      catalog,
      professional: {
        id: "",
        slug: suggestedSlug,
        fullName,
        initials: computeInitials(fullName),
        avatarColorClass: "bg-brand-600",
        coverTone: "brand",
        category: fallbackCategory,
        specialties: [],
        commune: fallbackCommune,
        city: fallbackCommune.name,
        headline: "",
        bio: "",
        whatsappPhone: "",
        email: user.email ?? "",
        socialLinks: [],
        ratingAverage: 0,
        reviewsCount: 0,
        services: [],
        isFeatured: false,
      },
    };
  }

  const [servicesRes, galleryRes, proSpecRes, limits] = await Promise.all([
    supabase
      .from("services")
      .select(
        "id, professional_id, title, description, reference_price_clp, price_note, display_order"
      )
      .eq("professional_id", row.id)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("gallery")
      .select(
        "id, professional_id, storage_path, title, description, alt_text, completed_at, display_order"
      )
      .eq("professional_id", row.id)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("professional_specialties")
      .select("specialty_id")
      .eq("professional_id", row.id),
    resolvePlanLimits(supabase, row.id),
  ]);

  const category =
    catalog.categories.find((c) => c.id === row.category_id) ??
    fallbackCategory;
  const commune =
    catalog.communes.find((c) => c.id === row.commune_id) ?? fallbackCommune;

  const selectedSpecIds = new Set(
    (proSpecRes.data ?? []).map((s) => s.specialty_id)
  );
  const selectedSpecialties = (category.specialties ?? []).filter((s) =>
    selectedSpecIds.has(s.id)
  );

  const services: Service[] = (servicesRes.data ?? []).map((s) => ({
    id: s.id,
    professionalId: s.professional_id,
    title: s.title,
    description: s.description ?? undefined,
    referencePriceClp: s.reference_price_clp ?? undefined,
    priceNote: s.price_note ?? undefined,
  }));

  const gallery: PanelGalleryItem[] = (galleryRes.data ?? []).map((g) => ({
    id: g.id,
    professionalId: g.professional_id,
    title: g.title ?? "Trabajo realizado",
    description: g.description ?? "",
    altText: g.alt_text,
    completedAt: g.completed_at ?? undefined,
    previewUrl: getPublicMediaUrl(g.storage_path) ?? undefined,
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
    specialties: selectedSpecialties,
    commune,
    city: commune.name,
    headline: row.headline ?? "",
    bio: row.bio ?? "",
    yearsExperience: row.years_experience ?? undefined,
    whatsappPhone: row.whatsapp_phone,
    email: row.public_email ?? "",
    openingHoursNote: row.opening_hours_note ?? undefined,
    socialLinks: parseSocialLinks(row.social_links),
    ratingAverage: Number(row.rating_average ?? 0),
    reviewsCount: Number(row.reviews_count ?? 0),
    services,
    createdAt: row.created_at?.slice(0, 10),
    isFeatured: false,
    isSponsored: Boolean(row.is_sponsored),
  };

  return {
    hasProfile: true,
    profileStatus: row.status as RealProfileStatus,
    professional,
    coverImageUrl: getPublicMediaUrl(row.cover_storage_path) ?? "",
    schedule: parseSchedule(row.weekly_schedule),
    services,
    gallery,
    limits,
    catalog,
  };
});
