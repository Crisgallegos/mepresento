import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { safeNextPath } from "@/lib/auth/redirect";
import {
  ACTIVITY_COOKIE_NAME,
  ACTIVITY_REFRESH_INTERVAL_MS,
  getActivityCookieOptions,
  getIdleTimeoutMs,
} from "@/lib/auth/session-timeout";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";

const PROTECTED_PREFIXES = ["/panel", "/admin"];
const GUEST_ONLY = ["/login", "/registro"];

function matches(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/**
 * Renueva la sesión (cookies) y hace una redirección rápida.
 * Es solo la primera capa: los layouts y Server Actions vuelven a verificar
 * con requireUser()/requireRole(). Aquí no se revisan roles.
 */
export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Si Supabase redirige con ?code=... a la raíz (/), reenviamos a /auth/confirm.
  if (pathname === "/" && request.nextUrl.searchParams.has("code")) {
    const confirmUrl = request.nextUrl.clone();
    confirmUrl.pathname = "/auth/confirm";
    if (!confirmUrl.searchParams.has("next")) {
      confirmUrl.searchParams.set("next", "/panel");
    }
    return NextResponse.redirect(confirmUrl);
  }

  const isProtected = matches(pathname, PROTECTED_PREFIXES);

  if (!isSupabaseConfigured()) {
    if (isProtected) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const { url, publishableKey } = getSupabaseEnv();

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  // No ejecutar código entre createServerClient y getClaims().
  // getClaims() valida la firma del JWT y renueva la sesión si corresponde.
  const { data } = await supabase.auth.getClaims();
  let hasSession = Boolean(data?.claims?.sub);
  let sessionExpired = false;

  const now = Date.now();
  const rawLastActivity = request.cookies.get(ACTIVITY_COOKIE_NAME)?.value;
  const parsedLastActivity = rawLastActivity ? Number(rawLastActivity) : NaN;
  const hasValidActivity =
    Number.isFinite(parsedLastActivity) &&
    parsedLastActivity > 0 &&
    parsedLastActivity <= now + 60_000;

  if (hasSession) {
    const idleLimitMs = getIdleTimeoutMs(pathname);
    if (hasValidActivity && now - parsedLastActivity > idleLimitMs) {
      await supabase.auth.signOut();
      response.cookies.delete(ACTIVITY_COOKIE_NAME);
      hasSession = false;
      sessionExpired = true;
    } else if (
      !hasValidActivity ||
      now - parsedLastActivity >= ACTIVITY_REFRESH_INTERVAL_MS
    ) {
      response.cookies.set(
        ACTIVITY_COOKIE_NAME,
        String(now),
        getActivityCookieOptions()
      );
    }
  } else if (rawLastActivity) {
    response.cookies.delete(ACTIVITY_COOKIE_NAME);
  }

  const redirectKeepingCookies = (target: URL) => {
    const res = NextResponse.redirect(target);
    for (const cookie of response.cookies.getAll()) {
      res.cookies.set(cookie);
    }
    return res;
  };

  if (!hasSession && isProtected) {
    const target = request.nextUrl.clone();
    target.pathname = "/login";
    const nextParam = encodeURIComponent(safeNextPath(pathname + search));
    target.search = sessionExpired
      ? `?aviso=sesion_expirada&next=${nextParam}`
      : `?next=${nextParam}`;
    return redirectKeepingCookies(target);
  }

  if (hasSession && matches(pathname, GUEST_ONLY)) {
    const target = request.nextUrl.clone();
    target.pathname = "/panel";
    target.search = "";
    return redirectKeepingCookies(target);
  }

  return response;
}
