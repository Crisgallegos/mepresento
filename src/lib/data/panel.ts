import {
  DEMO_PANEL_PRESET,
  type DemoPanelPreset,
} from "@/lib/config/demo";
import { getMockPanelBundle, MOCK_PLAN_LIMITS } from "@/lib/mock/panel";
import {
  getMockPanelExtended,
  MOCK_DEMO_INVITE_PREVIEW,
  MOCK_PLANS,
} from "@/lib/mock/panel-extended";
import { MOCK_PROFESSIONALS } from "@/lib/mock/professionals";
import type {
  NfcCard,
  PanelGalleryItem,
  PanelReview,
  PanelReviewInvite,
  PlanDefinition,
  PlanLimits,
  Professional,
  ProfileStatsSummary,
  Service,
  StatsPeriod,
  SubscriptionInfo,
  WeeklyScheduleDay,
} from "@/types";

/**
 * Devuelve los límites configurables del plan actual.
 * En etapas futuras se leerá desde la tabla de planes/suscripción en Supabase.
 */
export function getPlanLimits(): PlanLimits {
  return MOCK_PLAN_LIMITS;
}

/**
 * Devuelve el profesional autenticado de ejemplo.
 * En etapas futuras se resolverá con la sesión real de Supabase Auth.
 */
export function getCurrentProfessional(
  preset: DemoPanelPreset = DEMO_PANEL_PRESET
): Professional {
  return getMockPanelBundle(preset).professional;
}

export function getCurrentProfessionalServices(
  preset: DemoPanelPreset = DEMO_PANEL_PRESET
): Service[] {
  return getMockPanelBundle(preset).services;
}

export function getCurrentProfessionalGallery(
  preset: DemoPanelPreset = DEMO_PANEL_PRESET
): PanelGalleryItem[] {
  return getMockPanelBundle(preset).gallery;
}

export function getCurrentProfessionalSchedule(
  preset: DemoPanelPreset = DEMO_PANEL_PRESET
): WeeklyScheduleDay[] {
  return getMockPanelBundle(preset).schedule;
}

/**
 * Devuelve los slugs ocupados en el conjunto de ejemplo para demostrar
 * la validación de disponibilidad en `SlugField` sin exponer `src/lib/mock/`.
 */
export function getDemoTakenSlugs(excludeSlug?: string): string[] {
  const excluded = excludeSlug?.toLowerCase();
  return MOCK_PROFESSIONALS.map((p) => p.slug.toLowerCase()).filter(
    (slug) => slug !== excluded
  );
}

export function getReviewsForCurrentProfessional(
  preset: DemoPanelPreset = DEMO_PANEL_PRESET
): PanelReview[] {
  return getMockPanelExtended(preset).reviews;
}

export function getInvitesForCurrentProfessional(
  preset: DemoPanelPreset = DEMO_PANEL_PRESET
): PanelReviewInvite[] {
  return getMockPanelExtended(preset).invites;
}

export function getDemoInvitePreview(): PanelReviewInvite {
  return MOCK_DEMO_INVITE_PREVIEW;
}

export function getCardsForCurrentProfessional(
  preset: DemoPanelPreset = DEMO_PANEL_PRESET
): NfcCard[] {
  return getMockPanelExtended(preset).cards;
}

export function getPlans(): PlanDefinition[] {
  return MOCK_PLANS;
}

export function getCurrentSubscription(
  preset: DemoPanelPreset = DEMO_PANEL_PRESET
): SubscriptionInfo {
  return getMockPanelExtended(preset).subscription;
}

export function getStatsForCurrentProfessional(
  preset: DemoPanelPreset = DEMO_PANEL_PRESET
): Record<StatsPeriod, ProfileStatsSummary> {
  return getMockPanelExtended(preset).statsByPeriod;
}

