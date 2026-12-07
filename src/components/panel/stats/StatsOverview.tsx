"use client";

import {
  BarChart3,
  Eye,
  MessageCircle,
  Minus,
  QrCode,
  Share2,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import { PeriodSelect } from "@/components/panel/stats/PeriodSelect";
import { SimpleBarChart } from "@/components/panel/stats/SimpleBarChart";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import type {
  ProfileStatsSummary,
  StatsMetricValue,
  StatsPeriod,
} from "@/types";

function ComparisonBadge({ metric }: { metric: StatsMetricValue }) {
  const diff = metric.current - metric.previous;

  if (metric.previous === 0 && metric.current === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-sm text-slate-500">
        <Minus size={14} aria-hidden="true" />
        <span>Sin cambios</span>
      </span>
    );
  }

  if (diff > 0) {
    const pct =
      metric.previous > 0
        ? Math.round((diff / metric.previous) * 100)
        : 100;
    return (
      <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700">
        <TrendingUp size={15} aria-hidden="true" />
        <span className="tabular-nums">+{pct}% frente al período anterior</span>
      </span>
    );
  }

  if (diff < 0) {
    const pct = Math.round((Math.abs(diff) / metric.previous) * 100);
    return (
      <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-800">
        <TrendingDown size={15} aria-hidden="true" />
        <span className="tabular-nums">-{pct}% frente al período anterior</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-sm text-slate-600">
      <Minus size={14} aria-hidden="true" />
      <span>Igual al período anterior</span>
    </span>
  );
}

export function StatsOverview({
  statsByPeriod,
}: {
  statsByPeriod: Record<StatsPeriod, ProfileStatsSummary>;
}) {
  const [period, setPeriod] = useState<StatsPeriod>("30d");
  const current = statsByPeriod[period];

  const hasActivity =
    current.profileViews.current > 0 ||
    current.whatsappClicks.current > 0 ||
    current.cardOrQrScans.current > 0 ||
    current.profileShares.current > 0;

  const cards = [
    {
      id: "views",
      label: "Visitas al perfil",
      metric: current.profileViews,
      icon: Eye,
    },
    {
      id: "whatsapp",
      label: "Toques en WhatsApp",
      metric: current.whatsappClicks,
      icon: MessageCircle,
    },
    {
      id: "scans",
      label: "Escaneos NFC / QR",
      metric: current.cardOrQrScans,
      icon: QrCode,
    },
    {
      id: "shares",
      label: "Veces compartido",
      metric: current.profileShares,
      icon: Share2,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
              Estadísticas
            </h1>
            <Badge tone="neutral">Datos de ejemplo</Badge>
          </div>
          <p className="mt-1 text-base text-slate-600">
            Resumen agregado de visitas y contactos en tu perfil público.
          </p>
        </div>

        <PeriodSelect value={period} onChange={setPeriod} />
      </div>

      {/* Banda visible obligatoria */}
      <DemoNotice
        title="Datos de ejemplo: aún no se registran visitas reales"
        description="Las cifras y gráficos de esta pantalla son demostrativos. El registro de actividad agregada se habilitará al conectar el backend."
      />

      {!hasActivity ? (
        <Card className="p-8 text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
            <BarChart3 size={22} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-brand-950">
            Aún no hay actividad registrada en este período
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Cuando compartas tu enlace público, tu código QR o tu tarjeta NFC y
            el sistema esté activo, aquí verás el resumen de visitas y toques en
            WhatsApp.
          </p>
        </Card>
      ) : (
        <>
          <section aria-labelledby="metricas-resumen-heading">
            <h2 id="metricas-resumen-heading" className="sr-only">
              Indicadores del período {current.periodLabel}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {cards.map((card) => {
                const Icon = card.icon;
                return (
                  <Card key={card.id} className="p-5">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-600">
                        {card.label}
                      </p>
                      <Icon
                        size={18}
                        aria-hidden="true"
                        className="text-brand-600"
                      />
                    </div>
                    <p className="mt-2 text-3xl font-extrabold tabular-nums text-brand-950">
                      {card.metric.current.toLocaleString("es-CL")}
                    </p>
                    <div className="mt-1.5">
                      <ComparisonBadge metric={card.metric} />
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          <SimpleBarChart
            title="Evolución de actividad"
            periodLabel={current.periodLabel}
            series={current.series}
          />
        </>
      )}

      {/* Nota de privacidad */}
      <Card className="border-brand-100 bg-brand-50/50 p-5">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-xs">
            <ShieldCheck size={18} aria-hidden="true" />
          </span>
          <div className="space-y-1 text-sm text-slate-700">
            <h2 className="font-bold text-brand-950">
              Privacidad de quienes visitan tu perfil
            </h2>
            <p className="leading-relaxed">
              Las estadísticas solo contabilizan totales diarios agregados
              (visitas, escaneos y clics en WhatsApp). No identifican personas
              ni almacenan datos personales de tus visitantes.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

