import { Card } from "@/components/ui/Card";
import type { StatsSeriesPoint } from "@/types";

export function SimpleBarChart({
  title,
  periodLabel,
  series,
}: {
  title: string;
  periodLabel: string;
  series: StatsSeriesPoint[];
}) {
  const maxValue = Math.max(
    1,
    ...series.map((point) =>
      Math.max(point.profileViews, point.whatsappClicks, point.cardOrQrScans)
    )
  );

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-brand-950">{title}</h2>
          <p className="text-sm text-slate-600">{periodLabel} (datos de ejemplo)</p>
        </div>

        {/* Leyenda */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-xs bg-brand-600"
            />
            <span>Visitas</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-xs bg-brand-300"
            />
            <span>Escaneos NFC/QR</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-xs bg-emerald-500"
            />
            <span>WhatsApp</span>
          </span>
        </div>
      </div>

      {/* Gráfico de barras en CSS puro (oculto para lectores de pantalla que leen la tabla accesible) */}
      <div
        aria-hidden="true"
        className="mt-6 flex h-52 items-end justify-between gap-2 border-b border-slate-200 pb-2 sm:gap-4"
      >
        {series.map((point) => {
          const viewsHeight = Math.max(
            4,
            Math.round((point.profileViews / maxValue) * 100)
          );
          const scansHeight = Math.max(
            4,
            Math.round((point.cardOrQrScans / maxValue) * 100)
          );
          const whatsappHeight = Math.max(
            4,
            Math.round((point.whatsappClicks / maxValue) * 100)
          );

          return (
            <div
              key={point.label}
              className="flex h-full flex-1 flex-col items-center justify-end gap-2"
            >
              <div className="flex h-full w-full max-w-16 items-end justify-center gap-1">
                <div
                  title={`Visitas: ${point.profileViews}`}
                  className="w-1/3 rounded-t-md bg-brand-600 transition-[height] duration-300 motion-reduce:transition-none"
                  style={{ height: `${viewsHeight}%` }}
                />
                <div
                  title={`Escaneos NFC/QR: ${point.cardOrQrScans}`}
                  className="w-1/3 rounded-t-md bg-brand-300 transition-[height] duration-300 motion-reduce:transition-none"
                  style={{ height: `${scansHeight}%` }}
                />
                <div
                  title={`Toques en WhatsApp: ${point.whatsappClicks}`}
                  className="w-1/3 rounded-t-md bg-emerald-500 transition-[height] duration-300 motion-reduce:transition-none"
                  style={{ height: `${whatsappHeight}%` }}
                />
              </div>
              <span className="text-xs font-medium text-slate-600">
                {point.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Alternativa accesible en tabla */}
      <details className="mt-4">
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-700 hover:text-brand-800">
          Ver datos del gráfico en tabla
        </summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              {title} — {periodLabel}
            </caption>
            <thead>
              <tr className="border-b border-slate-200 text-slate-600">
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Período
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Visitas al perfil
                </th>
                <th scope="col" className="py-2 pr-4 font-semibold">
                  Escaneos NFC / QR
                </th>
                <th scope="col" className="py-2 font-semibold">
                  Toques en WhatsApp
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums text-brand-950">
              {series.map((point) => (
                <tr key={`row-${point.label}`}>
                  <th scope="row" className="py-2 pr-4 font-medium">
                    {point.label}
                  </th>
                  <td className="py-2 pr-4">{point.profileViews}</td>
                  <td className="py-2 pr-4">{point.cardOrQrScans}</td>
                  <td className="py-2">{point.whatsappClicks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </Card>
  );
}

