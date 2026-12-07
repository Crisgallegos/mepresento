"use client";

import { Check, Clock } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { cn } from "@/lib/utils/cn";
import type { PlanDefinition } from "@/types";

const clpFormatter = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

export function PlanComparison({
  plans,
  currentPlanId,
}: {
  plans: PlanDefinition[];
  currentPlanId: string;
}) {
  const [selectedDemoPlan, setSelectedDemoPlan] = useState<string | null>(null);

  return (
    <section aria-labelledby="comparacion-planes-heading" className="space-y-4">
      <div>
        <h2
          id="comparacion-planes-heading"
          className="text-lg font-bold text-brand-950"
        >
          Planes disponibles
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Los valores mostrados son precios referenciales sujetos a definición
          comercial. Todavía no se realizan cobros en línea.
        </p>
      </div>

      <div aria-live="polite">
        {selectedDemoPlan && (
          <DemoNotice
            title="Modo demostración: cambios de plan aún no habilitados"
            description={`Seleccionaste ${selectedDemoPlan}. En esta etapa no existe pasarela de pago ni cobros reales.`}
          />
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {plans.map((plan) => {
          const isCurrent = plan.id === currentPlanId;

          return (
            <Card
              key={plan.id}
              className={cn(
                "flex flex-col justify-between p-6",
                isCurrent && "border-brand-300 ring-1 ring-brand-200"
              )}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-brand-950">
                    {plan.name}
                  </h3>
                  {isCurrent ? (
                    <Badge tone="brand">Tu plan actual</Badge>
                  ) : !plan.available ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      <Clock size={12} aria-hidden="true" />
                      <span>Próximamente</span>
                    </span>
                  ) : null}
                </div>

                <p className="mt-1.5 text-sm text-slate-600">{plan.tagline}</p>

                {plan.referenceMonthlyPriceClp !== undefined && (
                  <div className="mt-4">
                    <p className="text-2xl font-extrabold tabular-nums text-brand-950">
                      {clpFormatter.format(plan.referenceMonthlyPriceClp)}
                      <span className="text-sm font-normal text-slate-500">
                        {" "}
                        / mes
                      </span>
                    </p>
                    <p className="text-xs font-medium text-slate-500">
                      Precio referencial
                    </p>
                  </div>
                )}

                <ul className="mt-5 space-y-2.5 border-t border-slate-100 pt-4">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <Check
                        size={16}
                        aria-hidden="true"
                        className="mt-0.5 shrink-0 text-brand-600"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-2">
                {isCurrent ? (
                  <p className="rounded-xl bg-surface px-4 py-2.5 text-center text-sm font-semibold text-slate-600">
                    Plan activo actualmente
                  </p>
                ) : !plan.available ? (
                  <p className="rounded-xl border border-dashed border-slate-200 px-4 py-2.5 text-center text-sm font-medium text-slate-500">
                    Próximamente
                  </p>
                ) : (
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    className="w-full"
                    onClick={() => setSelectedDemoPlan(plan.name)}
                  >
                    Cambiar a {plan.name}
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

