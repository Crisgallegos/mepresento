export const DEFAULT_AFTER_LOGIN = "/panel";

/**
 * Acepta solo rutas internas relativas ("/panel/perfil?x=1").
 * Rechaza URLs absolutas, protocol-relative ("//evil.com"), barras invertidas,
 * esquemas ("javascript:") y caracteres de control. Si no es válida, devuelve el valor por defecto.
 */
export function safeNextPath(
  raw: string | null | undefined,
  fallback: string = DEFAULT_AFTER_LOGIN
): string {
  if (typeof raw !== "string") return fallback;
  const value = raw.trim();
  if (value.length === 0 || value.length > 512) return fallback;
  if (!value.startsWith("/")) return fallback;
  if (value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.includes("\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;

  try {
    const base = "http://interno.invalid";
    const parsed = new URL(value, base);
    if (parsed.origin !== base) return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
