"use client";

import { CheckCircle2, Pause, Play, Star } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ShinyButtonLink } from "@/components/ui/shiny-button";
import { cn } from "@/lib/utils/cn";

type ShowcaseSlide = {
  id: string;
  imageUrl: string;
  alt: string;
  topReview: string;
  rightReview: string;
  rating: string;
};

const SLIDES: ShowcaseSlide[] = [
  {
    id: "hombre-1",
    imageUrl: "/images/hero/pro-hombre-1.jpg",
    alt: "Profesional independiente en Chile",
    topReview: "Puntual, limpio y súper prolijo.",
    rightReview: "Dejó todo funcionando seguro.",
    rating: "4.9",
  },
  {
    id: "mujer-1",
    imageUrl: "/images/hero/pro-mujer-1.jpg",
    alt: "Profesional técnica independiente en Chile",
    topReview: "Resolvió el problema en minutos.",
    rightReview: "Cobró justo lo acordado, 10/10.",
    rating: "5.0",
  },
  {
    id: "hombre-2",
    imageUrl: "/images/hero/pro-hombre-2.jpg",
    alt: "Diseñador independiente en Chile",
    topReview: "Excelente criterio y rapidez.",
    rightReview: "Quedó mejor de lo que esperaba.",
    rating: "4.9",
  },
  {
    id: "mujer-2",
    imageUrl: "/images/hero/pro-mujer-2.jpg",
    alt: "Especialista en oficios independientes en Chile",
    topReview: "Terminaciones impecables.",
    rightReview: "Cumplió el plazo al pie de la letra.",
    rating: "5.0",
  },
];

function FiveStars() {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          size={11}
          className="fill-amber-400 text-amber-400"
        />
      ))}
    </span>
  );
}

