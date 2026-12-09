"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/session";
import { getRealPanelBundle } from "@/lib/data/panel-real";
import {
  buildMediaStoragePath,
  getPublicMediaUrl,
  isAllowedMediaMimeType,
  PROFESSIONAL_MEDIA_BUCKET,
} from "@/lib/storage/media";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizeSlug } from "@/lib/utils/slug";
import {
  type GalleryItemFormValues,
  normalizeChileanWhatsapp,
  type ServiceFormValues,
  validateGalleryItemForm,
  validateProfileForm,
  validateServiceForm,
} from "@/lib/validation/panel";
import type {
  PanelGalleryItem,
  ProfileFormValues,
  Service,
  SocialLink,
  SocialPlatform,
} from "@/types";

export type PanelActionResult<T = undefined> =
  | { status: "ok"; message: string; data?: T }
  | { status: "error"; message: string; fieldErrors?: Record<string, string> };

const SPAM_KEYWORDS = [
  "casino",
  "apuestas",
  "cripto",
  "forex",
  "prestamo rapido",
  "préstamo rápido",
  "escort",
  "porn",
  "viagra",
  "drogas",
  "estafa",
  "dinero facil",
  "dinero fácil",
];

/**
 * Filtro automático básico para decidir si un perfil se publica al instante
 * o pasa a revisión manual (`pending_review`).
 */
function passesAutoPublishFilter(input: {
  displayName: string;
  headline: string;
  bio: string;
}): boolean {
  const combined = `${input.displayName} ${input.headline} ${input.bio}`.toLowerCase();

  // Bloquea spam obvio de enlaces dentro del texto libre
  if (/https?:\/\/|www\./i.test(input.bio) || /https?:\/\/|www\./i.test(input.headline)) {
    return false;
  }

  // Bloquea flooding de caracteres repetidos (ej. "aaaaaaaaa")
  if (/(.)\1{7,}/.test(combined)) {
    return false;
  }

  // Bloquea palabras prohibidas frecuentes en spam
  if (SPAM_KEYWORDS.some((word) => combined.includes(word))) {
    return false;
  }

  return (
    input.displayName.trim().length >= 3 &&
    input.bio.trim().length >= 20
  );
}

function buildSocialLinks(values: ProfileFormValues): SocialLink[] {
  const entries: Array<{
    platform: SocialPlatform;
    label: string;
    url: string;
  }> = [
    { platform: "instagram", label: "Instagram", url: values.instagramUrl },
    { platform: "facebook", label: "Facebook", url: values.facebookUrl },
    { platform: "tiktok", label: "TikTok", url: values.tiktokUrl },
    { platform: "linkedin", label: "LinkedIn", url: values.linkedinUrl },
    { platform: "website", label: "Sitio web", url: values.websiteUrl },
  ];

  return entries
    .map((entry) => ({
      ...entry,
      url: entry.url.trim(),
    }))
    .filter((entry) => entry.url.length > 0)
    .map((entry) => {
      let handle = entry.url.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
      if (handle.length > 42) handle = `${handle.slice(0, 39)}…`;
      return {
        platform: entry.platform,
        label: entry.label,
        handle,
        url: entry.url,
      };
    });
}

function mapDbError(error: { code?: string; message?: string } | null): string {
  if (!error) return "Ocurrió un error inesperado. Intenta nuevamente.";
  if (error.code === "23505") {
    if (error.message?.includes("slug")) {
      return "Ese enlace personalizado ya está en uso. Elige otro distinto.";
    }
    return "Ya existe un registro con estos datos.";
  }
  if (error.code === "23514") {
    if (error.message?.includes("suscripción") || error.message?.includes("límite")) {
      return error.message;
    }
    return "Algunos datos no cumplen el formato requerido. Revisa el formulario.";
  }
  if (error.code === "42501") {
    return "No tienes permisos para realizar esta acción.";
  }
  return "No pudimos guardar los cambios en este momento. Intenta nuevamente.";
}

/**
 * Crea o actualiza el perfil profesional autenticado en `public.professional_profiles`,
 * sube avatar/portada al bucket `professional-media` si se adjuntan y sincroniza especialidades.
 */
