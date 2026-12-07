import { MOCK_REVIEW_INVITES } from "@/lib/mock/review-invites";
import type { ReviewInvite } from "@/types";

// En etapas futuras estas funciones consultarán Supabase (con verificación de
// vigencia, usos y estado en el servidor) en lugar del mock local.
export function getDemoReviewInviteTokens(): string[] {
  return MOCK_REVIEW_INVITES.map((invite) => invite.token);
}

export function getReviewInviteByToken(token: string): ReviewInvite | null {
  const normalized = token.trim();
  if (!normalized) return null;
  return (
    MOCK_REVIEW_INVITES.find((invite) => invite.token === normalized) ?? null
  );
}

