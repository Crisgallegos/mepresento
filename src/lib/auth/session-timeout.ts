/**
 * Reglas de expiración de sesión por inactividad:
 * - Panel profesional y uso general: 24 horas sin actividad.
 * - Panel administrativo (/admin): 1 hora sin actividad.
 */
export const ACTIVITY_COOKIE_NAME = "mp_last_activity";

export const PANEL_IDLE_TIMEOUT_MS = 24 * 60 * 60 * 1000;
export const ADMIN_IDLE_TIMEOUT_MS = 60 * 60 * 1000;
export const ACTIVITY_REFRESH_INTERVAL_MS = 60 * 1000;

export function getIdleTimeoutMs(pathname: string): number {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return ADMIN_IDLE_TIMEOUT_MS;
  }
  return PANEL_IDLE_TIMEOUT_MS;
}

export function getActivityCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  };
}