export async function saveProfileAction(
  formData: FormData
): Promise<PanelActionResult<{ slug: string; avatarUrl: string; coverImageUrl: string }>> {
  const user = await requireUser("/panel/perfil");
  const bundle = await getRealPanelBundle();
  const supabase = await createServerSupabaseClient();

  const rawPayload = formData.get("payload");
  if (typeof rawPayload !== "string") {
    return { status: "error", message: "Datos del formulario inválidos." };
  }

  let values: ProfileFormValues;
  try {
    values = JSON.parse(rawPayload) as ProfileFormValues;
  } catch {
    return { status: "error", message: "No pudimos leer los datos del formulario." };
  }

  const normalizedSlug = normalizeSlug(values.slug || values.fullName);
  values = { ...values, slug: normalizedSlug };

  const validationErrors = validateProfileForm(values, bundle.limits);
  if (Object.keys(validationErrors).length > 0) {
    return {
      status: "error",
      message: "Revisa los campos marcados antes de guardar.",
      fieldErrors: validationErrors as Record<string, string>,
    };
  }

  const category = bundle.catalog.categories.find(
    (c) => c.slug === values.categorySlug
  );
  const commune = bundle.catalog.communes.find(
    (c) => c.slug === values.communeSlug
  );

  if (!category || !commune) {
    return {
      status: "error",
      message: "Selecciona una categoría y una comuna válidas.",
    };
  }

  // Leer rutas actuales y estado en BD si ya existe perfil
  const { data: existing } = await supabase
    .from("professional_profiles")
    .select("id, status, avatar_storage_path, cover_storage_path")
    .eq("user_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  let avatarStoragePath: string | null = existing?.avatar_storage_path ?? null;
  let coverStoragePath: string | null = existing?.cover_storage_path ?? null;

  const removeAvatar = formData.get("removeAvatar") === "true";
  const removeCover = formData.get("removeCover") === "true";
  const avatarFile = formData.get("avatarFile");
  const coverFile = formData.get("coverFile");

  const uploadedPaths: string[] = [];
  const oldPathsToDelete: string[] = [];

  if (removeAvatar && avatarStoragePath) {
    oldPathsToDelete.push(avatarStoragePath);
    avatarStoragePath = null;
  }

  if (avatarFile instanceof File && avatarFile.size > 0) {
    if (!isAllowedMediaMimeType(avatarFile.type)) {
      return { status: "error", message: "La foto de perfil debe ser JPG, PNG o WebP." };
    }
    if (avatarFile.size > bundle.limits.maxImageSizeBytes) {
      return { status: "error", message: "La foto de perfil supera el tamaño máximo permitido." };
    }
    const newPath = buildMediaStoragePath({
      userId: user.id,
      kind: "avatar",
      mimeType: avatarFile.type,
    });
    const { error: uploadError } = await supabase.storage
      .from(PROFESSIONAL_MEDIA_BUCKET)
      .upload(newPath, avatarFile, {
        contentType: avatarFile.type,
        upsert: false,
      });
    if (uploadError) {
      return { status: "error", message: "No pudimos subir tu foto de perfil. Intenta nuevamente." };
    }
    if (avatarStoragePath) oldPathsToDelete.push(avatarStoragePath);
    avatarStoragePath = newPath;
    uploadedPaths.push(newPath);
  }

  if (removeCover && coverStoragePath) {
    oldPathsToDelete.push(coverStoragePath);
    coverStoragePath = null;
  }

  if (coverFile instanceof File && coverFile.size > 0) {
    if (!isAllowedMediaMimeType(coverFile.type)) {
      return { status: "error", message: "La foto de portada debe ser JPG, PNG o WebP." };
    }
    if (coverFile.size > bundle.limits.maxImageSizeBytes) {
      return { status: "error", message: "La foto de portada supera el tamaño máximo permitido." };
    }
    const newPath = buildMediaStoragePath({
      userId: user.id,
      kind: "cover",
      mimeType: coverFile.type,
    });
    const { error: uploadError } = await supabase.storage
      .from(PROFESSIONAL_MEDIA_BUCKET)
      .upload(newPath, coverFile, {
        contentType: coverFile.type,
        upsert: false,
      });
    if (uploadError) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from(PROFESSIONAL_MEDIA_BUCKET).remove(uploadedPaths);
      }
      return { status: "error", message: "No pudimos subir tu foto de portada. Intenta nuevamente." };
    }
    if (coverStoragePath) oldPathsToDelete.push(coverStoragePath);
    coverStoragePath = newPath;
    uploadedPaths.push(newPath);
  }

  const yearsNum = values.yearsExperience.trim()
    ? Number(values.yearsExperience.trim())
    : null;

  const profileData = {
    slug: normalizedSlug,
    display_name: values.fullName.trim(),
    avatar_storage_path: avatarStoragePath,
    cover_tone: values.coverTone,
    cover_storage_path: coverStoragePath,
    category_id: category.id,
    commune_id: commune.id,
    headline: values.headline?.trim() || `${category.name} en ${commune.name}`,
    bio: values.bio.trim(),
    years_experience: Number.isFinite(yearsNum) ? yearsNum : null,
    whatsapp_phone: normalizeChileanWhatsapp(values.whatsappPhone),
    public_email: values.email.trim() || null,
    social_links: buildSocialLinks(values),
    weekly_schedule: values.schedule,
  };

  const canAutoPublish = passesAutoPublishFilter({
    displayName: profileData.display_name,
    headline: profileData.headline,
    bio: profileData.bio,
  });

  let professionalId: string;
  let becamePublished = false;
  let sentToManualReview = false;

  if (existing) {
    const shouldPromoteToPublished =
      canAutoPublish &&
      (existing.status === "draft" || existing.status === "pending_review");

    const updatePayload = shouldPromoteToPublished
      ? { ...profileData, status: "published" as const }
      : profileData;

    const { error: updateError } = await supabase
      .from("professional_profiles")
      .update(updatePayload)
      .eq("id", existing.id);

    if (updateError) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from(PROFESSIONAL_MEDIA_BUCKET).remove(uploadedPaths);
      }
      return { status: "error", message: mapDbError(updateError) };
    }
    professionalId = existing.id;
    becamePublished = shouldPromoteToPublished;
  } else {
    const initialStatus = canAutoPublish ? "published" : "pending_review";
    const { data: inserted, error: insertError } = await supabase
      .from("professional_profiles")
      .insert({
        ...profileData,
        user_id: user.id,
        status: initialStatus,
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      if (uploadedPaths.length > 0) {
        await supabase.storage.from(PROFESSIONAL_MEDIA_BUCKET).remove(uploadedPaths);
      }
      return { status: "error", message: mapDbError(insertError) };
    }
    professionalId = inserted.id;
    becamePublished = initialStatus === "published";
    sentToManualReview = initialStatus === "pending_review";
  }

  // Sincronizar especialidad seleccionada
  await supabase
    .from("professional_specialties")
    .delete()
    .eq("professional_id", professionalId);

  if (values.specialtySlug) {
    const spec = (category.specialties ?? []).find(
      (s) => s.slug === values.specialtySlug
    );
    if (spec) {
      await supabase.from("professional_specialties").insert({
        professional_id: professionalId,
        specialty_id: spec.id,
      });
    }
  }

  // Limpiar archivos reemplazados
  if (oldPathsToDelete.length > 0) {
    await supabase.storage
      .from(PROFESSIONAL_MEDIA_BUCKET)
      .remove(oldPathsToDelete);
  }

  revalidatePath("/panel");
  revalidatePath("/panel/perfil");
  revalidatePath("/panel/servicios");
  revalidatePath("/panel/galeria");
  revalidatePath("/profesionales");
  revalidatePath(`/p/${normalizedSlug}`);

  const successMessage = becamePublished
    ? existing
      ? "¡Perfil guardado y publicado! Ya puedes compartir tu enlace público."
      : "¡Perfil creado y publicado! Activamos tu periodo de prueba gratuita y tu enlace ya está disponible."
    : sentToManualReview
      ? "¡Perfil creado! Activamos tu periodo de prueba y enviamos tu perfil a revisión de seguridad antes de publicarlo."
      : "Perfil guardado correctamente.";

  return {
    status: "ok",
    message: successMessage,
    data: {
      slug: normalizedSlug,
      avatarUrl: getPublicMediaUrl(avatarStoragePath) ?? "",
      coverImageUrl: getPublicMediaUrl(coverStoragePath) ?? "",
    },
  };
}

