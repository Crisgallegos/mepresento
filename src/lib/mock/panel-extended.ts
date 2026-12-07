import type { DemoPanelPreset } from "@/lib/config/demo";
import { MOCK_PLAN_LIMITS } from "@/lib/mock/panel";
import type {
  NfcCard,
  PanelReview,
  PanelReviewInvite,
  PlanDefinition,
  ProfileStatsSummary,
  StatsPeriod,
  SubscriptionInfo,
} from "@/types";

export const MOCK_PLANS: PlanDefinition[] = [
  {
    id: "basico",
    name: "Plan Básico",
    tagline: "Todo lo esencial para mostrar tu oficio y recibir contactos.",
    referenceMonthlyPriceClp: 4990,
    available: true,
    isCurrent: true,
    limits: {
      maxServices: MOCK_PLAN_LIMITS.maxServices,
      maxGalleryImages: MOCK_PLAN_LIMITS.maxGalleryImages,
    },
    features: [
      "Perfil público con enlace propio y código QR descargable",
      `Hasta ${MOCK_PLAN_LIMITS.maxServices} servicios publicados`,
      `Hasta ${MOCK_PLAN_LIMITS.maxGalleryImages} fotografías de trabajos`,
      "Opiniones verificadas por invitación",
      "Botón directo a tu WhatsApp",
    ],
  },
  {
    id: "plus",
    name: "Plan Plus",
    tagline: "Más espacio para mostrar tu portafolio y herramientas avanzadas.",
    referenceMonthlyPriceClp: 9990,
    available: false,
    limits: {
      maxServices: 20,
      maxGalleryImages: 24,
    },
    features: [
      "Todo lo incluido en el Plan Básico",
      "Hasta 20 servicios publicados",
      "Hasta 24 fotografías de trabajos",
      "Soporte para múltiples tarjetas NFC",
      "Estadísticas ampliadas por período",
    ],
  },
];

export const MOCK_SUBSCRIPTION: SubscriptionInfo = {
  planId: "basico",
  planName: "Plan Básico",
  status: "trial",
  renewsOrEndsAt: "2026-12-23",
  trialDaysRemaining: 21,
  isExample: true,
};

export const MOCK_DEMO_INVITE_PREVIEW: PanelReviewInvite = {
  id: "inv-demo-preview",
  demoToken: "inv-carlos-activa",
  demoUrl: "https://mepresento.cl/opinar/inv-carlos-activa",
  status: "active",
  createdAt: "2026-12-02",
  expiresAt: "2026-12-16",
  isExample: true,
};

const MOCK_PANEL_REVIEWS: PanelReview[] = [
  {
    id: "prev-1",
    professionalId: "pro-example-1",
    authorName: "Marcela Fuentes",
    rating: 5,
    comment:
      "Llegó puntual a revisar el tablero de la casa, explicó todo con calma y dejó cada circuito rotulado. Trabajo muy ordenado.",
    createdAt: "2026-11-24",
    verifiedByInvitation: true,
    professionalReply:
      "Muchas gracias Marcela por la confianza. Quedo atento por cualquier consulta a futuro.",
    status: "published",
    isExample: true,
  },
  {
    id: "prev-2",
    professionalId: "pro-example-1",
    authorName: "Jorge R.",
    rating: 5,
    comment:
      "Instaló focos exteriores y dos enchufes en el quincho. Cumplió exactamente con el valor acordado.",
    createdAt: "2026-11-18",
    verifiedByInvitation: true,
    status: "published",
    isExample: true,
  },
  {
    id: "prev-3",
    professionalId: "pro-example-1",
    authorName: "Cliente anónimo",
    rating: 4,
    comment:
      "Buen trabajo y muy limpio al terminar. Tardó un poco más de lo previsto por un repuesto que faltaba, pero avisó a tiempo.",
    createdAt: "2026-11-09",
    verifiedByInvitation: true,
    status: "published",
    isExample: true,
  },
  {
    id: "prev-4",
    professionalId: "pro-example-1",
    authorName: "Usuario externo",
    rating: 2,
    comment:
      "Comentario de ejemplo reportado por el profesional para demostrar el estado en revisión por moderación.",
    createdAt: "2026-10-29",
    verifiedByInvitation: false,
    status: "under_review",
    reportReason: "not_client",
    isExample: true,
  },
  {
    id: "prev-5",
    professionalId: "pro-example-1",
    authorName: "Camila Orellana",
    rating: 5,
    comment:
      "Excelente disposición para una urgencia con el diferencial. Revisó todo y dejó funcionando el mismo día.",
    createdAt: "2026-10-15",
    verifiedByInvitation: true,
    professionalReply: "Gracias Camila, me alegra que haya quedado todo seguro.",
    status: "published",
    isExample: true,
  },
];

