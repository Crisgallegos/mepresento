import { Card } from "@/components/ui/Card";
import type { PlanLimits } from "@/types";

type Props = {
  servicesCount: number;
  galleryCount: number;
  limits: PlanLimits;
};

function MeterRow({
  label,
  current,
  max,
}: {
  label: string;
  current: number;
  max: number;
}) {
  const ratio = max > 0 ? Math.min(100, Math.round((current / max) * 100)) : 0;
  const atLimit = current >= max;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-semibold text-brand-950">{label}</span>
        <span
          className={
            atLimit
              ? "font-semibold tabular-nums text-amber-800"
              : "tabular-nums text-slate-600"
          }
        >
          {current} de {max}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`Uso de ${label}`}
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={max}
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className={
            atLimit
              ? "h-full rounded-full bg-amber-500 transition-[width] duration-300 motion-reduce:transition-none"
              : "h-full rounded-full bg-brand-600 transition-[width] duration-300 motion-reduce:transition-none"
          }
          style={{ width: `${ratio}%` }}
        />
      </div>
    </div>
  );
}

export function UsageMeter({ servicesCount, galleryCount, limits }: Props) {
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-lg font-bold text-brand-950">Uso de tu plan</h2>
      <p className="mt-1 text-sm text-slate-600">
        Espacio utilizado actualmente frente a los límites de tu plan.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <MeterRow
          label="Servicios publicados"
          current={servicesCount}
          max={limits.maxServices}
        />
        <MeterRow
          label="Fotografías en galería"
          current={galleryCount}
          max={limits.maxGalleryImages}
        />
      </div>
    </Card>
  );
}