/**
 * Crea un servicio real en `public.services`.
 */
export async function createServiceAction(
  values: ServiceFormValues
): Promise<PanelActionResult<Service>> {
  await requireUser("/panel/servicios");
  const bundle = await getRealPanelBundle();

  if (!bundle.hasProfile || !bundle.professional.id) {
    return {
      status: "error",
      message: "Primero completa y guarda tu perfil profesional antes de agregar servicios.",
    };
  }

  const errors = validateServiceForm(values);
  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Revisa los campos del servicio.",
      fieldErrors: errors as Record<string, string>,
    };
  }

  const digits = values.referencePriceClp.replace(/\D/g, "");
  const referencePrice = digits ? Number(digits) : null;

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("services")
    .insert({
      professional_id: bundle.professional.id,
      title: values.title.trim(),
      description: values.description.trim() || null,
      reference_price_clp: referencePrice,
      price_note: values.priceNote.trim() || null,
      display_order: bundle.services.length,
    })
    .select("id, professional_id, title, description, reference_price_clp, price_note")
    .single();

  if (error || !data) {
    return { status: "error", message: mapDbError(error) };
  }

  revalidatePath("/panel");
  revalidatePath("/panel/servicios");

  return {
    status: "ok",
    message: "Servicio agregado correctamente.",
    data: {
      id: data.id,
      professionalId: data.professional_id,
      title: data.title,
      description: data.description ?? undefined,
      referencePriceClp: data.reference_price_clp ?? undefined,
      priceNote: data.price_note ?? undefined,
    },
  };
}

