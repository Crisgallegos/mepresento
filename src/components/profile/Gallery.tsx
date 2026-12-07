"use client";

import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils/cn";
import type { GalleryIllustration, GalleryItem } from "@/types";

const monthFormatter = new Intl.DateTimeFormat("es-CL", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatCompletedAt(value?: string): string | null {
  if (!value) return null;
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, 1));
  return monthFormatter.format(date);
}

function IllustrationSvg({
  variant,
  large = false,
}: {
  variant: GalleryIllustration;
  large?: boolean;
}) {
  const bgMap: Record<GalleryIllustration, string> = {
    tablero: "from-brand-900 via-brand-800 to-brand-950 text-brand-200",
    iluminacion: "from-amber-900 via-slate-900 to-brand-950 text-amber-200",
    enchufes: "from-slate-800 via-brand-900 to-slate-950 text-brand-200",
    griferia: "from-sky-900 via-brand-900 to-slate-950 text-sky-200",
    calefont: "from-emerald-900 via-slate-900 to-brand-950 text-emerald-200",
    marca: "from-brand-800 via-indigo-900 to-brand-950 text-brand-100",
    catalogo: "from-slate-800 via-slate-900 to-brand-950 text-brand-200",
    carpinteria: "from-amber-950 via-stone-900 to-slate-950 text-amber-200",
  };

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden bg-linear-to-br",
        bgMap[variant],
        large ? "aspect-[16/10] sm:aspect-[16/9]" : "aspect-[16/10]"
      )}
    >
      <svg
        viewBox="0 0 320 200"
        fill="none"
        className={cn("w-full max-w-[280px]", large && "max-w-[380px]")}
      >
        {variant === "tablero" && (
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <rect x="70" y="28" width="180" height="144" rx="12" fill="currentColor" fillOpacity="0.08" />
            <rect x="92" y="54" width="136" height="36" rx="6" />
            {[104, 128, 152, 176, 200].map((x) => (
              <g key={x}>
                <rect x={x} y="62" width="14" height="20" rx="2" fill="currentColor" fillOpacity="0.25" />
                <line x1={x + 7} y1="72" x2={x + 7} y2="78" />
              </g>
            ))}
            <line x1="96" y1="116" x2="224" y2="116" strokeOpacity="0.5" />
            <line x1="96" y1="134" x2="196" y2="134" strokeOpacity="0.5" />
            <circle cx="222" cy="134" r="6" fill="currentColor" fillOpacity="0.35" />
          </g>
        )}

        {variant === "iluminacion" && (
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="60" y1="32" x2="260" y2="32" />
            {[105, 160, 215].map((x) => (
              <g key={x}>
                <line x1={x} y1="32" x2={x} y2="66" />
                <path d={`M${x - 20} 86 L${x + 20} 86 L${x + 10} 66 L${x - 10} 66 Z`} fill="currentColor" fillOpacity="0.2" />
                <path d={`M${x - 28} 96 L${x - 38} 152 M${x + 28} 96 L${x + 38} 152`} strokeOpacity="0.28" strokeDasharray="4 6" />
              </g>
            ))}
            <rect x="78" y="156" width="164" height="10" rx="5" fill="currentColor" fillOpacity="0.18" />
          </g>
        )}

        {variant === "enchufes" && (
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <rect x="64" y="56" width="192" height="88" rx="14" fill="currentColor" fillOpacity="0.08" />
            {[116, 204].map((cx) => (
              <g key={cx}>
                <rect x={cx - 30} y="74" width="60" height="52" rx="8" />
                <circle cx={cx - 12} cy="100" r="4" fill="currentColor" />
                <circle cx={cx} cy="100" r="4" fill="currentColor" />
                <circle cx={cx + 12} cy="100" r="4" fill="currentColor" />
              </g>
            ))}
          </g>
        )}

        {variant === "griferia" && (
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M120 142 V78 C120 56 164 56 164 78 V94" />
            <rect x="108" y="142" width="24" height="12" rx="3" fill="currentColor" fillOpacity="0.25" />
            <line x1="98" y1="88" x2="120" y2="88" />
            <path d="M164 106 V122 M156 114 V130 M172 114 V130" strokeOpacity="0.6" strokeDasharray="4 5" />
            <path d="M72 154 H248 L232 174 H88 Z" fill="currentColor" fillOpacity="0.12" />
          </g>
        )}

        {variant === "calefont" && (
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <rect x="104" y="28" width="112" height="136" rx="14" fill="currentColor" fillOpacity="0.08" />
            <rect x="134" y="54" width="52" height="34" rx="6" />
            <path d="M152 78 C152 68 160 62 160 62 C160 62 168 68 168 78 C168 83 164 86 160 86 C156 86 152 83 152 78 Z" fill="currentColor" fillOpacity="0.35" />
            <circle cx="142" cy="126" r="8" />
            <circle cx="178" cy="126" r="8" />
            <line x1="136" y1="164" x2="136" y2="182" />
            <line x1="184" y1="164" x2="184" y2="182" />
          </g>
        )}

        {variant === "marca" && (
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <rect x="58" y="40" width="116" height="120" rx="12" fill="currentColor" fillOpacity="0.08" />
            <circle cx="116" cy="86" r="24" fill="currentColor" fillOpacity="0.2" />
            <line x1="86" y1="128" x2="146" y2="128" />
            <rect x="190" y="56" width="72" height="44" rx="8" fill="currentColor" fillOpacity="0.15" />
            <rect x="190" y="114" width="72" height="46" rx="8" />
            <line x1="204" y1="132" x2="246" y2="132" />
            <line x1="204" y1="144" x2="234" y2="144" strokeOpacity="0.6" />
          </g>
        )}

        {variant === "catalogo" && (
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <rect x="76" y="34" width="80" height="132" rx="8" fill="currentColor" fillOpacity="0.08" />
            <rect x="164" y="34" width="80" height="132" rx="8" fill="currentColor" fillOpacity="0.14" />
            <rect x="90" y="50" width="52" height="36" rx="4" fill="currentColor" fillOpacity="0.2" />
            <line x1="90" y1="102" x2="142" y2="102" />
            <line x1="90" y1="116" x2="130" y2="116" strokeOpacity="0.6" />
            <rect x="178" y="50" width="52" height="24" rx="4" />
            <rect x="178" y="86" width="52" height="24" rx="4" />
            <rect x="178" y="122" width="52" height="24" rx="4" />
          </g>
        )}

        {variant === "carpinteria" && (
          <g stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <rect x="68" y="42" width="184" height="116" rx="8" fill="currentColor" fillOpacity="0.08" />
            <line x1="160" y1="42" x2="160" y2="158" />
            <line x1="68" y1="100" x2="160" y2="100" />
            <line x1="146" y1="70" x2="146" y2="82" />
            <line x1="174" y1="92" x2="174" y2="108" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function Gallery({ items }: { items: GalleryItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastTriggerIndexRef = useRef<number | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeIndex !== null) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null || items.length <= 1) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % items.length
        );
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + items.length) % items.length
        );
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, items.length]);

  if (items.length === 0) return null;

  const activeItem = activeIndex !== null ? items[activeIndex] : null;
  const activeDate = formatCompletedAt(activeItem?.completedAt);

  function openItem(index: number) {
    lastTriggerIndexRef.current = index;
    setActiveIndex(index);
  }

  function closeModal() {
    setActiveIndex(null);
  }

  function handleDialogClose() {
    setActiveIndex(null);
    const idx = lastTriggerIndexRef.current;
    if (idx !== null) {
      triggerRefs.current[idx]?.focus();
    }
  }

  return (
    <section aria-labelledby="galeria-heading">
      <Card className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="galeria-heading"
            className="text-lg font-bold tracking-tight text-brand-950 sm:text-xl"
          >
            Trabajos realizados
          </h2>
          {items.some((item) => item.isExample !== false && !item.imageUrl) && (
            <Badge tone="neutral">Ilustraciones de ejemplo</Badge>
          )}
        </div>

        <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {items.map((item, index) => {
            const completedText = formatCompletedAt(item.completedAt);
            const isExampleItem = item.isExample !== false && !item.imageUrl;
            return (
              <li key={item.id}>
                <button
                  ref={(el) => {
                    triggerRefs.current[index] = el;
                  }}
                  type="button"
                  onClick={() => openItem(index)}
                  aria-label={`Ver detalle del trabajo: ${item.title}`}
                  className="group flex h-full w-full touch-manipulation flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-left transition-colors hover:border-brand-300 motion-reduce:transition-none"
                >
                  <div className="relative w-full">
                    {item.imageUrl ? (
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                        <Image
                          src={item.imageUrl}
                          alt={item.altText ?? item.title}
                          fill
                          sizes="(max-width: 640px) 100vw, 50vw"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <IllustrationSvg variant={item.illustration} />
                    )}
                    {isExampleItem && (
                      <span className="absolute left-3 top-3 rounded-full bg-slate-950/70 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur-xs">
                        Ejemplo
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-brand-950 shadow-xs transition-transform group-hover:scale-105 motion-reduce:transition-none"
                    >
                      <Maximize2 size={16} />
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="break-words text-base font-semibold text-brand-950">
                        {item.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 break-words text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                    {completedText && (
                      <p className="mt-3 text-sm capitalize text-slate-500">
                        {completedText}
                      </p>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>

      <dialog
        ref={dialogRef}
        onClose={handleDialogClose}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeModal();
          }
        }}
        aria-labelledby="gallery-modal-title"
        className="m-auto w-[calc(100%-2rem)] max-w-2xl overscroll-contain rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/70 backdrop:backdrop-blur-xs"
      >
        {activeItem && (
          <div className="overflow-hidden">
            <div className="relative">
              {activeItem.imageUrl ? (
                <div className="relative aspect-[16/10] w-full bg-slate-950 sm:aspect-[16/9]">
                  <Image
                    src={activeItem.imageUrl}
                    alt={activeItem.altText ?? activeItem.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 672px"
                    className="object-contain"
                  />
                </div>
              ) : (
                <IllustrationSvg variant={activeItem.illustration} large />
              )}
              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                {activeItem.isExample !== false && !activeItem.imageUrl ? (
                  <span className="rounded-full bg-slate-950/75 px-3 py-1 text-xs font-medium text-white">
                    Ilustración de ejemplo
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Cerrar vista ampliada"
                  className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl bg-white/95 text-slate-800 shadow-sm transition-colors hover:bg-white motion-reduce:transition-none"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="space-y-3 p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3
                  id="gallery-modal-title"
                  className="break-words text-lg font-bold text-brand-950 sm:text-xl"
                >
                  {activeItem.title}
                </h3>
                {activeDate && (
                  <span className="text-sm capitalize text-slate-500">
                    {activeDate}
                  </span>
                )}
              </div>

              <p className="break-words text-base leading-relaxed text-slate-700">
                {activeItem.description}
              </p>

              {items.length > 1 && activeIndex !== null && (
                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="text-sm tabular-nums text-slate-500">
                    Trabajo {activeIndex + 1} de {items.length}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (activeIndex - 1 + items.length) % items.length
                        )
                      }
                      aria-label="Trabajo anterior"
                      className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 motion-reduce:transition-none"
                    >
                      <ChevronLeft size={18} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex((activeIndex + 1) % items.length)
                      }
                      aria-label="Trabajo siguiente"
                      className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 motion-reduce:transition-none"
                    >
                      <ChevronRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}

