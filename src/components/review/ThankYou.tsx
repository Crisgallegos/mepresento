import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { Stars } from "@/components/ui/Stars";
import { formatPublicReviewerName } from "@/lib/validation/review";
import type { ReviewSubmission } from "@/types";

type Props = {
  professionalName: string;
  submission: ReviewSubmission;
  onReset: () => void;
};

export function ThankYou({ professionalName, submission, onReset }: Props) {
  const displayName = formatPublicReviewerName(
    submission.publicNameMode,
    submission.clientName
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className="space-y-6 py-2 text-center"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
        <CheckCircle2 size={30} aria-hidden="true" />
      </span>

      <div className="space-y-2">
        <h1 className="text-balance text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
          ¡Gracias por compartir tu opinión!
        </h1>
        <p className="text-base leading-relaxed text-slate-600">
          Así se vería tu evaluación para{" "}
          <span className="font-semibold text-brand-950">
            {professionalName}
          </span>{" "}
          una vez conectada la base de datos.
        </p>
      </div>

      <DemoNotice
        title="Modo demostración: esta opinión no se guardó"
        description="El formulario validó correctamente tus datos, pero todavía no hay servidor conectado para publicarla."
        className="text-left"
      />

      <div className="rounded-2xl border border-slate-200 bg-surface p-5 text-left">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Stars rating={submission.rating} size={18} />
          <span className="text-sm font-medium text-slate-600">
            Publicado como: <strong className="text-brand-950">{displayName}</strong>
          </span>
        </div>

        {submission.comment ? (
          <p className="mt-3 break-words text-base leading-relaxed text-slate-700">
            “{submission.comment}”
          </p>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            Calificación sin comentario escrito.
          </p>
        )}
      </div>

      <Button
        type="button"
        variant="secondary"
        size="md"
        onClick={onReset}
        className="w-full touch-manipulation sm:w-auto"
      >
        Volver al formulario de demostración
      </Button>
    </div>
  );
}

