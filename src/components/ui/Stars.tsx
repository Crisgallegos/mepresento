import { Star } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Props = {
  rating: number; // 0 a 5, admite decimales
  count?: number; // cantidad de opiniones
  size?: number;
  className?: string;
};

export function Stars({ rating, count, size = 16, className }: Props) {
  const safe = Math.max(0, Math.min(5, rating));
  const percent = (safe / 5) * 100;
  const text = safe.toFixed(1).replace(".", ",");

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <div className="relative inline-flex" role="img" aria-label={`${text} de 5`}>
        {/* Capa vacía */}
        <div className="flex text-slate-200">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={size} fill="currentColor" strokeWidth={0} />
          ))}
        </div>
        {/* Capa llena, recortada según el promedio */}
        <div
          className="absolute inset-0 flex overflow-hidden text-amber-400"
          style={{ width: `${percent}%` }}
        >
          {Array.from({ length: 5 }, (_, i) => (
            <Star
              key={i}
              size={size}
              fill="currentColor"
              strokeWidth={0}
              className="shrink-0"
            />
          ))}
        </div>
      </div>
      <span className="text-sm text-slate-600">
        {text}
        {count !== undefined && ` (${count})`}
      </span>
    </div>
  );
}