export async function updateServiceAction(
  serviceId: string,
  values: ServiceFormValues
): Promise<PanelActionResult<Service>> {
  await requireUser("/panel/servicios");
  const bundle = await getRealPanelBundle();
  if (!bundle.hasProfile) {
    return { status: "error", message: "No encontramos tu perfil profesional." };
  }

  const errors = validateServiceForm(values);
  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Revisa los campos del servicio.",
      fieldErrors: errors as Record<string, string>,
    };
  }

  const digits = values.referencePriceClp.replace(/\D/g, "");
  const referencePrice = digits ? Number(digits) : null;

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("services")
    .update({
      title: values.title.trim(),
      description: values.description.trim() || null,
      reference_price_clp: referencePrice,
      price_note: values.priceNote.trim() || null,
    })
    .eq("id", serviceId)
    .eq("professional_id", bundle.professional.id)
    .select("id, professional_id, title, description, reference_price_clp, price_note")
    .single();

  if (error || !data) {
    return { status: "error", message: mapDbError(error) };
  }

  revalidatePath("/panel");
  revalidatePath("/panel/servicios");

  return {
    status: "ok",
    message: "Servicio actualizado.",
    data: {
      id: data.id,
      professionalId: data.professional_id,
      title: data.title,
      description: data.description ?? undefined,
      referencePriceClp: data.reference_price_clp ?? undefined,
      priceNote: data.price_note ?? undefined,
    },
  };
}

