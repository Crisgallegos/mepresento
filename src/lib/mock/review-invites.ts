import { MOCK_PROFESSIONALS } from "@/lib/mock/professionals";
import type { Professional, ReviewInvite } from "@/types";

function toInviteProfessional(
  slug: string
): ReviewInvite["professional"] {
  const pro: Professional | undefined = MOCK_PROFESSIONALS.find(
    (item) => item.slug === slug
  );
  if (!pro) {
    throw new Error(`Profesional mock no encontrado para slug: ${slug}`);
  }
  return {
    id: pro.id,
    slug: pro.slug,
    fullName: pro.fullName,
    initials: pro.initials,
    avatarColorClass: pro.avatarColorClass,
    category: pro.category,
    commune: pro.commune,
  };
}

// Tokens de ejemplo para probar todos los estados de /opinar/[token].
// Cualquier otro token devuelve `null` (tratado de forma neutra sin revelar existencia).
export const MOCK_REVIEW_INVITES: ReviewInvite[] = [
  {
    token: "inv-carlos-activa",
    status: "active",
    expiresAt: "2026-12-31",
    maxUses: 1,
    usedCount: 0,
    professional: toInviteProfessional("carlos-mendez-electricista"),
    isExample: true,
  },
  {
    token: "inv-paula-usada",
    status: "used",
    expiresAt: "2026-12-20",
    maxUses: 1,
    usedCount: 1,
    professional: toInviteProfessional("paula-rojas-gasfiter"),
    isExample: true,
  },
  {
    token: "inv-matias-vencida",
    status: "expired",
    expiresAt: "2026-11-10",
    maxUses: 1,
    usedCount: 0,
    professional: toInviteProfessional("matias-vera-disenador"),
    isExample: true,
  },
  {
    token: "inv-rodrigo-revocada",
    status: "revoked",
    expiresAt: "2026-12-25",
    maxUses: 1,
    usedCount: 0,
    professional: toInviteProfessional("rodrigo-munoz-carpintero"),
    isExample: true,
  },
];

