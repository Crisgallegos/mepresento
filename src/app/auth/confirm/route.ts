import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { safeNextPath } from "@/lib/auth/redirect";
import {
  ACTIVITY_COOKIE_NAME,
  getActivityCookieOptions,
} from "@/lib/auth/session-timeout";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const ALLOWED_TYPES: EmailOtpType[] = ["signup", "email", "recovery", "email_change"];

/**
 * Confirmación de correo y enlaces de recuperación.
 * Soporta ambos flujos oficiales de Supabase:
 * 1) PKCE por defecto ({{ .ConfirmationURL }} -> ?code=...)
 * 2) token_hash personalizado (?token_hash=...&type=<tipo>)
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const target = request.nextUrl.clone();
  target.search = "";

  if (isSupabaseConfigured() && code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const next = new URL(
        safeNextPath(searchParams.get("next")),
        request.nextUrl.origin
      );
      target.pathname = next.pathname;
      if (next.pathname !== "/restablecer") {
        next.searchParams.set("aviso", "cuenta_confirmada");
      }
      target.search = next.search;
      const res = NextResponse.redirect(target);
      res.cookies.set(
        ACTIVITY_COOKIE_NAME,
        String(Date.now()),
        getActivityCookieOptions()
      );
      return res;
    }
  }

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
      const res = NextResponse.redirect(target);
      res.cookies.set(
        ACTIVITY_COOKIE_NAME,
        String(Date.now()),
        getActivityCookieOptions()
      );
      return res;
    }
  }

  // Enlace vencido, ya usado o incompleto: mensaje genérico.
  target.pathname = "/login";
  target.search = "?aviso=enlace_invalido";
  return NextResponse.redirect(target);
}
