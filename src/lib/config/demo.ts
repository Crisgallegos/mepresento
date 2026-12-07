// Bandera centralizada del modo demostración (solo interfaces, sin Supabase).
// Cuando se integre Supabase Auth y persistencia real, cambiar a `false` o retirar los avisos.
export const IS_DEMO_MODE = true;

export const DEMO_NOTICE_TITLE = "Modo demostración: aún no se guarda nada";
export const DEMO_NOTICE_DEFAULT_DESCRIPTION =
  "Esta pantalla valida el formulario en tu navegador, pero todavía no envía datos a un servidor ni crea registros reales.";

export const DEMO_PANEL_BANNER_TITLE =
  "Modo demostración: sesión y datos de ejemplo, nada se guarda";
export const DEMO_PANEL_BANNER_DESCRIPTION =
  "Estás viendo un profesional de ejemplo para probar el panel. Los cambios, servicios, invitaciones, tarjetas e imágenes solo se previsualizan en este navegador.";

/** Plazo de vigencia en días para invitaciones a opinar (configurable). */
export const REVIEW_INVITE_EXPIRY_DAYS = 14;

/** Límite de caracteres para la respuesta del profesional a una opinión. */
export const REVIEW_REPLY_MAX_LENGTH = 500;

/** Palabra requerida para confirmar la eliminación de cuenta en Zona de peligro. */
export const DELETE_ACCOUNT_CONFIRM_WORD = "ELIMINAR";

// ============================================================
// ETAPA 6: ADMINISTRACIÓN (/admin) — Variantes de demostración
// ============================================================

export const DEMO_ADMIN_BANNER_TITLE =
  "Modo demostración: administración con datos de ejemplo, nada se guarda";
export const DEMO_ADMIN_BANNER_DESCRIPTION =
  "Las acciones sensibles se validan y se anotan en memoria durante esta sesión para probar el flujo, pero no modifican ninguna base de datos ni envían notificaciones reales.";

/**
 * Perfil de permisos de ejemplo para probar la interfaz de administración:
 * - "super_admin": Administrador general (acceso completo a todos los módulos).
 * - "moderator": Moderador (opiniones, perfiles y lectura; sin acceso a tarjetas ni planes).
 * - "support": Soporte (tarjetas, consulta de usuarios, perfiles y suscripciones).
 */
export type DemoAdminRole = "super_admin" | "moderator" | "support";
export const DEMO_ADMIN_ROLE: DemoAdminRole = "super_admin";

/**
 * Variante de volumen de datos para probar estados vacíos en /admin:
 * - "populated": conjunto completo de datos de ejemplo.
 * - "empty": listas y colas vacías.
 */
export type DemoAdminPreset = "populated" | "empty";
export const DEMO_ADMIN_PRESET: DemoAdminPreset = "populated";

/**
 * Variante de datos de ejemplo para probar el panel profesional:
 * - "complete": perfil completo con servicios, fotografías y opiniones.
 * - "minimal": perfil casi vacío para probar completitud baja y estados vacíos.
 * - "at_limit": servicios y fotografías al tope definido por `getPlanLimits()`.
 */
export type DemoPanelPreset = "complete" | "minimal" | "at_limit";
export const DEMO_PANEL_PRESET: DemoPanelPreset = "complete";
