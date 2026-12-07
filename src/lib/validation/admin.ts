import { validateSlug } from "@/lib/utils/slug";
import type { FieldErrors } from "@/lib/validation/panel";

export const REASON_MIN_LENGTH = 8;
export const REASON_MAX_LENGTH = 300;

export function validateAdminReason(reason: string): string | null {
  const trimmed = reason.trim();
  if (trimmed.length < REASON_MIN_LENGTH) {
    return `Escribe un motivo claro de al menos ${REASON_MIN_LENGTH} caracteres para el registro de acciones.`;
  }
  if (trimmed.length > REASON_MAX_LENGTH) {
    return `El motivo no puede superar los ${REASON_MAX_LENGTH} caracteres.`;
  }
  return null;
}

export function validateCategoryInput(input: {
  name: string;
  slug: string;
  existingSlugs: string[];
  isEditing?: boolean;
}): FieldErrors<"name" | "slug"> {
  const errors: FieldErrors<"name" | "slug"> = {};

  if (input.name.trim().length < 2) {
    errors.name = "Escribe un nombre de al menos 2 caracteres.";
  } else if (input.name.trim().length > 60) {
    errors.name = "El nombre no puede superar los 60 caracteres.";
  }

  if (!input.isEditing) {
    const slugResult = validateSlug(input.slug);
    if (!slugResult.valid) {
      errors.slug = slugResult.error;
    } else if (input.existingSlugs.includes(input.slug.trim().toLowerCase())) {
      errors.slug = "Ya existe una categoría con esa dirección (slug).";
    }
  }

  return errors;
}

export function validateCommuneInput(input: {
  name: string;
  slug: string;
  regionSlug: string;
  existingSlugs: string[];
}): FieldErrors<"name" | "slug" | "regionSlug"> {
  const errors: FieldErrors<"name" | "slug" | "regionSlug"> = {};

  if (input.name.trim().length < 2) {
    errors.name = "Escribe el nombre de la comuna (mínimo 2 caracteres).";
  }

  if (!input.regionSlug) {
    errors.regionSlug = "Selecciona la región a la que pertenece.";
  }

  const slugResult = validateSlug(input.slug);
  if (!slugResult.valid) {
    errors.slug = slugResult.error;
  } else if (input.existingSlugs.includes(input.slug.trim().toLowerCase())) {
    errors.slug = "Ya existe una comuna con esa dirección (slug).";
  }

  return errors;
}

export function validateCardBatchInput(input: {
  batchCode: string;
  quantity: string;
  supplierNote: string;
}): FieldErrors<"batchCode" | "quantity" | "supplierNote"> {
  const errors: FieldErrors<"batchCode" | "quantity" | "supplierNote"> = {};

  if (!/^[A-Z0-9-]{4,20}$/.test(input.batchCode.trim().toUpperCase())) {
    errors.batchCode =
      "Usa un código de lote válido (ej. LOTE-2026-03, entre 4 y 20 caracteres).";
  }

  const qty = Number(input.quantity);
  if (!Number.isInteger(qty) || qty < 1 || qty > 1000) {
    errors.quantity = "Ingresa una cantidad entera entre 1 y 1.000 tarjetas.";
  }

  if (input.supplierNote.trim().length > 160) {
    errors.supplierNote = "La nota no puede superar los 160 caracteres.";
  }

  return errors;
}

export interface AdminPlanFormValues {
  name: string;
  description: string;
  referenceMonthlyPriceClp: string;
  referenceAnnualPriceClp: string;
  maxServices: string;
  maxGalleryImages: string;
  maxImageSizeMb: string;
  featuresText: string;
}

export type AdminPlanFieldKey = keyof AdminPlanFormValues;

export function validateAdminPlanInput(
  values: AdminPlanFormValues
): FieldErrors<AdminPlanFieldKey> {
  const errors: FieldErrors<AdminPlanFieldKey> = {};

  if (values.name.trim().length < 2) {
    errors.name = "Escribe el nombre del plan.";
  }

  if (values.description.trim().length < 10) {
    errors.description = "Escribe una descripción breve (mínimo 10 caracteres).";
  }

  if (values.referenceMonthlyPriceClp.trim()) {
    const monthly = Number(values.referenceMonthlyPriceClp.replace(/\D/g, ""));
    if (!Number.isFinite(monthly) || monthly < 0 || monthly > 9_999_999) {
      errors.referenceMonthlyPriceClp =
        "Ingresa un valor mensual referencial válido en CLP.";
    }
  }

  if (values.referenceAnnualPriceClp.trim()) {
    const annual = Number(values.referenceAnnualPriceClp.replace(/\D/g, ""));
    if (!Number.isFinite(annual) || annual < 0 || annual > 99_999_999) {
      errors.referenceAnnualPriceClp =
        "Ingresa un valor anual referencial válido en CLP.";
    }
  }

  const maxServices = Number(values.maxServices);
  if (!Number.isInteger(maxServices) || maxServices < 1 || maxServices > 100) {
    errors.maxServices = "Ingresa un entero entre 1 y 100 servicios.";
  }

  const maxGallery = Number(values.maxGalleryImages);
  if (!Number.isInteger(maxGallery) || maxGallery < 1 || maxGallery > 100) {
    errors.maxGalleryImages = "Ingresa un entero entre 1 y 100 fotografías.";
  }

  const maxMb = Number(values.maxImageSizeMb);
  if (!Number.isInteger(maxMb) || maxMb < 1 || maxMb > 25) {
    errors.maxImageSizeMb = "Ingresa un entero entre 1 y 25 MB.";
  }

  const features = values.featuresText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (features.length === 0) {
    errors.featuresText = "Agrega al menos una característica (una por línea).";
  }

  return errors;
}

