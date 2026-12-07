import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseEnv } from "@/lib/supabase/env";

/**
 * Cliente público sin cookies (rol `anon`).
 * Ideal para páginas públicas (`/p/[slug]`, `/profesionales`, `/t/[codigo]`, `/opinar/[token]`)
 * porque nunca filtra sesiones de usuario y respeta estrictamente las políticas RLS de `anon`.
 */
export function createPublicSupabaseClient() {
  const { url, publishableKey } = requireSupabaseEnv();
  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
