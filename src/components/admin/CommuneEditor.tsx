"use client";

import { Plus, Power } from "lucide-react";
import { useState } from "react";
import { useAuditLog } from "@/components/admin/AuditLogContext";
import { DataTable } from "@/components/admin/DataTable";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { ReasonDialog } from "@/components/admin/ReasonDialog";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { Input } from "@/components/ui/Input";
import { hasAdminPermission } from "@/lib/data/admin";
import { normalizeSlug } from "@/lib/utils/slug";
import { validateCommuneInput } from "@/lib/validation/admin";
import type { FieldErrors } from "@/lib/validation/panel";
import type { AdminAccount, AdminCommuneRecord, Region } from "@/types";

export function CommuneEditor({
  initialCommunes,
  regions,
  admin,
}: {
  initialCommunes: AdminCommuneRecord[];
  regions: Region[];
  admin: AdminAccount;
}) {
  const { recordDemoAction } = useAuditLog();
  const [communes, setCommunes] =
    useState<AdminCommuneRecord[]>(initialCommunes);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [regionSlug, setRegionSlug] = useState(regions[0]?.slug ?? "");
  const [errors, setErrors] = useState<
    FieldErrors<"name" | "slug" | "regionSlug">
  >({});

  const [pendingToggle, setPendingToggle] = useState<AdminCommuneRecord | null>(
    null
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const canManage = hasAdminPermission(admin, "communes:manage");

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanSlug = normalizeSlug(slug || name);
    const nextErrors = validateCommuneInput({
      name,
      slug: cleanSlug,
      regionSlug,
      existingSlugs: communes.map((c) => c.slug),
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const region = regions.find((r) => r.slug === regionSlug);
    const created: AdminCommuneRecord = {
      id: `acom-demo-${Date.now()}`,
      slug: cleanSlug,
      name: name.trim(),
      regionSlug,
      regionName: region?.name ?? regionSlug,
      active: true,
      launchEnabled: false,
      profilesCount: 0,
      isExample: true,
    };

    setCommunes((prev) => [...prev, created]);
    recordDemoAction({
      actionType: "update_commune",
      actionLabel: "Creación de comuna",
      targetType: "Comuna",
      targetLabel: `${created.name} (${created.regionName})`,
      reason: "Incorporación de nueva comuna en el catálogo (demostración).",
    });

    setCreating(false);
    setName("");
    setSlug("");
    setFeedback(`Comuna "${created.name}" agregada en vista previa.`);
  }

  function handleConfirmToggle(reason: string) {
    if (!pendingToggle) return;
    const nextActive = !pendingToggle.active;

    setCommunes((prev) =>
      prev.map((c) =>
        c.id === pendingToggle.id ? { ...c, active: nextActive } : c
      )
    );

    recordDemoAction({
      actionType: "toggle_commune",
      actionLabel: nextActive ? "Activación de comuna" : "Desactivación de comuna",
      targetType: "Comuna",
      targetLabel: `${pendingToggle.name} (${pendingToggle.profilesCount} perfiles)`,
      reason,
    });

    setFeedback(
      `Comuna "${pendingToggle.name}" ${
        nextActive ? "activada" : "desactivada"
      } en vista previa y anotada en el registro.`
    );
    setPendingToggle(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          Para el lanzamiento inicial se destacan claramente las comunas
          habilitadas (como <strong>Los Ángeles</strong>) frente a las de
          próxima apertura.
        </p>

        <PermissionGate admin={admin} permission="communes:manage" mode="inline">
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setCreating(true)}
            disabled={creating}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Nueva comuna</span>
          </Button>
        </PermissionGate>
      </div>

      <div aria-live="polite">
        {feedback && (
          <DemoNotice
            title="Cambio aplicado en demostración"
            description={feedback}
          />
        )}
      </div>

      {creating && canManage && (
        <Card className="border-brand-200 p-5">
          <h2 className="text-base font-bold text-brand-950">
            Agregar nueva comuna
          </h2>
          <form
            onSubmit={handleCreate}
            noValidate
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <div>
              <label
                htmlFor="com-region"
                className="mb-1.5 block text-sm font-semibold text-brand-950"
              >
                Región
              </label>
              <select
                id="com-region"
                value={regionSlug}
                onChange={(e) => setRegionSlug(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-brand-950"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.slug}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              id="com-name"
              label="Nombre de la comuna"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setSlug(normalizeSlug(e.target.value));
                setErrors({});
              }}
              error={errors.name}
              placeholder="Ej. Mulchén"
            />
            <Input
              id="com-slug"
              label="Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              error={errors.slug}
              placeholder="mulchen"
            />
            <div className="flex gap-2 sm:col-span-3">
              <Button type="submit" variant="primary" size="md">
                Crear comuna
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setCreating(false)}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </Card>
      )}

      <DataTable
        caption="Listado de comunas y habilitación de lanzamiento"
        rows={communes}
        rowKey={(c) => c.id}
        emptyTitle="No se encontraron comunas"
        columns={[
          {
            key: "name",
            header: "Comuna y región",
            cell: (c) => (
              <div>
                <p className="font-semibold text-brand-950">{c.name}</p>
                <p className="text-xs text-slate-500">
                  {c.regionName} ·{" "}
                  <span translate="no" className="font-mono">
                    {c.slug}
                  </span>
                </p>
              </div>
            ),
          },
          {
            key: "launch",
            header: "Lanzamiento",
            cell: (c) => (
              <StatusBadge
                status={c.launchEnabled ? "launch_enabled" : "launch_pending"}
              />
            ),
          },
          {
            key: "status",
            header: "Estado",
            cell: (c) => (
              <StatusBadge
                status={c.active ? "active" : "inactive"}
                customLabel={c.active ? "Activa" : "Inactiva"}
              />
            ),
          },
          {
            key: "profiles",
            header: "Perfiles",
            className: "tabular-nums font-semibold text-brand-950",
            cell: (c) => c.profilesCount,
          },
          {
            key: "actions",
            header: "Acción",
            cell: (c) =>
              canManage ? (
                <button
                  type="button"
                  onClick={() => setPendingToggle(c)}
                  className="inline-flex min-h-10 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Power size={13} aria-hidden="true" />
                  <span>{c.active ? "Desactivar" : "Activar"}</span>
                </button>
              ) : (
                <span className="text-xs text-slate-400">Solo lectura</span>
              ),
          },
        ]}
        mobileCard={(c) => (
          <Card className="space-y-2.5 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-bold text-brand-950">{c.name}</p>
                <p className="text-xs text-slate-500">{c.regionName}</p>
              </div>
              <StatusBadge
                status={c.active ? "active" : "inactive"}
                customLabel={c.active ? "Activa" : "Inactiva"}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                status={c.launchEnabled ? "launch_enabled" : "launch_pending"}
              />
              <span className="text-xs tabular-nums text-slate-600">
                {c.profilesCount} perfiles
              </span>
            </div>
            {canManage && (
              <button
                type="button"
                onClick={() => setPendingToggle(c)}
                className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Power size={14} aria-hidden="true" />
                <span>{c.active ? "Desactivar comuna" : "Activar comuna"}</span>
              </button>
            )}
          </Card>
        )}
      />

      <ReasonDialog
        open={Boolean(pendingToggle)}
        title={
          pendingToggle?.active
            ? `Desactivar comuna "${pendingToggle.name}"`
            : `Activar comuna "${pendingToggle?.name ?? ""}"`
        }
        description={
          pendingToggle?.active
            ? "La comuna dejará de ofrecerse para nuevos perfiles. Los perfiles existentes no se eliminan."
            : "La comuna volverá a estar disponible en el directorio y registro."
        }
        warningText={
          pendingToggle?.active && pendingToggle.profilesCount > 0
            ? `Atención: hay ${pendingToggle.profilesCount} ${
                pendingToggle.profilesCount === 1
                  ? "perfil activo asociado"
                  : "perfiles activos asociados"
              } a ${pendingToggle.name}. No puede eliminarse mientras esté en uso.`
            : undefined
        }
        destructive={Boolean(pendingToggle?.active)}
        onConfirm={handleConfirmToggle}
        onCancel={() => setPendingToggle(null)}
      />
    </div>
  );
}