const MOCK_PANEL_INVITES: PanelReviewInvite[] = [
  {
    id: "pinv-1",
    demoToken: "inv-carlos-activa",
    demoUrl: "https://mepresento.cl/opinar/inv-carlos-activa",
    referenceLabel: "Cambio de tablero — Providencia",
    status: "active",
    createdAt: "2026-11-28",
    expiresAt: "2026-12-12",
    isExample: true,
  },
  {
    id: "pinv-2",
    demoToken: "inv-paula-usada",
    demoUrl: "https://mepresento.cl/opinar/inv-paula-usada",
    referenceLabel: "Instalación focos quincho — Ñuñoa",
    status: "used",
    createdAt: "2026-11-16",
    expiresAt: "2026-11-30",
    isExample: true,
  },
  {
    id: "pinv-3",
    demoToken: "inv-matias-vencida",
    demoUrl: "https://mepresento.cl/opinar/inv-matias-vencida",
    referenceLabel: "Diagnóstico enchufes cocina",
    status: "expired",
    createdAt: "2026-10-20",
    expiresAt: "2026-11-03",
    isExample: true,
  },
  {
    id: "pinv-4",
    demoToken: "inv-rodrigo-revocada",
    demoUrl: "https://mepresento.cl/opinar/inv-rodrigo-revocada",
    referenceLabel: "Cotización cancelada",
    status: "revoked",
    createdAt: "2026-11-05",
    expiresAt: "2026-11-19",
    isExample: true,
  },
];

const MOCK_PANEL_CARDS: NfcCard[] = [
  {
    id: "card-1",
    shortCode: "MP-7K4X9Q",
    label: "Tarjeta principal (billetera)",
    status: "active",
    linkedAt: "2026-10-12",
    isExample: true,
  },
  {
    id: "card-2",
    shortCode: "MP-3N8V2P",
    label: "Sticker NFC camioneta",
    status: "pending",
    isExample: true,
  },
  {
    id: "card-3",
    shortCode: "MP-9B2H5W",
    label: "Tarjeta anterior extraviada",
    status: "blocked",
    linkedAt: "2026-07-04",
    blockedAt: "2026-10-08",
    isExample: true,
  },
  {
    id: "card-4",
    shortCode: "MP-5C6M4R",
    label: "Primera tarjeta de prueba",
    status: "replaced",
    linkedAt: "2026-03-15",
    replacedByCode: "MP-7K4X9Q",
    isExample: true,
  },
];

