"use client";

import { AlertCircle, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  normalizeSlug,
  resolveUniqueSlug,
  validateSlug,
} from "@/lib/utils/slug";
import { cn } from "@/lib/utils/cn";

type Props = {
  id: string;
  value: string;
  initialSlug: string;
  sourceName: string;
  takenSlugs: string[];
  error?: string;
  onChange: (nextSlug: string) => void;
};

export function SlugField({
  id,
  value,
  initialSlug,
  sourceName,
  takenSlugs,
  error,
  onChange,
}: Props) {
  const validation = validateSlug(value);
  const normalizedValue = value.trim().toLowerCase();
  const isTaken =
    validation.valid &&
    normalizedValue !== initialSlug.toLowerCase() &&
    takenSlugs.includes(normalizedValue);

  const hasChanged = normalizedValue !== initialSlug.toLowerCase();

  function handleNormalizeFromName() {
    const suggested = resolveUniqueSlug(sourceName || value, takenSlugs);
    onChange(suggested);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="block text-sm font-semibold text-brand-950">
          Dirección pública de tu perfil
        </label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleNormalizeFromName}
        >
          <Sparkles size={15} aria-hidden="true" />
          <span>Generar desde mi nombre</span>
        </Button>
      </div>

      <div
        className={cn(
          "flex flex-col overflow-hidden rounded-xl border bg-white focus-within:ring-2 focus-within:ring-brand-600 sm:flex-row sm:items-center",
          error || isTaken ? "border-red-400" : "border-slate-300"
        )}
      >
        <span
          translate="no"
          className="border-b border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-500 sm:border-b-0 sm:border-r"
        >
          mepresento.cl/p/
        </span>
        <input
          id={id}
          name="slug"
          type="text"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => {
            if (value.trim()) {
              onChange(normalizeSlug(value));
            }
          }}
          aria-invalid={Boolean(error || isTaken)}
          aria-describedby={`${id}-help ${id}-status`}
          className="min-h-11 w-full flex-1 bg-transparent px-3.5 py-2 text-base text-brand-950 focus:outline-none"
          placeholder="juan-perez"
        />
      </div>

      {/* Vista previa de la dirección */}
      <p id={`${id}-help`} className="text-sm text-slate-600">
        Vista previa:{" "}
        <span translate="no" className="font-semibold text-brand-800">
          mepresento.cl/p/{value.trim() || "tu-direccion"}
        </span>
      </p>

      {/* Estado de disponibilidad (marcado como demostración) */}
      <div id={`${id}-status`} aria-live="polite" className="space-y-2">
        {error ? (
          <p className="flex items-start gap-2 text-sm font-medium text-red-700">
            <AlertCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </p>
        ) : isTaken ? (
          <p className="flex items-start gap-2 text-sm font-medium text-red-700">
            <AlertCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>
              Esta dirección ya está en uso. Prueba con{" "}
              <strong translate="no">
                {resolveUniqueSlug(value, takenSlugs)}
              </strong>{" "}
              (verificación de ejemplo en modo demostración).
            </span>
          </p>
        ) : validation.valid ? (
          <p className="flex items-start gap-2 text-sm text-emerald-700">
            <CheckCircle2 size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>
              Dirección disponible (verificación de ejemplo en modo demostración).
            </span>
          </p>
        ) : null}

        {hasChanged && validation.valid && !isTaken && (
          <p className="rounded-xl border border-brand-100 bg-brand-50/70 px-3.5 py-2.5 text-sm text-brand-900">
            Al cambiar tu dirección pública, cuando el sistema esté conectado, tu
            enlace anterior redirigirá automáticamente al nuevo para que tus
            tarjetas NFC y códigos QR ya entregados sigan funcionando.
          </p>
        )}
      </div>
    </div>
  );
}

