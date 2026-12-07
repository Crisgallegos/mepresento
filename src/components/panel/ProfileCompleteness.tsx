import { ArrowRight, CheckCircle2, Circle } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { ProfileCompletenessResult } from "@/types";

export function ProfileCompleteness({
  completeness,
}: {
  completeness: ProfileCompletenessResult;
}) {
  const pendingSteps = completeness.steps.filter((s) => !s.completed);

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-brand-950">
            Estado de tu perfil
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {completeness.percentage === 100
              ? "Tu perfil tiene toda la información esencial completa."
              : `Te faltan ${pendingSteps.length} ${
                  pendingSteps.length === 1 ? "paso" : "pasos"
                } para dejar tu perfil listo para compartir.`}
          </p>
        </div>
        <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-bold tabular-nums text-brand-700">
          {completeness.percentage}% completo
        </span>
      </div>

      {/* Barra de progreso accesible */}
      <div
        role="progressbar"
        aria-label="Porcentaje de completitud del perfil"
        aria-valuenow={completeness.percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className="h-full rounded-full bg-brand-600 transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${completeness.percentage}%` }}
        />
      </div>

      {/* Lista de pasos */}
      <ul className="mt-5 divide-y divide-slate-100">
        {completeness.steps.map((step) => (
          <li
            key={step.id}
            className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              {step.completed ? (
                <CheckCircle2
                  size={20}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
              ) : (
                <Circle
                  size={20}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-slate-300"
                />
              )}
              <div>
                <p
                  className={
                    step.completed
                      ? "text-sm font-medium text-slate-500 line-through"
                      : "text-sm font-semibold text-brand-950"
                  }
                >
                  {step.label}
                </p>
                {!step.completed && (
                  <p className="text-sm text-slate-600">{step.description}</p>
                )}
              </div>
            </div>

            {!step.completed && (
              <Link
                href={step.href}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 self-start rounded-xl px-3 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 sm:self-center motion-reduce:transition-none"
              >
                <span>Completar</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}

