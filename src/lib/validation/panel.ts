import { REVIEW_REPLY_MAX_LENGTH } from "@/lib/config/demo";
import { validateSlug } from "@/lib/utils/slug";
import { isValidEmail, PASSWORD_MIN_LENGTH } from "@/lib/validation/auth";
import type { PlanLimits, ProfileFormValues, ReviewReportReason } from "@/types";

export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const CHILE_MOBILE_PATTERN = /^569\d{8}$/;

export function normalizeChileanWhatsapp(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 9 && digits.startsWith("9")) {
    return `56${digits}`;
  }
  return digits;
}

export function isValidOptionalHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export type ProfileFieldKey =
  | "fullName"
  | "headline"
  | "categorySlug"
  | "yearsExperience"
  | "regionSlug"
  | "communeSlug"
  | "bio"
  | "whatsappPhone"
  | "email"
  | "instagramUrl"
  | "facebookUrl"
  | "tiktokUrl"
  | "linkedinUrl"
  | "websiteUrl"
  | "schedule"
  | "slug";

export function validateProfileForm(
  values: ProfileFormValues,
  limits: PlanLimits
): FieldErrors<ProfileFieldKey> {
  const errors: FieldErrors<ProfileFieldKey> = {};

  const trimmedName = values.fullName.trim();
  if (trimmedName.length < 3) {
    errors.fullName = "Escribe tu nombre profesional (al menos 3 caracteres).";
  } else if (trimmedName.length > 80) {
    errors.fullName = "El nombre no puede superar los 80 caracteres.";
  }

  const trimmedHeadline = (values.headline ?? "").trim();
  if (trimmedHeadline.length > 0 && trimmedHeadline.length < 3) {
    errors.headline = "Escribe al menos 3 caracteres para tu profesión u oficio.";
  } else if (trimmedHeadline.length > 140) {
    errors.headline = "La profesión u oficio no puede superar los 140 caracteres.";
  }

  if (!values.categorySlug) {
    errors.categorySlug = "Selecciona tu rubro principal.";
  }

  if (values.yearsExperience.trim()) {
    const years = Number(values.yearsExperience);
    if (!Number.isInteger(years) || years < 0 || years > 70) {
      errors.yearsExperience =
        "Ingresa un número entero de años entre 0 y 70.";
    }
  }

  if (!values.regionSlug) {
    errors.regionSlug = "Selecciona tu región.";
  }

  if (!values.communeSlug) {
    errors.communeSlug = "Selecciona tu comuna.";
  }

  const trimmedBio = values.bio.trim();
  if (trimmedBio.length < 20) {
    errors.bio = "Cuéntanos sobre tu trabajo (al menos 20 caracteres).";
  } else if (trimmedBio.length > limits.maxBioLength) {
    errors.bio = `La presentación no puede superar los ${limits.maxBioLength} caracteres.`;
  }

  const normalizedPhone = normalizeChileanWhatsapp(values.whatsappPhone);
  if (!CHILE_MOBILE_PATTERN.test(normalizedPhone)) {
    errors.whatsappPhone =
      "Ingresa un WhatsApp chileno válido con formato +56 9 1234 5678.";
  }

  if (values.email.trim() && !EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  const urlFields: Array<{ key: ProfileFieldKey; value: string; label: string }> = [
    { key: "instagramUrl", value: values.instagramUrl, label: "Instagram" },
    { key: "facebookUrl", value: values.facebookUrl, label: "Facebook" },
    { key: "tiktokUrl", value: values.tiktokUrl, label: "TikTok" },
    { key: "linkedinUrl", value: values.linkedinUrl, label: "LinkedIn" },
    { key: "websiteUrl", value: values.websiteUrl, label: "sitio web" },
  ];

  for (const field of urlFields) {
    if (!isValidOptionalHttpUrl(field.value)) {
      errors[field.key] =
        `Ingresa un enlace válido de ${field.label} que comience con https://.`;
    }
  }

  const invalidDay = values.schedule.find(
    (day) =>
      day.mode === "open" &&
      (!day.openTime || !day.closeTime || day.openTime >= day.closeTime)
  );
  if (invalidDay) {
    errors.schedule = `Revisa el horario de ${invalidDay.label}: la hora de cierre debe ser posterior a la de apertura.`;
  }

  const slugCheck = validateSlug(values.slug);
  if (!slugCheck.valid) {
    errors.slug = slugCheck.error;
  }

  return errors;
}

export interface ServiceFormValues {
  title: string;
  description: string;
  referencePriceClp: string;
  priceNote: string;
}

export type ServiceFieldKey =
  | "title"
  | "description"
  | "referencePriceClp"
  | "priceNote";

export function validateServiceForm(
  values: ServiceFormValues
): FieldErrors<ServiceFieldKey> {
  const errors: FieldErrors<ServiceFieldKey> = {};

  const title = values.title.trim();
  if (title.length < 3) {
    errors.title = "Escribe el nombre del servicio (al menos 3 caracteres).";
  } else if (title.length > 80) {
    errors.title = "El nombre del servicio no puede superar los 80 caracteres.";
  }

  if (values.description.trim().length > 260) {
    errors.description = "La descripción no puede superar los 260 caracteres.";
  }

  if (values.referencePriceClp.trim()) {
    const cleaned = values.referencePriceClp.replace(/\D/g, "");
    const amount = Number(cleaned);
    if (!cleaned || !Number.isFinite(amount) || amount < 1000 || amount > 99_000_000) {
      errors.referencePriceClp =
        "Ingresa un precio referencial en pesos chilenos (desde $1.000).";
    }
  }

  if (values.priceNote.trim().length > 40) {
    errors.priceNote = "La nota de precio no puede superar los 40 caracteres.";
  }

  return errors;
}

export function formatClpInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("es-CL");
}

