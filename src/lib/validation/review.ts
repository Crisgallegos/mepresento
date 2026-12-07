import type { ReviewPublicNameMode, ReviewSubmission } from "@/types";

export const REVIEW_COMMENT_MAX_LENGTH = 600;

export type ReviewFieldKey =
  | "rating"
  | "comment"
  | "clientName"
  | "consentAccepted";

export type ReviewValidationResult =
  | { success: true; data: ReviewSubmission; errors: Partial<Record<ReviewFieldKey, string>> }
  | { success: false; errors: Partial<Record<ReviewFieldKey, string>> };

const VALID_MODES: ReadonlyArray<ReviewPublicNameMode> = [
  "full",
  "initial",
  "anonymous",
];

/**
 * Formatea cómo se verá públicamente el nombre del cliente según su elección.
 */
export function formatPublicReviewerName(
  mode: ReviewPublicNameMode,
  rawName: string
): string {
  if (mode === "anonymous") return "Cliente";

  const parts = rawName
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "Cliente";
  if (mode === "full") return parts.join(" ");

  // Solo nombre y la inicial del apellido
  const firstName = parts[0];
  if (parts.length === 1) return firstName;
  const lastInitial = parts[1].charAt(0).toUpperCase();
  return `${firstName} ${lastInitial}.`;
}

export function validateReviewSubmission(
  input: ReviewSubmission
): ReviewValidationResult {
  const errors: Partial<Record<ReviewFieldKey, string>> = {};

  const rating = Number(input.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Selecciona una calificación de 1 a 5 estrellas.";
  }

  const comment = input.comment.trim();
  if (comment.length > REVIEW_COMMENT_MAX_LENGTH) {
    errors.comment = `El comentario no puede superar los ${REVIEW_COMMENT_MAX_LENGTH} caracteres.`;
  }

  const publicNameMode: ReviewPublicNameMode = VALID_MODES.includes(
    input.publicNameMode
  )
    ? input.publicNameMode
    : "anonymous";

  const clientName = input.clientName.trim();
  if (publicNameMode === "full") {
    const parts = clientName.split(/\s+/).filter(Boolean);
    if (clientName.length < 3 || parts.length < 2) {
      errors.clientName =
        "Ingresa tu nombre y apellido, o elige otra forma de mostrarlo.";
    }
  } else if (publicNameMode === "initial") {
    const parts = clientName.split(/\s+/).filter(Boolean);
    if (clientName.length < 3 || parts.length < 2) {
      errors.clientName =
        "Ingresa tu nombre y apellido para mostrar solo tu nombre y la inicial.";
    }
  }

  if (!input.consentAccepted) {
    errors.consentAccepted =
      "Debes aceptar la publicación de tu opinión para poder enviarla.";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      rating,
      comment,
      publicNameMode,
      clientName: publicNameMode === "anonymous" ? "" : clientName,
      consentAccepted: true,
    },
    errors: {},
  };
}

