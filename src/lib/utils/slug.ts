export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 50;

export const RESERVED_SLUGS = new Set<string>([
  "admin",
  "administracion",
  "panel",
  "dashboard",
  "login",
  "iniciar-sesion",
  "registro",
  "recuperar",
  "api",
  "opinar",
  "profesionales",
  "planes",
  "precios",
  "tarjetas",
  "nfc",
  "qr",
  "ayuda",
  "soporte",
  "contacto",
  "terminos",
  "privacidad",
  "legal",
  "sobre",
  "nosotros",
  "blog",
  "dev",
  "p",
  "u",
  "app",
  "www",
  "mepresento",
  "static",
  "assets",
  "public",
  "auth",
  "callback",
  "logout",
  "salir",
  "cuenta",
  "perfil",
  "servicios",
  "galeria",
  "opiniones",
  "estadisticas",
  "suscripcion",
  "configuracion",
]);

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Normaliza un nombre o texto libre a un slug URL-safe:
 * minúsculas ASCII, sin tildes ni ñ, guiones simples y máximo 50 caracteres.
 */
export function normalizeSlug(raw: string): string {
  const normalized = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (normalized.length <= SLUG_MAX_LENGTH) {
    return normalized;
  }

  return normalized.slice(0, SLUG_MAX_LENGTH).replace(/-+$/g, "");
}

export interface SlugValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Valida formato, largo y palabras reservadas de un slug.
 */
export function validateSlug(slug: string): SlugValidationResult {
  const value = slug.trim();

  if (!value) {
    return {
      valid: false,
      error: "Escribe la dirección pública de tu perfil.",
    };
  }

  if (value.length < SLUG_MIN_LENGTH) {
    return {
      valid: false,
      error: `La dirección debe tener al menos ${SLUG_MIN_LENGTH} caracteres.`,
    };
  }

  if (value.length > SLUG_MAX_LENGTH) {
    return {
      valid: false,
      error: `La dirección no puede superar los ${SLUG_MAX_LENGTH} caracteres.`,
    };
  }

  if (!SLUG_PATTERN.test(value)) {
    return {
      valid: false,
      error:
        "Usa solo letras minúsculas sin tildes, números y guiones simples (por ejemplo: juan-perez).",
    };
  }

  if (RESERVED_SLUGS.has(value)) {
    return {
      valid: false,
      error: "Esa dirección está reservada por el sistema. Elige otra.",
    };
  }

  return { valid: true };
}

/**
 * Resuelve duplicados agregando sufijo numérico incremental (-2, -3, ...),
 * respetando siempre el largo máximo permitido.
 */
export function resolveUniqueSlug(
  baseInput: string,
  takenSlugs: Iterable<string>
): string {
  const taken = new Set(Array.from(takenSlugs, (s) => s.toLowerCase()));
  const base = normalizeSlug(baseInput) || "perfil";

  if (!taken.has(base) && !RESERVED_SLUGS.has(base)) {
    return base;
  }

  let counter = 2;
  while (counter < 1000) {
    const suffix = `-${counter}`;
    const maxBaseLength = SLUG_MAX_LENGTH - suffix.length;
    const trimmedBase = base.slice(0, maxBaseLength).replace(/-+$/g, "");
    const candidate = `${trimmedBase}${suffix}`;

    if (!taken.has(candidate) && !RESERVED_SLUGS.has(candidate)) {
      return candidate;
    }
    counter += 1;
  }

  return `${base.slice(0, SLUG_MAX_LENGTH - 5)}-9999`;
}

