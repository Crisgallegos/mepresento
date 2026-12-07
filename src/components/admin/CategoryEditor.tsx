"use client";

import {
  ArrowDown,
  ArrowUp,
  Pencil,
  Plus,
  Power,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { useAuditLog } from "@/components/admin/AuditLogContext";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { ReasonDialog } from "@/components/admin/ReasonDialog";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { Input } from "@/components/ui/Input";
import { hasAdminPermission } from "@/lib/data/admin";
import { normalizeSlug } from "@/lib/utils/slug";
import { validateCategoryInput } from "@/lib/validation/admin";
import type { FieldErrors } from "@/lib/validation/panel";
import type { AdminAccount, AdminCategoryRecord } from "@/types";

export function CategoryEditor({
  initialCategories,
  admin,
}: {
  initialCategories: AdminCategoryRecord[];
  admin: AdminAccount;
}) {
  const { recordDemoAction } = useAuditLog();
  const [categories, setCategories] =
    useState<AdminCategoryRecord[]>(initialCategories);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [formErrors, setFormErrors] = useState<FieldErrors<"name" | "slug">>(
    {}
  );

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const [pendingToggle, setPendingToggle] =
    useState<AdminCategoryRecord | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const canManage = hasAdminPermission(admin, "categories:manage");

  function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanSlug = normalizeSlug(newSlug || newName);
    const errors = validateCategoryInput({
      name: newName,
      slug: cleanSlug,
      existingSlugs: categories.map((c) => c.slug),
    });
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const created: AdminCategoryRecord = {
      id: `acat-demo-${Date.now()}`,
      slug: cleanSlug,
      name: newName.trim(),
      active: true,
      profilesCount: 0,
      order: categories.length + 1,
      specialties: [],
      isExample: true,
    };

    setCategories((prev) => [...prev, created]);
    recordDemoAction({
      actionType: "update_category",
      actionLabel: "Creación de categoría",
      targetType: "Categoría",
      targetLabel: `${created.name} (/profesionales/${created.slug})`,
      reason: "Alta de nueva categoría en el catálogo (demostración).",
    });

    setCreating(false);
    setNewName("");
    setNewSlug("");
    setFeedback(
      `Categoría "${created.name}" creada en vista previa con slug /profesionales/${created.slug}.`
    );
  }

  function handleRenameSave(category: AdminCategoryRecord) {
    const errors = validateCategoryInput({
      name: renameValue,
      slug: category.slug,
      existingSlugs: [],
      isEditing: true,
    });
    if (errors.name) {
      setFeedback(errors.name);
      return;
    }

    const nextName = renameValue.trim();
    setCategories((prev) =>
      prev.map((c) => (c.id === category.id ? { ...c, name: nextName } : c))
    );
    recordDemoAction({
      actionType: "update_category",
      actionLabel: "Renombrado de categoría",
      targetType: "Categoría",
      targetLabel: `${category.name} → ${nextName} (slug /${category.slug} sin cambios)`,
      reason: "Actualización de nombre visible manteniendo URL pública intacta.",
    });
    setRenamingId(null);
    setFeedback(
      `Categoría renombrada a "${nextName}". Su slug "/${category.slug}" no cambió para no romper enlaces públicos.`
    );
  }

  function handleConfirmToggle(reason: string) {
    if (!pendingToggle) return;
    const nextActive = !pendingToggle.active;

    setCategories((prev) =>
      prev.map((c) =>
        c.id === pendingToggle.id ? { ...c, active: nextActive } : c
      )
    );

    recordDemoAction({
      actionType: "toggle_category",
      actionLabel: nextActive
        ? "Activación de categoría"
        : "Desactivación de categoría",
      targetType: "Categoría",
      targetLabel: `${pendingToggle.name} (${pendingToggle.profilesCount} perfiles)`,
      reason,
    });

    setFeedback(
      `Categoría "${pendingToggle.name}" ${
        nextActive ? "activada" : "desactivada"
      } en vista previa y anotada en el registro.`
    );
    setPendingToggle(null);
  }

  function handleMove(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= categories.length) return;
    setCategories((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next.map((c, idx) => ({ ...c, order: idx + 1 }));
    });
    setFeedback("Orden de categorías actualizado en vista previa.");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          El slug de una categoría forma parte de{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">
            /profesionales/[categoria]
          </code>{" "}
          y no cambia al renombrar. Categorías en uso nunca se eliminan.
        </p>

        <PermissionGate
          admin={admin}
          permission="categories:manage"
          mode="inline"
        >
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setCreating(true)}
            disabled={creating}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Nueva categoría</span>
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
            Crear nueva categoría
          </h2>
          <form
            onSubmit={handleCreate}
            noValidate
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <Input
              id="cat-new-name"
              label="Nombre visible"
              value={newName}
              onChange={(event) => {
                const v = event.target.value;
                setNewName(v);
                setNewSlug(normalizeSlug(v));
                setFormErrors({});
              }}
              error={formErrors.name}
              placeholder="Ej. Cerrajería"
            />
            <Input
              id="cat-new-slug"
              label="Slug para URL pública"
              value={newSlug}
              onChange={(event) => {
                setNewSlug(event.target.value);
                setFormErrors((p) => ({ ...p, slug: undefined }));
              }}
              error={formErrors.slug}
              hint={`URL: /profesionales/${newSlug || "slug"}`}
            />
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" variant="primary" size="md">
                Crear categoría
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

      {categories.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-base font-bold text-brand-950">
            No hay categorías cargadas
          </p>
        </Card>
      ) : (
        <ul className="space-y-3">
          {categories.map((category, index) => {
            const isRenaming = renamingId === category.id;

            return (
              <li key={category.id}>
                <Card className="p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 space-y-2">
                      {isRenaming ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <label htmlFor={`rename-${category.id}`} className="sr-only">
                            Nuevo nombre para {category.name}
                          </label>
                          <input
                            id={`rename-${category.id}`}
                            value={renameValue}
                            onChange={(e) => setRenameValue(e.target.value)}
                            className="min-h-11 rounded-xl border border-slate-300 px-3 py-2 text-sm text-brand-950"
                          />
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleRenameSave(category)}
                          >
                            Guardar
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setRenamingId(null)}
                          >
                            Cancelar
                          </Button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-semibold tabular-nums text-slate-600">
                            {index + 1}
                          </span>
                          <h2 className="text-base font-bold text-brand-950">
                            {category.name}
                          </h2>
                          <StatusBadge
                            status={category.active ? "active" : "inactive"}
                            customLabel={category.active ? "Activa" : "Inactiva"}
                          />
                        </div>
                      )}

                      <p className="text-xs text-slate-600">
                        URL:{" "}
                        <span translate="no" className="font-mono font-medium">
                          /profesionales/{category.slug}
                        </span>{" "}
                        ·{" "}
                        <strong className="tabular-nums">
                          {category.profilesCount}
                        </strong>{" "}
                        {category.profilesCount === 1
                          ? "perfil en uso"
                          : "perfiles en uso"}
                      </p>

                      {category.specialties.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {category.specialties.map((spec) => (
                            <span
                              key={spec.id}
                              className="rounded-lg bg-surface px-2.5 py-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200/80"
                            >
                              {spec.name} ({spec.profilesCount})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {canManage && (
                      <div className="flex flex-wrap items-center gap-1.5 lg:shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMove(index, -1)}
                          disabled={index === 0}
                          aria-label={`Subir ${category.name}`}
                          className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                        >
                          <ArrowUp size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMove(index, 1)}
                          disabled={index === categories.length - 1}
                          aria-label={`Bajar ${category.name}`}
                          className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                        >
                          <ArrowDown size={15} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(category.id);
                            setRenameValue(category.name);
                          }}
                          aria-label={`Renombrar ${category.name}`}
                          className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-brand-950 hover:bg-slate-50"
                        >
                          <Pencil size={14} aria-hidden="true" />
                          <span>Renombrar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingToggle(category)}
                          className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Power size={14} aria-hidden="true" />
                          <span>
                            {category.active ? "Desactivar" : "Activar"}
                          </span>
                        </button>
                        {category.profilesCount === 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setCategories((prev) =>
                                prev.filter((c) => c.id !== category.id)
                              );
                              setFeedback(
                                `Categoría sin uso "${category.name}" quitada en vista previa.`
                              );
                            }}
                            aria-label={`Eliminar categoría sin uso ${category.name}`}
                            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-red-200 bg-white text-red-700 hover:bg-red-50"
                          >
                            <Trash2 size={15} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <ReasonDialog
        open={Boolean(pendingToggle)}
        title={
          pendingToggle?.active
            ? `Desactivar categoría "${pendingToggle.name}"`
            : `Activar categoría "${pendingToggle?.name ?? ""}"`
        }
        description={
          pendingToggle?.active
            ? "La categoría dejará de ofrecerse a nuevos profesionales. Los perfiles existentes conservarán su clasificación."
            : "La categoría volverá a estar disponible para nuevos registros y búsquedas."
        }
        warningText={
          pendingToggle?.active && pendingToggle.profilesCount > 0
            ? `Atención: esta categoría tiene actualmente ${pendingToggle.profilesCount} ${
                pendingToggle.profilesCount === 1
                  ? "perfil activo asociado"
                  : "perfiles activos asociados"
              }. No se puede eliminar mientras esté en uso.`
            : undefined
        }
        destructive={Boolean(pendingToggle?.active)}
        onConfirm={handleConfirmToggle}
        onCancel={() => setPendingToggle(null)}
      />
    </div>
  );
}