export async function deleteServiceAction(
  serviceId: string
): Promise<PanelActionResult> {
  await requireUser("/panel/servicios");
  const bundle = await getRealPanelBundle();
  if (!bundle.hasProfile) {
    return { status: "error", message: "No encontramos tu perfil profesional." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("services")
    .delete()
    .eq("id", serviceId)
    .eq("professional_id", bundle.professional.id);

  if (error) {
    return { status: "error", message: mapDbError(error) };
  }

  revalidatePath("/panel");
  revalidatePath("/panel/servicios");

  return { status: "ok", message: "Servicio eliminado." };
}

export async function reorderServicesAction(
  orderedIds: string[]
): Promise<PanelActionResult> {
  await requireUser("/panel/servicios");
  const bundle = await getRealPanelBundle();
  if (!bundle.hasProfile) {
    return { status: "error", message: "No encontramos tu perfil profesional." };
  }

  const supabase = await createServerSupabaseClient();
  for (let i = 0; i < orderedIds.length; i++) {
    await supabase
      .from("services")
      .update({ display_order: i })
      .eq("id", orderedIds[i])
      .eq("professional_id", bundle.professional.id);
  }

  revalidatePath("/panel/servicios");
  return { status: "ok", message: "Orden actualizado." };
}

/**
 * Sube una fotografía a `professional-media/{userId}/gallery/{uuid}.{ext}`
 * y crea el registro en `public.gallery`.
 */
export async function uploadGalleryItemAction(
  formData: FormData
): Promise<PanelActionResult<PanelGalleryItem>> {
  const user = await requireUser("/panel/galeria");
  const bundle = await getRealPanelBundle();

  if (!bundle.hasProfile || !bundle.professional.id) {
    return {
      status: "error",
      message: "Primero completa y guarda tu perfil profesional antes de subir fotografías.",
    };
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { status: "error", message: "Selecciona una imagen válida." };
  }

  if (!isAllowedMediaMimeType(file.type)) {
    return { status: "error", message: "Formato no permitido. Usa JPG, PNG o WebP." };
  }

  if (file.size > bundle.limits.maxImageSizeBytes) {
    return { status: "error", message: "La imagen supera el tamaño máximo permitido." };
  }

  const title =
    String(formData.get("title") ?? "").trim() ||
    file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim().slice(0, 80) ||
    "Trabajo realizado";

  const storagePath = buildMediaStoragePath({
    userId: user.id,
    kind: "gallery",
    mimeType: file.type,
  });

  const supabase = await createServerSupabaseClient();
  const { error: uploadError } = await supabase.storage
    .from(PROFESSIONAL_MEDIA_BUCKET)
    .upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { status: "error", message: "No pudimos subir la imagen. Intenta nuevamente." };
  }

  const { data, error: insertError } = await supabase
    .from("gallery")
    .insert({
      professional_id: bundle.professional.id,
      storage_path: storagePath,
      title,
      description: null,
      alt_text: title.length >= 3 ? title : "Fotografía de trabajo realizado",
      file_size_bytes: file.size,
      mime_type: file.type,
      display_order: bundle.gallery.length,
    })
    .select("id, professional_id, storage_path, title, description, alt_text, completed_at")
    .single();

  if (insertError || !data) {
    // Limpiar archivo huérfano si falló el insert (ej. límite del plan)
    await supabase.storage.from(PROFESSIONAL_MEDIA_BUCKET).remove([storagePath]);
    return { status: "error", message: mapDbError(insertError) };
  }

  revalidatePath("/panel");
  revalidatePath("/panel/galeria");

  return {
    status: "ok",
    message: "Fotografía agregada a tu galería.",
    data: {
      id: data.id,
      professionalId: data.professional_id,
      title: data.title ?? title,
      description: data.description ?? "",
      altText: data.alt_text,
      completedAt: data.completed_at ?? undefined,
      previewUrl: getPublicMediaUrl(data.storage_path) ?? undefined,
    },
  };
}

export async function updateGalleryItemAction(
  itemId: string,
  values: GalleryItemFormValues
): Promise<PanelActionResult<PanelGalleryItem>> {
  await requireUser("/panel/galeria");
  const bundle = await getRealPanelBundle();
  if (!bundle.hasProfile) {
    return { status: "error", message: "No encontramos tu perfil profesional." };
  }

  const errors = validateGalleryItemForm(values);
  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Revisa los datos de la fotografía.",
      fieldErrors: errors as Record<string, string>,
    };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("gallery")
    .update({
      title: values.title.trim(),
      description: values.description.trim() || null,
      alt_text: values.title.trim(),
    })
    .eq("id", itemId)
    .eq("professional_id", bundle.professional.id)
    .select("id, professional_id, storage_path, title, description, alt_text, completed_at")
    .single();

  if (error || !data) {
    return { status: "error", message: mapDbError(error) };
  }

  revalidatePath("/panel/galeria");

  return {
    status: "ok",
    message: "Descripción actualizada.",
    data: {
      id: data.id,
      professionalId: data.professional_id,
      title: data.title ?? values.title.trim(),
      description: data.description ?? "",
      altText: data.alt_text,
      completedAt: data.completed_at ?? undefined,
      previewUrl: getPublicMediaUrl(data.storage_path) ?? undefined,
    },
  };
}

export async function deleteGalleryItemAction(
  itemId: string
): Promise<PanelActionResult> {
  await requireUser("/panel/galeria");
  const bundle = await getRealPanelBundle();
  if (!bundle.hasProfile) {
    return { status: "error", message: "No encontramos tu perfil profesional." };
  }

  const supabase = await createServerSupabaseClient();
  const { data: existing } = await supabase
    .from("gallery")
    .select("storage_path")
    .eq("id", itemId)
    .eq("professional_id", bundle.professional.id)
    .maybeSingle();

  const { error } = await supabase
    .from("gallery")
    .delete()
    .eq("id", itemId)
    .eq("professional_id", bundle.professional.id);

  if (error) {
    return { status: "error", message: mapDbError(error) };
  }

  if (existing?.storage_path) {
    await supabase.storage
      .from(PROFESSIONAL_MEDIA_BUCKET)
      .remove([existing.storage_path]);
  }

  revalidatePath("/panel");
  revalidatePath("/panel/galeria");

  return { status: "ok", message: "Fotografía eliminada." };
}

export async function reorderGalleryAction(
  orderedIds: string[]
): Promise<PanelActionResult> {
  await requireUser("/panel/galeria");
  const bundle = await getRealPanelBundle();
  if (!bundle.hasProfile) {
    return { status: "error", message: "No encontramos tu perfil profesional." };
  }

  const supabase = await createServerSupabaseClient();
  for (let i = 0; i < orderedIds.length; i++) {
    await supabase
      .from("gallery")
      .update({ display_order: i })
      .eq("id", orderedIds[i])
      .eq("professional_id", bundle.professional.id);
  }

  revalidatePath("/panel/galeria");
  return { status: "ok", message: "Orden de galería actualizado." };
}
