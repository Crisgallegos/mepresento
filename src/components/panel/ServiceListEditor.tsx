"use client";

import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/panel/ConfirmDialog";
import { ServiceForm } from "@/components/panel/ServiceForm";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  createServiceAction,
  deleteServiceAction,
  reorderServicesAction,
  updateServiceAction,
} from "@/lib/actions/panel";
import type { PlanLimits, Service } from "@/types";

type Props = {
  professionalId: string;
  initialServices: Service[];
  limits: PlanLimits;
};

const clpFormatter = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

export function ServiceListEditor({
  professionalId,
  initialServices,
  limits,
}: Props) {
  const [services, setServices] = useState<Service[]>(initialServices);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Service | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const hasProfile = Boolean(professionalId);
  const atLimit = services.length >= limits.maxServices;

  function toFormValues(data: Omit<Service, "id" | "professionalId">) {
    return {
      title: data.title,
      description: data.description ?? "",
      referencePriceClp:
        data.referencePriceClp !== undefined ? String(data.referencePriceClp) : "",
      priceNote: data.priceNote ?? "",
    };
  }

  function handleCreate(data: Omit<Service, "id" | "professionalId">) {
    setFeedback(null);
    startTransition(async () => {
      const res = await createServiceAction(toFormValues(data));
      if (res.status === "error" || !res.data) {
        setFeedback({ tone: "error", text: res.message });
        return;
      }
      setServices((prev) => [...prev, res.data!]);
      setCreating(false);
      setFeedback({ tone: "ok", text: res.message });
      setStatusMessage(res.message);
    });
  }

  function handleUpdate(
    id: string,
    data: Omit<Service, "id" | "professionalId">
  ) {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateServiceAction(id, toFormValues(data));
      if (res.status === "error" || !res.data) {
        setFeedback({ tone: "error", text: res.message });
        return;
      }
      setServices((prev) =>
        prev.map((item) => (item.id === id ? res.data! : item))
      );
      setEditingId(null);
      setFeedback({ tone: "ok", text: res.message });
      setStatusMessage(res.message);
    });
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return;
    const idToDelete = pendingDelete.id;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteServiceAction(idToDelete);
      if (res.status === "error") {
        setFeedback({ tone: "error", text: res.message });
        setPendingDelete(null);
        return;
      }
      setServices((prev) => prev.filter((item) => item.id !== idToDelete));
      setPendingDelete(null);
      setFeedback({ tone: "ok", text: res.message });
      setStatusMessage(res.message);
    });
  }

  function handleMove(index: number, direction: -1 | 1) {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= services.length) return;
    const next = [...services];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setServices(next);
    setStatusMessage("Orden de servicios actualizado.");
    startTransition(async () => {
      const res = await reorderServicesAction(next.map((s) => s.id));
      if (res.status === "error") {
        setFeedback({ tone: "error", text: res.message });
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
            Tus servicios
          </h1>
          <p className="mt-1 text-base text-slate-600">
            Muestra con claridad los trabajos que realizas y, si quieres, un
            valor referencial.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-brand-50 px-3 py-1.5 text-sm font-semibold tabular-nums text-brand-800">
            {services.length} de {limits.maxServices} servicios
          </span>
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!hasProfile || atLimit || creating || isPending}
            onClick={() => {
              setEditingId(null);
              setCreating(true);
            }}
          >
            <Plus size={18} aria-hidden="true" />
            <span>Agregar servicio</span>
          </Button>
        </div>
      </div>

      {/* Aviso de límite del plan */}
      {atLimit && (
        <div
          role="note"
          className="rounded-2xl border border-brand-200 bg-brand-50/80 px-4 py-3.5 text-sm text-brand-950"
        >
          <p className="font-semibold">
            Alcanzaste el límite de {limits.maxServices} servicios de tu{" "}
            {limits.planName}.
          </p>
          <p className="mt-0.5 text-brand-900">
            Para publicar más servicios podrás elegir un plan superior cuando
            habilitemos las suscripciones. Mientras tanto, puedes editar,
            reordenar o eliminar los actuales.
          </p>
        </div>
      )}

      {!hasProfile && (
        <Card className="border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
          <p className="font-semibold">Primero crea tu perfil profesional</p>
          <p className="mt-1">
            Completa tus datos básicos en <strong>Tu perfil</strong> para activar tu periodo de prueba gratuita de 90 días y comenzar a publicar servicios.
          </p>
          <div className="mt-3">
            <ButtonLink href="/panel/perfil" variant="primary" size="sm">
              Completar mi perfil
            </ButtonLink>
          </div>
        </Card>
      )}

      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={
            feedback.tone === "error"
              ? "rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              : "rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
          }
        >
          {feedback.text}
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {/* Formulario de creación */}
      {creating && (
        <Card className="border-brand-200 p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-brand-950">
            Nuevo servicio
          </h2>
          <ServiceForm
            onSave={handleCreate}
            onCancel={() => setCreating(false)}
          />
        </Card>
      )}

      {/* Estado vacío o lista */}
      {services.length === 0 ? (
        <Card className="p-8 text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <Briefcase size={22} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-brand-950">
            Aún no has agregado servicios
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Publicar tus trabajos principales ayuda a que tus clientes sepan en
            qué puedes ayudarlos antes de escribirte por WhatsApp.
          </p>
          {!creating && (
            <div className="mt-5">
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => setCreating(true)}
              >
                <Plus size={18} aria-hidden="true" />
                <span>Agregar mi primer servicio</span>
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <ul className="space-y-3">
          {services.map((service, index) => {
            const isEditing = editingId === service.id;

            return (
              <li key={service.id}>
                <Card className="p-5">
                  {isEditing ? (
                    <div>
                      <h2 className="mb-4 text-base font-bold text-brand-950">
                        Editar servicio
                      </h2>
                      <ServiceForm
                        initialService={service}
                        onSave={(data) => handleUpdate(service.id, data)}
                        onCancel={() => setEditingId(null)}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 text-xs font-semibold tabular-nums text-slate-600">
                            {index + 1}
                          </span>
                          <h2 className="text-base font-bold text-brand-950">
                            {service.title}
                          </h2>
                        </div>

                        {service.description && (
                          <p className="text-sm leading-relaxed text-slate-600">
                            {service.description}
                          </p>
                        )}

                        {service.referencePriceClp !== undefined && (
                          <p className="text-sm font-semibold tabular-nums text-brand-800">
                            Referencial:{" "}
                            {clpFormatter.format(service.referencePriceClp)}
                            {service.priceNote && (
                              <span className="font-normal text-slate-500">
                                {" "}
                                · {service.priceNote}
                              </span>
                            )}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0">
                        <button
                          type="button"
                          onClick={() => handleMove(index, -1)}
                          disabled={index === 0}
                          aria-label={`Subir ${service.title}`}
                          className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                        >
                          <ArrowUp size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMove(index, 1)}
                          disabled={index === services.length - 1}
                          aria-label={`Bajar ${service.title}`}
                          className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
                        >
                          <ArrowDown size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setCreating(false);
                            setEditingId(service.id);
                          }}
                          aria-label={`Editar ${service.title}`}
                          className="inline-flex h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-brand-950 transition-colors hover:bg-slate-50 motion-reduce:transition-none"
                        >
                          <Pencil size={15} aria-hidden="true" />
                          <span>Editar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDelete(service)}
                          aria-label={`Eliminar ${service.title}`}
                          className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-red-200 bg-white text-red-700 transition-colors hover:bg-red-50 motion-reduce:transition-none"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="¿Eliminar este servicio?"
        description={
          pendingDelete
            ? `Se quitará "${pendingDelete.title}" de tu listado de servicios.`
            : ""
        }
        confirmLabel="Sí, eliminar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}

