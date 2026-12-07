import { cn } from "@/lib/utils/cn";

type Props = {
  name: string;
  role: string;
  url: string;
  size?: "sm" | "lg";
  tone?: "dark" | "brand";
  className?: string;
};

// Ilustración decorativa de la tarjeta NFC. El QR es esquemático y no es escaneable.
export function NfcCardIllustration({
  name,
  role,
  url,
  size = "lg",
  tone = "dark",
  className,
}: Props) {
  const isLarge = size === "lg";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex aspect-[1.586/1] w-full flex-col justify-between overflow-hidden rounded-2xl text-white shadow-[0_24px_48px_-16px_rgb(23_37_84/0.55)] ring-1 ring-white/15",
        tone === "dark"
          ? "bg-linear-to-br from-brand-800 via-brand-900 to-brand-950"
          : "bg-linear-to-br from-brand-500 via-brand-600 to-brand-800",
        isLarge ? "p-6 sm:p-7" : "p-4",
        className
      )}
    >
      {/* Arcos decorativos de fondo */}
      <svg
        viewBox="0 0 200 200"
        fill="none"
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 text-white/[0.07]"
      >
        <circle cx="100" cy="100" r="40" stroke="currentColor" strokeWidth="10" />
        <circle cx="100" cy="100" r="70" stroke="currentColor" strokeWidth="10" />
        <circle cx="100" cy="100" r="98" stroke="currentColor" strokeWidth="10" />
      </svg>

      <div className="relative flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            translate="no"
            className={cn(
              "font-bold tracking-tight",
              isLarge ? "text-lg" : "text-sm"
            )}
          >
            mepresento
          </p>
          {isLarge && (
            <p className="text-sm text-brand-200">Tu trabajo habla por ti.</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={cn(
              "rounded-full bg-white/15 font-medium text-white",
              isLarge ? "px-2.5 py-0.5 text-xs" : "px-1.5 py-px text-[11px]"
            )}
          >
            Ejemplo
          </span>
          <NfcWaves className={isLarge ? "h-7 w-7" : "h-5 w-5"} />
        </div>
      </div>

      <div className="relative flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p
            className={cn(
              "truncate font-semibold",
              isLarge ? "text-xl sm:text-2xl" : "text-sm"
            )}
          >
            {name}
          </p>
          <p className="truncate text-sm text-brand-200">{role}</p>
          {isLarge && (
            <p translate="no" className="mt-1 truncate text-sm text-brand-300">
              {url}
            </p>
          )}
        </div>
        <div
          className={cn(
            "shrink-0 rounded-lg bg-white",
            isLarge ? "p-2" : "p-1.5"
          )}
        >
          <SchematicQr className={isLarge ? "h-16 w-16" : "h-9 w-9"} />
        </div>
      </div>
    </div>
  );
}

function NfcWaves({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cn("text-brand-200", className)}
    >
      <path
        d="M6.5 8.5C8.5 10.5 8.5 13.5 6.5 15.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10.5 6C13.8 9.3 13.8 14.7 10.5 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M14.5 3.5C19.2 8.2 19.2 15.8 14.5 20.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

// Representación esquemática de un código QR (no funcional).
function SchematicQr({ className }: { className?: string }) {
  const cells = [
    [23, 5], [23, 14], [23, 23], [5, 23], [14, 23], [35, 23], [44, 23],
    [23, 34], [34, 34], [44, 34], [23, 44], [34, 44], [44, 44],
  ];

  return (
    <svg viewBox="0 0 52 52" fill="none" className={cn("text-brand-950", className)}>
      {[
        [3, 3],
        [35, 3],
        [3, 35],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect
            x={x}
            y={y}
            width="14"
            height="14"
            rx="2"
            stroke="currentColor"
            strokeWidth="3"
          />
          <rect x={x + 4.5} y={y + 4.5} width="5" height="5" fill="currentColor" />
        </g>
      ))}
      {cells.map(([x, y]) => (
        <rect key={`c-${x}-${y}`} x={x} y={y} width="5" height="5" fill="currentColor" />
      ))}
    </svg>
  );
}

