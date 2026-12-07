import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { safeNextPath } from "@/lib/auth/redirect";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const ALLOWED_TYPES: EmailOtpType[] = ["signup", "email", "recovery", "email_change"];

/**
 * Confirmación de correo y enlaces de recuperación (flujo token_hash de Supabase).
 * Plantillas de correo: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=<tipo>
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const target = request.nextUrl.clone();
  target.search = "";

  if (
    isSupabaseConfigured() &&
    tokenHash &&
    type &&
    ALLOWED_TYPES.includes(type)
  ) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    if (!error) {
      if (type === "recovery") {
        target.pathname = "/restablecer";
      } else {
        const next = new URL(
          safeNextPath(searchParams.get("next")),
          request.nextUrl.origin
        );
        target.pathname = next.pathname;
        next.searchParams.set("aviso", "cuenta_confirmada");
        target.search = next.search;
      }
      return NextResponse.redirect(target);
    }
  }

  // Enlace vencido, ya usado o incompleto: mensaje genérico.
  target.pathname = "/login";
  target.search = "?aviso=enlace_invalido";
  return NextResponse.redirect(target);
}
