import { Card } from "@/components/ui/Card";
import type { Service } from "@/types";

const clpFormatter = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

export function ServiceList({ services }: { services: Service[] }) {
  if (services.length === 0) return null;

  return (
    <section aria-labelledby="servicios-heading">
      <Card className="p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="servicios-heading"
            className="text-lg font-bold tracking-tight text-brand-950 sm:text-xl"
          >
            Servicios
          </h2>
          <p className="text-sm text-slate-500">
            Valores referenciales sujetos a evaluación
          </p>
        </div>

        <ul className="mt-5 divide-y divide-slate-100">
          {services.map((service) => (
            <li
              key={service.id}
              className="py-4 first:pt-0 last:pb-0 sm:flex sm:items-start sm:justify-between sm:gap-6"
            >
              <div className="min-w-0 space-y-1">
                <h3 className="break-words text-base font-semibold text-brand-950">
                  {service.title}
                </h3>
                {service.description && (
                  <p className="break-words text-sm leading-relaxed text-slate-600">
                    {service.description}
                  </p>
                )}
              </div>

              {service.referencePriceClp !== undefined && (
                <div className="mt-2.5 shrink-0 sm:mt-0 sm:text-right">
                  <p className="inline-flex items-baseline gap-1.5 rounded-xl bg-surface px-3 py-1.5 text-sm font-semibold tabular-nums text-brand-950 ring-1 ring-slate-200/80 sm:flex-col sm:items-end sm:gap-0">
                    <span className="text-sm font-normal text-slate-500">
                      Referencial
                    </span>
                    <span className="text-base font-bold text-brand-950">
                      {clpFormatter.format(service.referencePriceClp)}
                    </span>
                  </p>
                  {service.priceNote && (
                    <p className="mt-1 max-w-[220px] text-sm text-slate-500 sm:ml-auto">
                      {service.priceNote}
                    </p>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}

