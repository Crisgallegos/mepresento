"use client";

import { Check, CreditCard, QrCode, Sparkles } from "lucide-react";
import { useState } from "react";
import { SectionHeader } from "@/components/landing/SectionHeader";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ShinyButtonLink } from "@/components/ui/shiny-button";
import type { LandingServiceOption } from "@/lib/data/landing-plans";
import { cn } from "@/lib/utils/cn";

type BillingCycle = "monthly" | "annual";

const clpFormatter = new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0,
});

export function PricingSection({
  options,
}: {
  options: LandingServiceOption[];
}) {
  const [cycle, setCycle] = useState<BillingCycle>("monthly");

  return (
    <section
      id="planes"
      aria-labelledby="planes-title"
      className="scroll-mt-20 bg-surface py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <SectionHeader
              id="planes-title"
              eyebrow="Planes claros, sin letra chica"
              title="Elige cómo quieres compartir tu trabajo"
              description="Puedes empezar solo con tu perfil digital y gestionar tu propio código QR, o pedir que te entreguemos tu tarjeta NFC física lista para usar."
            />
          </div>

          {/* Selector Mensual / Anual */}
          <div
            role="group"
            aria-label="Frecuencia de suscripción"
            className="inline-flex self-start rounded-2xl border border-slate-200 bg-white p-1 shadow-xs md:self-end"
          >
            <button
              type="button"
              aria-pressed={cycle === "monthly"}
              onClick={() => setCycle("monthly")}
              className={cn(
                "min-h-11 touch-manipulation rounded-xl px-4 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none",
                cycle === "monthly"
                  ? "bg-brand-600 text-white"
                  : "text-slate-700 hover:bg-slate-50 hover:text-brand-950"
              )}
            >
              Mensual
            </button>
            <button
              type="button"
              aria-pressed={cycle === "annual"}
              onClick={() => setCycle("annual")}
              className={cn(
                "inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none",
                cycle === "annual"
                  ? "bg-brand-600 text-white"
                  : "text-slate-700 hover:bg-slate-50 hover:text-brand-950"
              )}
            >
              <span>Anual</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-bold",
                  cycle === "annual"
                    ? "bg-white/20 text-white"
                    : "bg-brand-50 text-brand-700"
                )}
              >
                2 meses menos
              </span>
            </button>
          </div>
        </div>

        {/* Tarjetas de las 2 modalidades */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {options.map((option) => {
            const isHighlighted = Boolean(option.highlighted);
            const price =
              cycle === "monthly"
                ? option.referenceMonthlyPriceClp
                : option.referenceAnnualPriceClp;
            const periodLabel = cycle === "monthly" ? "/ mes" : "/ año";
            const Icon = option.id === "nfc_pack" ? CreditCard : QrCode;

            return (
              <Card
                key={option.id}
                className={cn(
                  "flex flex-col justify-between p-6 sm:p-8",
                  isHighlighted
                    ? "border-brand-300 bg-white shadow-md ring-2 ring-brand-600/15"
                    : "bg-white"
                )}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={cn(
                        "inline-flex h-11 w-11 items-center justify-center rounded-2xl",
                        isHighlighted
                          ? "bg-brand-600 text-white"
                          : "bg-brand-50 text-brand-700"
                      )}
                    >
                      <Icon size={22} aria-hidden="true" />
                    </span>

                    <Badge tone={isHighlighted ? "brand" : "neutral"}>
                      {option.badge}
                    </Badge>
                  </div>

                  <h3 className="mt-5 text-2xl font-bold tracking-tight text-brand-950">
                    {option.name}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-slate-600">
                    {option.subtitle}
                  </p>

                  {/* Precio referencial */}
                  <div className="mt-6 rounded-2xl bg-surface p-4">
                    <div className="flex flex-wrap items-baseline gap-1.5">
                      <span className="text-3xl font-extrabold tracking-tight tabular-nums text-brand-950 sm:text-4xl">
                        {clpFormatter.format(price)}
                      </span>
                      <span className="text-sm font-medium text-slate-500">
                        {periodLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      Precio referencial (CLP)
                    </p>
                    {option.trialNote && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700">
                        <Sparkles size={15} aria-hidden="true" className="shrink-0" />
                        <span>{option.trialNote}</span>
                      </p>
                    )}
                  </div>

                  <ul className="mt-6 space-y-3">
                    {option.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-3 text-sm leading-relaxed text-slate-700 sm:text-base"
                      >
                        <Check
                          size={18}
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-brand-600"
                        />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 space-y-3 border-t border-slate-100 pt-6">
                  {isHighlighted ? (
                    <ShinyButtonLink
                      href={option.ctaHref}
                      size="lg"
                      className="w-full"
                    >
                      {option.ctaLabel}
                    </ShinyButtonLink>
                  ) : (
                    <ButtonLink
                      href={option.ctaHref}
                      variant="secondary"
                      size="lg"
                      className="w-full"
                    >
                      {option.ctaLabel}
                    </ButtonLink>
                  )}
                  <p className="text-center text-xs leading-relaxed text-slate-500">
                    {option.cardDeliveryNote}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          Los precios mostrados son referenciales y están en validación para el
          lanzamiento. Puedes crear tu perfil sin ingresar tarjeta bancaria.
        </p>
      </div>
    </section>
  );
}