const ROTATION_INTERVAL_MS = 4500;

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    if (isPaused || isHovering) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, ROTATION_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, isHovering]);

  return (
    <section
      aria-labelledby="hero-title"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onFocusCapture={() => setIsHovering(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsHovering(false);
        }
      }}
      className="relative overflow-hidden bg-white"
    >
      {/* Líneas topográficas sutiles sobre fondo blanco puro (estética editorial) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 720"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full text-slate-900/[0.045]"
      >
        <path
          d="M-80 160C120 100 260 270 470 210C680 150 760 20 990 90C1220 160 1320 40 1520 120"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M-60 300C140 220 280 400 510 330C740 260 860 120 1100 200C1340 280 1380 160 1540 240"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M-100 470C120 390 320 560 560 460C800 360 920 250 1160 350C1360 435 1420 330 1540 400"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M120 650C340 540 540 670 780 570C1020 470 1160 420 1460 520"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M960 -40C920 120 1050 240 990 410C930 580 1080 680 1040 800"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M360 -40C410 130 280 260 350 430C420 600 270 690 320 800"
          stroke="currentColor"
          strokeWidth="1.1"
        />
      </svg>

      <div className="relative mx-auto max-w-6xl px-4 pb-0 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pt-12">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-12 lg:gap-4">
          {/* Columna izquierda en desktop, segunda en móvil: titular limpio + botones CTA */}
          <div className="order-2 flex flex-col items-start pb-8 sm:pb-10 lg:order-1 lg:col-span-6 lg:self-center lg:pb-20">
            <p className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 shadow-2xs backdrop-blur-xs">
              <CheckCircle2 size={14} aria-hidden="true" className="text-brand-600" />
              <span>Personas reales, oficios de confianza en Chile</span>
            </p>

            <h1
              id="hero-title"
              className="font-display mt-5 text-balance text-[clamp(2.75rem,4.8vw+1.25rem,4.75rem)] font-extrabold leading-[1.01] tracking-[-0.035em] text-brand-950"
            >
              Tu trabajo{" "}
              <span className="text-brand-600">habla por ti.</span>
            </h1>

            <p className="mt-4 max-w-lg text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
              Encuentra profesionales independientes recomendados en tu comuna, o
              crea tu perfil para mostrar tus trabajos y recibir clientes directo
              en tu WhatsApp.
            </p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
              <ShinyButtonLink href="/registro" size="lg">
                Crea tu perfil gratis
              </ShinyButtonLink>
              <ButtonLink
                href="/profesionales"
                variant="secondary"
                size="lg"
                className="rounded-full"
              >
                Buscar un profesional
              </ButtonLink>
            </div>

            {/* Controles sutiles de rotación */}
            <div className="mt-7 flex items-center gap-3">
              <div
                role="tablist"
                aria-label="Retratos de profesionales"
                className="flex items-center gap-1"
              >
                {SLIDES.map((slide, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Mostrar retrato ${index + 1} de ${SLIDES.length}`}
                      onClick={() => setActiveIndex(index)}
                      className="group inline-flex h-10 cursor-pointer touch-manipulation items-center px-1"
                    >
                      <span
                        className={cn(
                          "block h-2 rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none",
                          isActive
                            ? "w-7 bg-brand-600"
                            : "w-2 bg-slate-300 group-hover:bg-slate-400"
                        )}
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? "Reanudar rotación" : "Pausar rotación"}
                className="inline-flex h-8 cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-500 transition-colors hover:border-slate-300 hover:text-brand-950"
              >
                {isPaused ? (
                  <>
                    <Play size={11} aria-hidden="true" />
                    <span>Reanudar</span>
                  </>
                ) : (
                  <>
                    <Pause size={11} aria-hidden="true" />
                    <span>Pausar</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Columna derecha en desktop, primera en móvil: retratos grandes sin fondo */}
          <div className="relative z-10 order-1 lg:order-2 lg:col-span-6 lg:-mb-14">
            <div className="relative mx-auto w-full max-w-[480px] sm:max-w-[540px] lg:max-w-[620px]">
              {/* Arco wireframe sutil estilo referencia sobre la cabeza */}
              <svg
                aria-hidden="true"
                viewBox="0 0 420 210"
                fill="none"
                className="pointer-events-none absolute top-0 left-1/2 z-20 w-[64%] -translate-x-1/2 text-slate-900/[0.12]"
              >
                <path
                  d="M30 198C30 98.589 110.589 18 210 18C309.411 18 390 98.589 390 198"
                  stroke="currentColor"
                  strokeWidth="1.25"
                />
                <path
                  d="M62 198C62 116.262 128.262 50 210 50C291.738 50 358 116.262 358 198"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  strokeDasharray="3 5"
                />
                <line x1="210" y1="18" x2="210" y2="50" stroke="currentColor" strokeWidth="1" />
                <line x1="120" y1="42" x2="138" y2="70" stroke="currentColor" strokeWidth="0.9" />
                <line x1="300" y1="42" x2="282" y2="70" stroke="currentColor" strokeWidth="0.9" />
              </svg>

              {/* Retratos grandes sin fondo ni recuadro, anclados al borde inferior */}
              <div className="relative h-[400px] w-full sm:h-[490px] lg:h-[580px]">
                {SLIDES.map((slide, index) => {
                  const isActive = index === activeIndex;
                  return (
                    <div
                      key={slide.id}
                      aria-hidden={!isActive}
                      className={cn(
                        "absolute inset-0 transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none",
                        isActive
                          ? "z-10 scale-100 opacity-100"
                          : "pointer-events-none z-0 scale-[0.985] opacity-0"
                      )}
                    >
                      <Image
                        src={slide.imageUrl}
                        alt={slide.alt}
                        fill
                        sizes="(max-width: 1024px) 95vw, 620px"
                        priority={index === 0}
                        className="object-contain object-bottom mix-blend-multiply"
                      />
                    </div>
                  );
                })}

                {/* Desvanecimiento blanco suave solo en móvil para evitar corte antes del texto */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-linear-to-t from-white via-white/75 to-transparent lg:hidden"
                />

                {/* Comentario flotante superior izquierdo */}
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute left-1 top-10 z-20 max-w-[185px] rounded-2xl border border-slate-200/85 bg-white/95 px-3.5 py-2.5 shadow-lg shadow-brand-950/[0.08] backdrop-blur-md sm:-left-4 sm:top-16 sm:max-w-[220px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <FiveStars />
                    <span className="text-[11px] font-bold tabular-nums text-brand-950">
                      {SLIDES[activeIndex].rating}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium leading-snug text-slate-700 sm:text-[13px]">
                    &ldquo;{SLIDES[activeIndex].topReview}&rdquo;
                  </p>
                </div>

                {/* Comentario flotante medio derecho */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1 bottom-24 z-20 max-w-[185px] rounded-2xl border border-slate-200/85 bg-white/95 px-3.5 py-2.5 shadow-lg shadow-brand-950/[0.08] backdrop-blur-md sm:-right-2 sm:bottom-32 sm:max-w-[225px]"
                >
                  <FiveStars />
                  <p className="mt-1.5 text-xs font-medium leading-snug text-slate-700 sm:text-[13px]">
                    &ldquo;{SLIDES[activeIndex].rightReview}&rdquo;
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Separador orgánico ondulado sobre el borde inferior del retrato hacia la marquesina azul */}
      <div
        aria-hidden="true"
        className="relative z-20 -mb-px w-full overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 72"
          fill="none"
          preserveAspectRatio="none"
          className="block h-10 w-full text-brand-950 sm:h-14"
        >
          <path
            d="M0 32C240 72 480 0 720 28C960 56 1200 12 1440 36V72H0V32Z"
            fill="currentColor"
          />
        </svg>
      </div>
    </section>
  );
}
