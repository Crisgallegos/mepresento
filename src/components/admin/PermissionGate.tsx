import { Lock } from "lucide-react";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { hasAdminPermission } from "@/lib/data/admin";
import type { AdminAccount, AdminPermission } from "@/types";

/**
 * IMPORTANTE DE SEGURIDAD:
 * `PermissionGate` solo controla la presentación en la interfaz para mejorar la usabilidad.
 * Ocultar controles en el navegador NO es seguridad: la autorización real deberá
 * verificarse en el servidor y en políticas RLS de Supabase.
 */
export function PermissionGate({
  admin,
  permission,
  moduleLabel,
  mode = "page",
  children,
}: {
  admin: AdminAccount;
  permission: AdminPermission;
  moduleLabel?: string;
  mode?: "page" | "inline";
  children: ReactNode;
}) {
  if (hasAdminPermission(admin, permission)) {
    return <>{children}</>;
  }

  if (mode === "inline") {
    return (
      <p
        role="note"
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600"
      >
        <Lock size={13} aria-hidden="true" className="shrink-0" />
        <span>
          Tu perfil ({admin.roleLabel}) no tiene permiso para esta acción.
        </span>
      </p>
    );
  }

  return (
    <Card className="mx-auto max-w-xl p-8 text-center">
      <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
        <Lock size={22} aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-xl font-bold tracking-tight text-brand-950">
        Acceso restringido
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Tu perfil actual (<strong>{admin.roleLabel}</strong>) no tiene permiso
        para acceder a{" "}
        <strong>{moduleLabel ?? "este módulo"}</strong>. Si necesitas acceso,
        solicítalo a un Administrador general.
      </p>
      <div className="mt-6">
        <ButtonLink href="/admin" variant="secondary" size="md">
          Volver al dashboard
        </ButtonLink>
      </div>
    </Card>
  );
}

