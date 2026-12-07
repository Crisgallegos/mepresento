"use client";

import { Ban, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuditLog } from "@/components/admin/AuditLogContext";
import { DataTable } from "@/components/admin/DataTable";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { ReasonDialog } from "@/components/admin/ReasonDialog";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { hasAdminPermission } from "@/lib/data/admin";
import type { AdminAccount, AdminUserRecord } from "@/types";

export function UsersManager({
  initialUsers,
  admin,
}: {
  initialUsers: AdminUserRecord[];
  admin: AdminAccount;
}) {
  const { recordDemoAction } = useAuditLog();
  const [users, setUsers] = useState<AdminUserRecord[]>(initialUsers);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    user: AdminUserRecord;
    action: "suspend" | "reactivate";
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const selected = users.find((u) => u.id === selectedId) ?? null;
  const canManage = hasAdminPermission(admin, "users:manage");

  function handleConfirmReason(reason: string) {
    if (!pendingAction) return;
    const { user, action } = pendingAction;
    const nextStatus = action === "suspend" ? "suspended" : "active";

    setUsers((prev) =>
      prev.map((item) =>
        item.id === user.id ? { ...item, status: nextStatus } : item
      )
    );

    const actionLabel =
      action === "suspend"
        ? "Suspensión de usuario"
        : "Reactivación de usuario";

    recordDemoAction({
      actionType: action === "suspend" ? "suspend_user" : "reactivate_user",
      actionLabel,
      targetType: "Usuario",
      targetLabel: `${user.fullName} (${user.email})`,
      reason,
    });

    setFeedback(
      `${actionLabel} aplicada a ${user.fullName} en vista previa y anotada en el registro de sesión.`
    );
    setPendingAction(null);
  }

  return (
    <div className="space-y-5">
      <div aria-live="polite">
        {feedback && (
          <DemoNotice
            title="Acción registrada en demostración"
            description={feedback}
          />
        )}
      </div>

      {selected && (
        <Card className="border-brand-200 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-brand-950">
                  {selected.fullName}
                </h2>
                <StatusBadge status={selected.status} />
              </div>
              <p className="text-sm text-slate-600">
                {selected.email} · Rol:{" "}
                <strong>
                  {selected.role === "admin" ? "Administrador" : "Profesional"}
                </strong>
              </p>
              <p className="text-xs tabular-nums text-slate-500">
                Registro: {selected.registeredAt} · Última actividad:{" "}
                {selected.lastActivityAt}
              </p>
              {selected.linkedProfileSlug && (
                <p className="pt-1 text-sm">
                  Perfil público:{" "}
                  <Link
                    href={`/p/${selected.linkedProfileSlug}`}
                    className="font-semibold text-brand-700 underline underline-offset-2"
                  >
                    /p/{selected.linkedProfileSlug}
                  </Link>
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="inline-flex min-h-11 items-center self-start rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cerrar detalle
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-xs text-slate-500">
              Por seguridad y privacidad, nunca se muestran contraseñas ni
              existe suplantación de sesión.
            </p>

            <PermissionGate admin={admin} permission="users:manage" mode="inline">
              {selected.status === "suspended" ? (
                <button
                  type="button"
                  onClick={() =>
                    setPendingAction({ user: selected, action: "reactivate" })
                  }
                  className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  <span>Reactivar cuenta</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setPendingAction({ user: selected, action: "suspend" })
                  }
                  className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  <Ban size={15} aria-hidden="true" />
                  <span>Suspender cuenta</span>
                </button>
              )}
            </PermissionGate>
          </div>
        </Card>
      )}

      <DataTable
        caption="Listado de usuarios registrados"
        rows={users}
        rowKey={(user) => user.id}
        emptyTitle="No se encontraron usuarios"
        columns={[
          {
            key: "name",
            header: "Nombre y correo",
            cell: (user) => (
              <div>
                <p className="font-semibold text-brand-950">{user.fullName}</p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
            ),
          },
          {
            key: "role",
            header: "Rol",
            className: "text-slate-700",
            cell: (user) =>
              user.role === "admin" ? "Administrador" : "Profesional",
          },
          {
            key: "status",
            header: "Estado",
            cell: (user) => <StatusBadge status={user.status} />,
          },
          {
            key: "date",
            header: "Registro",
            className: "whitespace-nowrap tabular-nums text-slate-600",
            cell: (user) => user.registeredAt,
          },
          {
            key: "actions",
            header: "Detalle",
            cell: (user) => (
              <button
                type="button"
                onClick={() => setSelectedId(user.id)}
                className="inline-flex min-h-10 touch-manipulation items-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
              >
                {canManage ? "Gestionar" : "Ver detalle"}
              </button>
            ),
          },
        ]}
        mobileCard={(user) => (
          <Card className="space-y-2.5 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-brand-950">{user.fullName}</p>
                <p className="truncate text-xs text-slate-600">{user.email}</p>
              </div>
              <StatusBadge status={user.status} />
            </div>
            <p className="text-xs tabular-nums text-slate-500">
              {user.role === "admin" ? "Administrador" : "Profesional"} ·
              Registro: {user.registeredAt}
            </p>
            <button
              type="button"
              onClick={() => setSelectedId(user.id)}
              className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              {canManage ? "Gestionar usuario" : "Ver detalle"}
            </button>
          </Card>
        )}
      />

      <ReasonDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.action === "suspend"
            ? `Suspender a ${pendingAction.user.fullName}`
            : `Reactivar a ${pendingAction?.user.fullName ?? ""}`
        }
        description={
          pendingAction?.action === "suspend"
            ? "La cuenta quedará suspendida y no podrá iniciar sesión ni mostrar su perfil público mientras dure la medida."
            : "La cuenta volverá a estar activa y podrá acceder normalmente."
        }
        confirmLabel={
          pendingAction?.action === "suspend"
            ? "Confirmar suspensión"
            : "Confirmar reactivación"
        }
        destructive={pendingAction?.action === "suspend"}
        onConfirm={handleConfirmReason}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}

