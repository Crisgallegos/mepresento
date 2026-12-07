"use client";

import { AlertCircle, Upload } from "lucide-react";
import { useId, useState } from "react";
import { validateImageFile } from "@/lib/validation/panel";
import { cn } from "@/lib/utils/cn";
import type { PlanLimits } from "@/types";

export interface SelectedLocalImage {
  file: File;
  previewUrl: string;
  defaultTitle: string;
}

type Props = {
  limits: PlanLimits;
  remainingSlots: number;
  disabled?: boolean;
  onFilesAccepted: (items: SelectedLocalImage[]) => void;
};

export function ImageUploader({
  limits,
  remainingSlots,
  disabled = false,
  onFilesAccepted,
}: Props) {
  const inputId = useId();
  const [error, setError] = useState<string | null>(null);

  const maxMb = (limits.maxImageSizeBytes / (1024 * 1024)).toFixed(0);
  const acceptTypes = limits.allowedImageTypes.join(",");

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    event.target.value = "";

    const errors: string[] = [];
    const accepted: SelectedLocalImage[] = [];

    for (const file of files) {
      if (accepted.length >= remainingSlots) {
        errors.push(
          `Solo puedes agregar ${remainingSlots} ${
            remainingSlots === 1 ? "fotografía más" : "fotografías más"
          } según tu plan actual.`
        );
        break;
      }

      const validationError = validateImageFile(file, limits);
      if (validationError) {
        errors.push(validationError);
        continue;
      }

      const baseName = file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[-_]+/g, " ")
        .trim();

      accepted.push({
        file,
        previewUrl: URL.createObjectURL(file),
        defaultTitle: baseName || "Trabajo realizado",
      });
    }

    setError(errors.length > 0 ? errors.join(" ") : null);

    if (accepted.length > 0) {
      onFilesAccepted(accepted);
    }
  }

  return (
    <div className="space-y-3">
      <label
        htmlFor={inputId}
        className={cn(
          "flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-5 py-6 text-center transition-colors focus-within:ring-2 focus-within:ring-brand-600 focus-within:ring-offset-2 motion-reduce:transition-none",
          disabled
            ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400"
            : "border-brand-300 bg-brand-50/40 text-brand-950 hover:border-brand-500 hover:bg-brand-50"
        )}
      >
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white text-brand-700 shadow-xs ring-1 ring-brand-100">
          <Upload size={20} aria-hidden="true" />
        </span>

        <span className="text-base font-semibold">
          {disabled
            ? "Límite de fotografías alcanzado"
            : "Seleccionar fotografías desde tu celular o computador"}
        </span>

        <span className="text-sm text-slate-600">
          Formatos {limits.allowedImageExtensions.join(", ")} · Máximo {maxMb}{" "}
          MB por imagen · Vista previa local (modo demostración, no se envía a
          ningún servidor)
        </span>

        <input
          id={inputId}
          type="file"
          accept={acceptTypes}
          multiple={remainingSlots > 1}
          disabled={disabled}
          onChange={handleFileChange}
          className="sr-only"
        />
      </label>

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800"
        >
          <AlertCircle size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}

