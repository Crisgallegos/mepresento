import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { safeNextPath } from "@/lib/auth/redirect";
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
  const hasSession = Boolean(data?.claims?.sub);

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
    target.search = `?next=${encodeURIComponent(safeNextPath(pathname + search))}`;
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