export function validateImageFile(
  file: Pick<File, "type" | "size" | "name">,
  limits: PlanLimits
): string | null {
  if (!limits.allowedImageTypes.includes(file.type)) {
    const extList = limits.allowedImageExtensions.join(", ");
    return `El archivo "${file.name}" no tiene un formato admitido. Usa ${extList}.`;
  }

  if (file.size > limits.maxImageSizeBytes) {
    const maxMb = (limits.maxImageSizeBytes / (1024 * 1024)).toFixed(0);
    return `El archivo "${file.name}" supera el tamaño máximo de ${maxMb} MB.`;
  }

  return null;
}

export interface GalleryItemFormValues {
  title: string;
  description: string;
}

export type GalleryFieldKey = "title" | "description";

export function validateGalleryItemForm(
  values: GalleryItemFormValues
): FieldErrors<GalleryFieldKey> {
  const errors: FieldErrors<GalleryFieldKey> = {};

  if (values.title.trim().length > 80) {
    errors.title = "El título no puede superar los 80 caracteres.";
  }

  if (values.description.trim().length > 220) {
    errors.description = "La descripción no puede superar los 220 caracteres.";
  }

  return errors;
}

export function validateReviewReply(reply: string): string | null {
  const trimmed = reply.trim();
  if (trimmed.length < 5) {
    return "Escribe una respuesta de al menos 5 caracteres.";
  }
  if (trimmed.length > REVIEW_REPLY_MAX_LENGTH) {
    return `La respuesta no puede superar los ${REVIEW_REPLY_MAX_LENGTH} caracteres.`;
  }
  return null;
}

export function validateReviewReport(input: {
  reason: ReviewReportReason | "";
  comment: string;
}): FieldErrors<"reason" | "comment"> {
  const errors: FieldErrors<"reason" | "comment"> = {};

  if (!input.reason) {
    errors.reason = "Selecciona un motivo para enviar la denuncia.";
  }

  if (input.comment.trim().length > 400) {
    errors.comment = "El comentario no puede superar los 400 caracteres.";
  }

  return errors;
}

const CARD_CODE_PATTERN = /^[A-Z0-9]{2,4}-[A-Z0-9]{4,8}$/;

export function validateCardActivationCode(raw: string): string | null {
  const normalized = raw.trim().toUpperCase();
  if (!normalized) {
    return "Ingresa el código impreso en tu tarjeta o empaque.";
  }
  if (!CARD_CODE_PATTERN.test(normalized)) {
    return "Revisa el formato del código (por ejemplo: MP-7K4X9Q).";
  }
  return null;
}

export function validateAccountForm(input: {
  fullName: string;
  email: string;
}): FieldErrors<"fullName" | "email"> {
  const errors: FieldErrors<"fullName" | "email"> = {};

  if (input.fullName.trim().length < 3) {
    errors.fullName = "Escribe tu nombre (al menos 3 caracteres).";
  }

  if (!input.email.trim()) {
    errors.email = "Ingresa tu correo electrónico.";
  } else if (!isValidEmail(input.email)) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  return errors;
}

export function validateChangePasswordForm(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): FieldErrors<"currentPassword" | "newPassword" | "confirmPassword"> {
  const errors: FieldErrors<
    "currentPassword" | "newPassword" | "confirmPassword"
  > = {};

  if (!input.currentPassword) {
    errors.currentPassword = "Ingresa tu contraseña actual.";
  }

  if (input.newPassword.length < PASSWORD_MIN_LENGTH) {
    errors.newPassword = `La nueva contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  } else if (
    input.currentPassword &&
    input.newPassword === input.currentPassword
  ) {
    errors.newPassword = "La nueva contraseña debe ser distinta a la actual.";
  }

  if (!input.confirmPassword) {
    errors.confirmPassword = "Confirma tu nueva contraseña.";
  } else if (input.confirmPassword !== input.newPassword) {
    errors.confirmPassword = "Las contraseñas no coinciden.";
  }

  return errors;
}

