"use client";

import { Archive, Pencil, Save } from "lucide-react";
import { useState } from "react";
import { useAuditLog } from "@/components/admin/AuditLogContext";
import { DataTable } from "@/components/admin/DataTable";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { ReasonDialog } from "@/components/admin/ReasonDialog";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PlanComparison } from "@/components/panel/billing/PlanComparison";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { Input } from "@/components/ui/Input";
import { hasAdminPermission } from "@/lib/data/admin";
import { cn } from "@/lib/utils/cn";
import {
  type AdminPlanFieldKey,
  type AdminPlanFormValues,
  validateAdminPlanInput,
} from "@/lib/validation/admin";
import type { FieldErrors } from "@/lib/validation/panel";
import type {
  AdminAccount,
  AdminPlanRecord,
  AdminPlanStatus,
  AdminSubscriptionRecord,
  PlanDefinition,
  SubscriptionStatus,
} from "@/types";

const clpFormatter = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

export function PlanEditor({
  initialPlans,
  initialSubscriptions,
  admin,
}: {
  initialPlans: AdminPlanRecord[];
  initialSubscriptions: AdminSubscriptionRecord[];
  admin: AdminAccount;
}) {
  const { recordDemoAction } = useAuditLog();
  const [plans, setPlans] = useState<AdminPlanRecord[]>(initialPlans);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<AdminPlanFormValues | null>(null);
  const [formStatus, setFormStatus] = useState<AdminPlanStatus>("available");
  const [formErrors, setFormErrors] = useState<FieldErrors<AdminPlanFieldKey>>(
    {}
  );

  const [pendingSave, setPendingSave] = useState<AdminPlanRecord | null>(null);
  const [pendingArchive, setPendingArchive] = useState<AdminPlanRecord | null>(
    null
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [subFilter, setSubFilter] = useState<"all" | SubscriptionStatus>("all");

  const canManage = hasAdminPermission(admin, "plans:manage");

  function startEdit(plan: AdminPlanRecord) {
    setEditingPlanId(plan.id);
    setFormStatus(plan.status);
    setFormValues({
      name: plan.name,
      description: plan.description,
      referenceMonthlyPriceClp:
        plan.referenceMonthlyPriceClp !== undefined
          ? String(plan.referenceMonthlyPriceClp)
          : "",
      referenceAnnualPriceClp:
        plan.referenceAnnualPriceClp !== undefined
          ? String(plan.referenceAnnualPriceClp)
          : "",
      maxServices: String(plan.maxServices),
      maxGalleryImages: String(plan.maxGalleryImages),
      maxImageSizeMb: String(plan.maxImageSizeMb),
      featuresText: plan.features.join("\n"),
    });
    setFormErrors({});
  }

  function handleFormSubmit(
    event: React.FormEvent<HTMLFormElement>,
    plan: AdminPlanRecord
  ) {
    event.preventDefault();
    if (!formValues) return;
    const errors = validateAdminPlanInput(formValues);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;
    setPendingSave(plan);
  }

  function handleConfirmSave(reason: string) {
    if (!pendingSave || !formValues) return;
    const monthly = formValues.referenceMonthlyPriceClp.trim()
      ? Number(formValues.referenceMonthlyPriceClp.replace(/\D/g, ""))
      : undefined;
    const annual = formValues.referenceAnnualPriceClp.trim()
      ? Number(formValues.referenceAnnualPriceClp.replace(/\D/g, ""))
      : undefined;

    const updatedFeatures = formValues.featuresText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    setPlans((prev) =>
      prev.map((p) =>
        p.id === pendingSave.id
          ? {
              ...p,
              version: p.version + 1,
              name: formValues.name.trim(),
              description: formValues.description.trim(),
              referenceMonthlyPriceClp: monthly,
              referenceAnnualPriceClp: annual,
              maxServices: Number(formValues.maxServices),
              maxGalleryImages: Number(formValues.maxGalleryImages),
              maxImageSizeMb: Number(formValues.maxImageSizeMb),
              features: updatedFeatures,
              status: formStatus,
            }
          : p
      )
    );

    recordDemoAction({
      actionType: "update_plan",
      actionLabel: "Actualización de plan y límites",
      targetType: "Plan",
      targetLabel: `${formValues.name.trim()} (v${pendingSave.version + 1})`,
      reason,
    });

    setFeedback(
      `Plan "${formValues.name.trim()}" actualizado a v${
        pendingSave.version + 1
      } en vista previa. Los ${
        pendingSave.activeSubscribersCount
      } suscriptores actuales conservarían sus condiciones hasta su próxima renovación.`
    );
    setPendingSave(null);
    setEditingPlanId(null);
    setFormValues(null);
  }

  function handleConfirmArchive(reason: string) {
    if (!pendingArchive) return;
    setPlans((prev) =>
      prev.map((p) =>
        p.id === pendingArchive.id ? { ...p, status: "archived" } : p
      )
    );

    recordDemoAction({
      actionType: "archive_plan",
      actionLabel: "Archivo de plan",
      targetType: "Plan",
      targetLabel: pendingArchive.name,
      reason,
    });

    setFeedback(
      `Plan "${pendingArchive.name}" archivado en vista previa. No admite nuevos suscriptores, pero mantiene intactos a los vigentes.`
    );
    setPendingArchive(null);
  }

  // Vista previa reutilizando PlanComparison del panel profesional
  const previewPlans: PlanDefinition[] = plans
    .filter((p) => p.status !== "archived")
    .map((p) => ({
      id: p.id,
      name: p.name,
      tagline: p.description,
      referenceMonthlyPriceClp: p.referenceMonthlyPriceClp,
      available: p.status === "available",
      limits: {
        maxServices: p.maxServices,
        maxGalleryImages: p.maxGalleryImages,
      },
      features: p.features,
    }));

  const filteredSubs = initialSubscriptions.filter((s) =>
    subFilter === "all" ? true : s.status === subFilter
  );

  return (
    <div className="space-y-8">
      <div aria-live="polite">
        {feedback && (
          <DemoNotice
            title="Cambio registrado en demostración"
            description={feedback}
          />
        )}
      </div>

      {/* Lista editable de planes */}
      <section aria-labelledby="planes-editor-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="planes-editor-heading"
            className="text-lg font-bold text-brand-950"
          >
            Configuración de planes y límites
          </h2>
          <p className="text-xs text-slate-500">
            Un plan con suscriptores nunca se elimina: solo se archiva.
          </p>
        </div>

        <ul className="space-y-4">
          {plans.map((plan) => {
            const isEditing = editingPlanId === plan.id && formValues !== null;

            return (
              <li key={plan.id}>
                <Card className="p-5 sm:p-6">
                  {isEditing ? (
                    <form
                      onSubmit={(e) => handleFormSubmit(e, plan)}
                      noValidate
                      className="space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-brand-950">
                          Editando {plan.name} (v{plan.version})
                        </h3>
                        <span className="text-xs font-medium text-amber-800">
                          Suscriptores actuales: {plan.activeSubscribersCount}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Input
                          id="plan-name"
                          label="Nombre del plan"
                          value={formValues.name}
                          onChange={(e) =>
                            setFormValues({ ...formValues, name: e.target.value })
                          }
                          error={formErrors.name}
                        />
                        <div>
                          <label
                            htmlFor="plan-status"
                            className="mb-1.5 block text-sm font-semibold text-brand-950"
                          >
                            Estado del plan
                          </label>
                          <select
                            id="plan-status"
                            value={formStatus}
                            onChange={(e) =>
                              setFormStatus(e.target.value as AdminPlanStatus)
                            }
                            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-brand-950"
                          >
                            <option value="draft">Borrador</option>
                            <option value="available">Disponible</option>
                            <option value="archived">Archivado</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <Input
                            id="plan-desc"
                            label="Descripción breve"
                            value={formValues.description}
                            onChange={(e) =>
                              setFormValues({
                                ...formValues,
                                description: e.target.value,
                              })
                            }
                            error={formErrors.description}
                          />
                        </div>

                        <Input
                          id="plan-monthly"
                          label="Precio mensual referencial (CLP)"
                          inputMode="numeric"
                          value={formValues.referenceMonthlyPriceClp}
                          onChange={(e) =>
                            setFormValues({
                              ...formValues,
                              referenceMonthlyPriceClp: e.target.value.replace(
                                /\D/g,
                                ""
                              ),
                            })
                          }
                          error={formErrors.referenceMonthlyPriceClp}
                          hint="Hipótesis comercial; se mostrará como Precio referencial."
                        />
                        <Input
                          id="plan-annual"
                          label="Precio anual referencial (CLP, opcional)"
                          inputMode="numeric"
                          value={formValues.referenceAnnualPriceClp}
                          onChange={(e) =>
                            setFormValues({
                              ...formValues,
                              referenceAnnualPriceClp: e.target.value.replace(
                                /\D/g,
                                ""
                              ),
                            })
                          }
                          error={formErrors.referenceAnnualPriceClp}
                        />

                        <Input
                          id="plan-services"
                          label="Máximo de servicios"
                          inputMode="numeric"
                          value={formValues.maxServices}
                          onChange={(e) =>
                            setFormValues({
                              ...formValues,
                              maxServices: e.target.value.replace(/\D/g, ""),
                            })
                          }
                          error={formErrors.maxServices}
                        />
                        <Input
                          id="plan-gallery"
                          label="Máximo de fotografías"
                          inputMode="numeric"
                          value={formValues.maxGalleryImages}
                          onChange={(e) =>
                            setFormValues({
                              ...formValues,
                              maxGalleryImages: e.target.value.replace(/\D/g, ""),
                            })
                          }
                          error={formErrors.maxGalleryImages}
                        />
                        <Input
                          id="plan-mb"
                          label="Tamaño máximo por imagen (MB)"
                          inputMode="numeric"
                          value={formValues.maxImageSizeMb}
                          onChange={(e) =>
                            setFormValues({
                              ...formValues,
                              maxImageSizeMb: e.target.value.replace(/\D/g, ""),
                            })
                          }
                          error={formErrors.maxImageSizeMb}
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="plan-features"
                          className="mb-1.5 block text-sm font-semibold text-brand-950"
                        >
                          Características incluidas (una por línea)
                        </label>
                        <textarea
                          id="plan-features"
                          rows={4}
                          value={formValues.featuresText}
                          onChange={(e) =>
                            setFormValues({
                              ...formValues,
                              featuresText: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-brand-950"
                        />
                        {formErrors.featuresText && (
                          <p
                            role="alert"
                            className="mt-1 text-sm font-medium text-red-700"
                          >
                            {formErrors.featuresText}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Button type="submit" variant="primary" size="md">
                          <Save size={15} aria-hidden="true" />
                          <span>Guardar cambios</span>
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="md"
                          onClick={() => {
                            setEditingPlanId(null);
                            setFormValues(null);
                          }}
                        >
                          Cancelar
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-brand-950">
                            {plan.name}
                          </h3>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-600">
                            v{plan.version}
                          </span>
                          <StatusBadge status={plan.status} />
                        </div>
                        <p className="text-sm text-slate-600">
                          {plan.description}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs tabular-nums text-slate-700">
                          <span>
                            Mensual referencial:{" "}
                            <strong>
                              {plan.referenceMonthlyPriceClp !== undefined
                                ? clpFormatter.format(
                                    plan.referenceMonthlyPriceClp
                                  )
                                : "Por definir"}
                            </strong>
                          </span>
                          {plan.referenceAnnualPriceClp !== undefined && (
                            <span>
                              Anual referencial:{" "}
                              <strong>
                                {clpFormatter.format(
                                  plan.referenceAnnualPriceClp
                                )}
                              </strong>
                            </span>
                          )}
                          <span>
                            Límites: {plan.maxServices} servicios ·{" "}
                            {plan.maxGalleryImages} fotos ·{" "}
                            {plan.maxImageSizeMb} MB
                          </span>
                          <span>
                            Suscriptores vigentes:{" "}
                            <strong>{plan.activeSubscribersCount}</strong>
                          </span>
                        </div>
                      </div>

                      <PermissionGate
                        admin={admin}
                        permission="plans:manage"
                        mode="inline"
                      >
                        <div className="flex flex-wrap gap-2 lg:shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(plan)}
                            className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-brand-950 hover:bg-slate-50"
                          >
                            <Pencil size={14} aria-hidden="true" />
                            <span>Editar</span>
                          </button>
                          {plan.status !== "archived" && (
                            <button
                              type="button"
                              onClick={() => setPendingArchive(plan)}
                              className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Archive size={14} aria-hidden="true" />
                              <span>Archivar</span>
                            </button>
                          )}
                        </div>
                      </PermissionGate>
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Vista previa reutilizando PlanComparison del panel profesional */}
      {previewPlans.length > 0 && (
        <section
          aria-labelledby="vista-previa-planes-heading"
          className="rounded-3xl border border-dashed border-brand-200 bg-white p-5 sm:p-6"
        >
          <p
            id="vista-previa-planes-heading"
            className="mb-4 text-xs font-semibold uppercase tracking-wide text-brand-700"
          >
            Vista previa: así lo verá el profesional en /panel/suscripcion
          </p>
          <PlanComparison plans={previewPlans} currentPlanId="basico" />
        </section>
      )}

      {/* Lista de suscripciones */}
      <section aria-labelledby="suscripciones-heading" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2
            id="suscripciones-heading"
            className="text-lg font-bold text-brand-950"
          >
            Suscripciones vigentes y pruebas
          </h2>

          <div
            role="group"
            aria-label="Filtrar suscripciones por estado"
            className="flex flex-wrap gap-1.5"
          >
            {(
              [
                { id: "all", label: "Todas" },
                { id: "trial", label: "Prueba gratuita" },
                { id: "active", label: "Activas" },
                { id: "expired", label: "Vencidas" },
                { id: "canceled", label: "Canceladas" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={subFilter === opt.id}
                onClick={() => setSubFilter(opt.id)}
                className={cn(
                  "min-h-11 touch-manipulation rounded-xl border px-3 py-1.5 text-sm font-semibold transition-colors motion-reduce:transition-none",
                  subFilter === opt.id
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <DataTable
          caption="Listado de suscripciones de profesionales"
          rows={filteredSubs}
          rowKey={(sub) => sub.id}
          emptyTitle="No hay suscripciones en este estado"
          columns={[
            {
              key: "pro",
              header: "Profesional",
              cell: (sub) => (
                <p className="font-semibold text-brand-950">
                  {sub.professionalName}
                </p>
              ),
            },
            {
              key: "plan",
              header: "Plan y versión",
              cell: (sub) => (
                <span className="tabular-nums text-slate-700">
                  {sub.planName} (v{sub.planVersion})
                </span>
              ),
            },
            {
              key: "status",
              header: "Estado",
              cell: (sub) => <StatusBadge status={sub.status} />,
            },
            {
              key: "date",
              header: "Renovación / término",
              className: "tabular-nums text-slate-600",
              cell: (sub) => (
                <span>
                  {sub.renewsOrEndsAt}
                  {sub.trialDaysRemaining !== undefined
                    ? ` (${sub.trialDaysRemaining} días restantes)`
                    : ""}
                </span>
              ),
            },
          ]}
          mobileCard={(sub) => (
            <Card className="space-y-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-brand-950">
                  {sub.professionalName}
                </p>
                <StatusBadge status={sub.status} />
              </div>
              <p className="text-xs tabular-nums text-slate-600">
                {sub.planName} (v{sub.planVersion}) · {sub.renewsOrEndsAt}
              </p>
            </Card>
          )}
        />
      </section>

      <ReasonDialog
        open={Boolean(pendingSave)}
        title={`Guardar cambios en ${pendingSave?.name ?? ""}`}
        description="Los nuevos precios o límites aplicarán a nuevas suscripciones y a renovaciones futuras con aviso previo."
        warningText={
          pendingSave && pendingSave.activeSubscribersCount > 0
            ? `Este plan tiene ${pendingSave.activeSubscribersCount} suscriptores vigentes. Sus condiciones actuales se respetarán hasta su próxima renovación y nunca se eliminarán servicios ni fotos ya publicados.`
            : undefined
        }
        confirmLabel="Guardar nueva versión"
        onConfirm={handleConfirmSave}
        onCancel={() => setPendingSave(null)}
      />

      <ReasonDialog
        open={Boolean(pendingArchive)}
        title={`Archivar plan "${pendingArchive?.name ?? ""}"`}
        description="El plan dejará de ofrecerse a nuevos usuarios, pero los suscriptores actuales conservarán sus condiciones."
        warningText={
          pendingArchive && pendingArchive.activeSubscribersCount > 0
            ? `Hay ${pendingArchive.activeSubscribersCount} suscriptores activos en este plan.`
            : undefined
        }
        confirmLabel="Archivar plan"
        destructive
        onConfirm={handleConfirmArchive}
        onCancel={() => setPendingArchive(null)}
      />

      {!canManage && (
        <p className="text-xs text-slate-500">
          Estás viendo este módulo en modo solo lectura según tu perfil (
          {admin.roleLabel}).
        </p>
      )}
    </div>
  );
}

