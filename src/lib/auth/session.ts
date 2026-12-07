import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const ADMIN_ROLES = ["super_admin", "moderator", "support"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];
export type AccountStatus = "active" | "suspended" | "pending_confirmation";

export type SessionUser = {
  id: string;
  email: string | null;
  fullName: string | null;
  /** null = no existe fila en profiles (se trata como cuenta no habilitada). */
  status: AccountStatus | null;
  deleted: boolean;
  roles: AdminRole[];
};

/**
 * Usuario de la petición actual, validado contra Supabase Auth con `getUser()`
 * (nunca `getSession()`). Estado y roles se leen desde la base de datos mediante
 * funciones RPC que solo devuelven datos de `auth.uid()` (migración 0012).
 * Nada se toma de user_metadata ni del navegador.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) return null;

  const [accountRes, rolesRes] = await Promise.all([
    supabase.rpc("get_my_account"),
    supabase.rpc("get_my_roles"),
  ]);

  const account = Array.isArray(accountRes.data)
    ? (accountRes.data[0] as
        | { full_name: string; account_status: AccountStatus; deleted_at: string | null }
        | undefined)
    : undefined;

  const roles = Array.isArray(rolesRes.data)
    ? (rolesRes.data as Array<{ role: string } | string>)
        .map((r) => (typeof r === "string" ? r : r.role))
        .filter((r): r is AdminRole =>
          (ADMIN_ROLES as readonly string[]).includes(r)
        )
    : [];

  return {
    id: user.id,
    email: user.email ?? null,
    fullName: account?.full_name ?? null,
    status: account?.account_status ?? null,
    deleted: Boolean(account?.deleted_at),
    roles,
  };
});

/** Exige sesión válida y cuenta activa. Usar en layouts, páginas y Server Actions. */
export async function requireUser(nextPath = "/panel"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  if (user.status === "pending_confirmation") {
    redirect("/cuenta/estado?motivo=pendiente");
  }
  if (user.status !== "active" || user.deleted) {
    redirect("/cuenta/estado?motivo=no_disponible");
  }
  return user;
}

/** Exige sesión activa y al menos uno de los roles indicados, leídos desde la base de datos. */
export async function requireRole(
  allowed: readonly AdminRole[] = ADMIN_ROLES,
  nextPath = "/admin"
): Promise<SessionUser> {
  const user = await requireUser(nextPath);
  if (!user.roles.some((role) => allowed.includes(role))) {
    redirect("/cuenta/estado?motivo=sin_permiso");
  }
  return user;
}
