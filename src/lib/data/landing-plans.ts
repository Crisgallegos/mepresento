import {
  type LandingServiceOption,
  MOCK_LANDING_SERVICE_OPTIONS,
} from "@/lib/mock/landing-plans";

export type { LandingServiceOption };

/**
 * Devuelve las modalidades comerciales de la landing (Digital vs. con Tarjeta NFC).
 * Al conectar Supabase, leerá directamente desde `plans` y `plan_versions`.
 */
export function getLandingServiceOptions(): LandingServiceOption[] {
  return MOCK_LANDING_SERVICE_OPTIONS;
}

