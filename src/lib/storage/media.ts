export const PROFESSIONAL_MEDIA_BUCKET = "professional-media";

export const DEFAULT_MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_MEDIA_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedMediaMimeType = (typeof ALLOWED_MEDIA_MIME_TYPES)[number];
export type MediaKind = "avatar" | "cover" | "gallery";

const MIME_TO_EXT: Record<AllowedMediaMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isAllowedMediaMimeType(
  mimeType: string
): mimeType is AllowedMediaMimeType {
  return (ALLOWED_MEDIA_MIME_TYPES as readonly string[]).includes(mimeType);
}

/**
 * Construye una ruta segura dentro del bucket `professional-media`:
 *   `{userId}/{kind}/{fileId}.{ext}`
 * Nunca usa el nombre original del archivo subido por el usuario.
 */
export function buildMediaStoragePath(params: {
  userId: string;
  kind: MediaKind;
  mimeType: string;
  fileId?: string;
}): string {
  const userId = params.userId.trim();
  if (!UUID_PATTERN.test(userId)) {
    throw new Error("El identificador de usuario no es un UUID válido.");
  }

  if (!isAllowedMediaMimeType(params.mimeType)) {
    throw new Error("Tipo de imagen no permitido. Usa JPG, PNG o WebP.");
  }

  const ext = MIME_TO_EXT[params.mimeType];
  const rawId = (params.fileId ?? crypto.randomUUID()).trim();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  if (!safeId) {
    throw new Error("Identificador de archivo inválido.");
  }

  return `${userId}/${params.kind}/${safeId}.${ext}`;
}

/**
 * Verifica que una ruta pertenezca a la carpeta del usuario indicado
 * y a una subcarpeta válida (`avatar`, `cover` o `gallery`), sin traversal (`..`).
 */
export function isOwnedMediaPath(storagePath: string, userId: string): boolean {
  if (!storagePath || !UUID_PATTERN.test(userId.trim())) return false;
  if (storagePath.includes("..") || storagePath.includes("\\")) return false;

  const segments = storagePath.split("/");
  if (segments.length !== 3) return false;

  const [ownerSegment, kindSegment, fileSegment] = segments;
  if (ownerSegment !== userId.trim()) return false;
  if (
    kindSegment !== "avatar" &&
    kindSegment !== "cover" &&
    kindSegment !== "gallery"
  ) {
    return false;
  }

  return /^[a-zA-Z0-9_-]+\.(jpg|png|webp)$/.test(fileSegment);
}

/**
 * Resuelve la URL pública de un archivo en `professional-media`.
 * Si `storagePath` ya es una ruta local (`/avatars/...`) o URL absoluta, la respeta.
 */
export function getPublicMediaUrl(
  storagePath: string | null | undefined,
  supabaseUrl?: string
): string | null {
  if (!storagePath) return null;
  const trimmed = storagePath.trim();
  if (!trimmed) return null;

  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed;
  }

  const baseUrl = (
    supabaseUrl ??
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    ""
  )
    .trim()
    .replace(/\/+$/, "");

  if (!baseUrl) return null;

  const normalizedPath = trimmed.replace(/^\/+/, "");
  return `${baseUrl}/storage/v1/object/public/${PROFESSIONAL_MEDIA_BUCKET}/${normalizedPath}`;
}
