"use client";

import { cn } from "@/lib/utils/cn";
import type { StatsPeriod } from "@/types";

const PERIOD_OPTIONS: Array<{ value: StatsPeriod; label: string }> = [
  { value: "7d", label: "7 días" },
  { value: "30d", label: "30 días" },
  { value: "90d", label: "90 días" },
];

export function PeriodSelect({
  value,
  onChange,
}: {
  value: StatsPeriod;
  onChange: (period: StatsPeriod) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Seleccionar período de estadísticas"
      className="inline-flex rounded-xl border border-slate-200 bg-white p-1"
    >
      {PERIOD_OPTIONS.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "min-h-11 touch-manipulation rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none",
              active
                ? "bg-brand-600 text-white"
                : "text-slate-700 hover:bg-slate-50 hover:text-brand-950"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

