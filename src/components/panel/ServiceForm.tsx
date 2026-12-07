"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/utils/cn";
import {
  type FieldErrors,
  formatClpInput,
  type ServiceFieldKey,
  type ServiceFormValues,
  validateServiceForm,
} from "@/lib/validation/panel";
import type { Service } from "@/types";

type Props = {
  initialService?: Service;
  onSave: (data: Omit<Service, "id" | "professionalId">) => void;
  onCancel: () => void;
};

export function ServiceForm({ initialService, onSave, onCancel }: Props) {
  const [values, setValues] = useState<ServiceFormValues>({
    title: initialService?.title ?? "",
    description: initialService?.description ?? "",
    referencePriceClp: initialService?.referencePriceClp
      ? initialService.referencePriceClp.toLocaleString("es-CL")
      : "",
    priceNote: initialService?.priceNote ?? "",
  });
  const [errors, setErrors] = useState<FieldErrors<ServiceFieldKey>>({});

  function updateField<K extends keyof ServiceFormValues>(
    field: K,
    nextValue: ServiceFormValues[K]
  ) {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateServiceForm(values);
    setErrors(nextErrors);

    const firstKey = Object.keys(nextErrors)[0] as ServiceFieldKey | undefined;
    if (firstKey) {
      document.getElementById(`servicio-${firstKey}`)?.focus();
      return;
    }

    const priceDigits = values.referencePriceClp.replace(/\D/g, "");
    onSave({
      title: values.title.trim(),
      description: values.description.trim() || undefined,
      referencePriceClp: priceDigits ? Number(priceDigits) : undefined,
      priceNote: values.priceNote.trim() || undefined,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Input
        id="servicio-title"
        name="title"
        label="Nombre del servicio"
        required
        value={values.title}
        onChange={(event) => updateField("title", event.target.value)}
        error={errors.title}
        placeholder="Ej. Instalación de enchufes y luminarias"
      />

      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor="servicio-description"
            className="text-sm font-semibold text-brand-950"
          >
            Descripción (opcional)
          </label>
          <span className="text-xs tabular-nums text-slate-500">
            {values.description.length} / 260
          </span>
        </div>
        <textarea
          id="servicio-description"
          name="description"
          rows={3}
          maxLength={280}
          value={values.description}
          onChange={(event) => updateField("description", event.target.value)}
          aria-invalid={Boolean(errors.description)}
          placeholder="Cuenta brevemente qué incluye este trabajo…"
          className={cn(
            "w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-brand-950 placeholder:text-slate-400",
            errors.description ? "border-red-400" : "border-slate-300"
          )}
        />
        {errors.description && (
          <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">
            {errors.description}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="servicio-referencePriceClp"
          name="referencePriceClp"
          label="Precio referencial en CLP (opcional)"
          type="text"
          inputMode="numeric"
          value={values.referencePriceClp}
          onChange={(event) =>
            updateField("referencePriceClp", formatClpInput(event.target.value))
          }
          error={errors.referencePriceClp}
          hint="Solo número en pesos chilenos. Ej. 25.000"
          placeholder="25.000"
        />

        <Input
          id="servicio-priceNote"
          name="priceNote"
          label="Aclaración del precio (opcional)"
          value={values.priceNote}
          onChange={(event) => updateField("priceNote", event.target.value)}
          error={errors.priceNote}
          placeholder="Ej. Desde por visita base"
        />
      </div>

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" size="md" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary" size="md">
          {initialService ? "Actualizar servicio" : "Agregar servicio"}
        </Button>
      </div>
    </form>
  );
}

