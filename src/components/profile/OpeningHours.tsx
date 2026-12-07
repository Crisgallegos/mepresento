import { Clock } from "lucide-react";
import type { OpeningHoursSlot } from "@/types";

export function OpeningHours({
  hours,
  note,
}: {
  hours?: OpeningHoursSlot[];
  note?: string;
}) {
  if (!hours || hours.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-brand-950">
        <Clock size={16} aria-hidden="true" className="text-brand-600" />
        <span>Horario de atención</span>
      </h3>

      <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-surface px-3.5 py-1">
        {hours.map((slot) => (
          <div
            key={slot.days}
            className="flex items-baseline justify-between gap-3 py-2 text-sm"
          >
            <dt className="text-slate-600">{slot.days}</dt>
            <dd className="shrink-0 font-medium tabular-nums text-brand-950">
              {slot.hours}
            </dd>
          </div>
        ))}
      </dl>

      {note && (
        <p className="break-words text-sm leading-relaxed text-slate-500">
          {note}
        </p>
      )}
    </div>
  );
}

