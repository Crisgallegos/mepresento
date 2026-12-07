import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { UsersManager } from "@/components/admin/UsersManager";
import {
  getRealAdminAccount,
  getRealAdminUsers,
} from "@/lib/data/admin-real";
import type { AdminUserRole, AdminUserStatus } from "@/types";

export const metadata: Metadata = {
  title: "Usuarios",
};

function buildPageHref(
  params: { q: string; rol: string; estado: string },
  page: number
) {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.rol) qs.set("rol", params.rol);
  if (params.estado) qs.set("estado", params.estado);
  if (page > 1) qs.set("pagina", String(page));
  const str = qs.toString();
  return str ? `/admin/usuarios?${str}` : "/admin/usuarios";
}

async function UsersContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const rol = (typeof params.rol === "string" ? params.rol : "") as
    | AdminUserRole
    | "";
  const estado = (typeof params.estado === "string" ? params.estado : "") as
    | AdminUserStatus
    | "";
  const page = Number(params.pagina ?? 1) || 1;

  const [admin, allUsers] = await Promise.all([
    getRealAdminAccount(),
    getRealAdminUsers(),
  ]);

  const query = q.trim().toLowerCase();
  const filtered = allUsers.filter((user) => {
    if (rol && user.role !== rol) return false;
    if (estado && user.status !== estado) return false;
    if (query) {
      if (
        !user.fullName.toLowerCase().includes(query) &&
        !user.email.toLowerCase().includes(query)
      ) {
        return false;
      }
    }
    return true;
  });

  const pageSize = 10;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const result = {
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };

  return (
    <div className="space-y-5">
      <TableToolbar
        searchPlaceholder="Buscar por nombre o correo…"
        filters={[
          {
            name: "rol",
            label: "Rol",
            placeholder: "Todos los roles",
            options: [
              { value: "professional", label: "Profesional" },
              { value: "admin", label: "Administrador" },
            ],
          },
          {
            name: "estado",
            label: "Estado",
            placeholder: "Todos los estados",
            options: [
              { value: "active", label: "Activo" },
              { value: "suspended", label: "Suspendido" },
              {
                value: "pending_confirmation",
                label: "Pendiente de confirmación",
              },
            ],
          },
        ]}
      />

      <p className="text-sm tabular-nums text-slate-600">
        {result.total} {result.total === 1 ? "usuario" : "usuarios"} encontrados
      </p>

      <UsersManager
        key={`${q}|${rol}|${estado}|${result.page}`}
        initialUsers={result.items}
        admin={admin}
      />

      {result.totalPages > 1 && (
        <nav
          aria-label="Paginación de usuarios"
          className="flex items-center justify-between gap-2 pt-2"
        >
          <span className="text-sm tabular-nums text-slate-600">
            Página {result.page} de {result.totalPages}
          </span>
          <div className="flex gap-2">
            {result.page > 1 && (
              <Link
                href={buildPageHref({ q, rol, estado }, result.page - 1)}
                className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-brand-950 hover:bg-slate-50"
              >
                Anterior
              </Link>
            )}
            {result.page < result.totalPages && (
              <Link
                href={buildPageHref({ q, rol, estado }, result.page + 1)}
                className="inline-flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-brand-950 hover:bg-slate-50"
              >
                Siguiente
              </Link>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const admin = await getRealAdminAccount();

  return (
    <PermissionGate admin={admin} permission="users:view" moduleLabel="Usuarios">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-950">
            Usuarios
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Cuentas registradas en la plataforma. Suspender o reactivar exige
            motivo y queda en el registro.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-64 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
              Cargando usuarios…
            </div>
          }
        >
          <UsersContent searchParams={searchParams} />
        </Suspense>
      </div>
    </PermissionGate>
  );
}