const MOCK_STATS_BY_PERIOD: Record<StatsPeriod, ProfileStatsSummary> = {
  "7d": {
    period: "7d",
    periodLabel: "Últimos 7 días",
    profileViews: { current: 42, previous: 35 },
    whatsappClicks: { current: 11, previous: 8 },
    cardOrQrScans: { current: 16, previous: 12 },
    profileShares: { current: 5, previous: 4 },
    series: [
      { label: "Lun", profileViews: 5, whatsappClicks: 1, cardOrQrScans: 2 },
      { label: "Mar", profileViews: 7, whatsappClicks: 2, cardOrQrScans: 3 },
      { label: "Mié", profileViews: 4, whatsappClicks: 1, cardOrQrScans: 1 },
      { label: "Jue", profileViews: 8, whatsappClicks: 2, cardOrQrScans: 4 },
      { label: "Vie", profileViews: 9, whatsappClicks: 3, cardOrQrScans: 3 },
      { label: "Sáb", profileViews: 6, whatsappClicks: 1, cardOrQrScans: 2 },
      { label: "Dom", profileViews: 3, whatsappClicks: 1, cardOrQrScans: 1 },
    ],
    isExample: true,
  },
  "30d": {
    period: "30d",
    periodLabel: "Últimos 30 días",
    profileViews: { current: 168, previous: 142 },
    whatsappClicks: { current: 39, previous: 31 },
    cardOrQrScans: { current: 61, previous: 49 },
    profileShares: { current: 18, previous: 15 },
    series: [
      { label: "Sem 1", profileViews: 36, whatsappClicks: 8, cardOrQrScans: 13 },
      { label: "Sem 2", profileViews: 44, whatsappClicks: 10, cardOrQrScans: 16 },
      { label: "Sem 3", profileViews: 46, whatsappClicks: 10, cardOrQrScans: 16 },
      { label: "Sem 4", profileViews: 42, whatsappClicks: 11, cardOrQrScans: 16 },
    ],
    isExample: true,
  },
  "90d": {
    period: "90d",
    periodLabel: "Últimos 90 días",
    profileViews: { current: 465, previous: 380 },
    whatsappClicks: { current: 112, previous: 89 },
    cardOrQrScans: { current: 174, previous: 138 },
    profileShares: { current: 49, previous: 37 },
    series: [
      { label: "Sep", profileViews: 138, whatsappClicks: 33, cardOrQrScans: 52 },
      { label: "Oct", profileViews: 159, whatsappClicks: 40, cardOrQrScans: 61 },
      { label: "Nov", profileViews: 168, whatsappClicks: 39, cardOrQrScans: 61 },
    ],
    isExample: true,
  },
};

const EMPTY_STATS_BY_PERIOD: Record<StatsPeriod, ProfileStatsSummary> = {
  "7d": {
    period: "7d",
    periodLabel: "Últimos 7 días",
    profileViews: { current: 0, previous: 0 },
    whatsappClicks: { current: 0, previous: 0 },
    cardOrQrScans: { current: 0, previous: 0 },
    profileShares: { current: 0, previous: 0 },
    series: [],
    isExample: true,
  },
  "30d": {
    period: "30d",
    periodLabel: "Últimos 30 días",
    profileViews: { current: 0, previous: 0 },
    whatsappClicks: { current: 0, previous: 0 },
    cardOrQrScans: { current: 0, previous: 0 },
    profileShares: { current: 0, previous: 0 },
    series: [],
    isExample: true,
  },
  "90d": {
    period: "90d",
    periodLabel: "Últimos 90 días",
    profileViews: { current: 0, previous: 0 },
    whatsappClicks: { current: 0, previous: 0 },
    cardOrQrScans: { current: 0, previous: 0 },
    profileShares: { current: 0, previous: 0 },
    series: [],
    isExample: true,
  },
};

export interface MockPanelExtendedBundle {
  reviews: PanelReview[];
  invites: PanelReviewInvite[];
  cards: NfcCard[];
  subscription: SubscriptionInfo;
  statsByPeriod: Record<StatsPeriod, ProfileStatsSummary>;
}

export function getMockPanelExtended(
  preset: DemoPanelPreset
): MockPanelExtendedBundle {
  if (preset === "minimal") {
    return {
      reviews: [],
      invites: [],
      cards: [],
      subscription: MOCK_SUBSCRIPTION,
      statsByPeriod: EMPTY_STATS_BY_PERIOD,
    };
  }

  return {
    reviews: MOCK_PANEL_REVIEWS,
    invites: MOCK_PANEL_INVITES,
    cards: MOCK_PANEL_CARDS,
    subscription: MOCK_SUBSCRIPTION,
    statsByPeriod: MOCK_STATS_BY_PERIOD,
  };
}

