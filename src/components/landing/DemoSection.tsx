import { LayoutGrid, RefreshCw, Wrench } from "lucide-react";
import { SectionHeader } from "@/components/landing/SectionHeader";

const POINTS = [
  {
    title: "Siempre actualizable",
    description:
      "Cambia tus servicios, fotos o datos de contacto cuando quieras. Tu enlace sigue siendo el mismo.",
    icon: RefreshCw,
  },
  {
    title: "Todo en un solo lugar",
    description:
      "Servicios, trabajos realizados, opiniones y WhatsApp en una sola página fácil de compartir.",
    icon: LayoutGrid,
  },
  {
    title: "Pensado para oficios",
    description:
      "Hecho para electricistas, gasfíteres, maestros, técnicos y diseñadores que trabajan por su cuenta.",
    icon: Wrench,
  },
] as const;

export function DemoSection() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="demo-title"
      className="scroll-mt-20 bg-surface py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <SectionHeader
            id="demo-title"
            eyebrow="Cómo funciona"
            title="Un perfil que te presenta mientras tú trabajas"
            description="Mira el recorrido completo: cómo te encuentra un cliente, te escribe por WhatsApp y deja su opinión verificada al terminar."
          />
        </div>

        {/* Demostración interactiva animada (mepresento.html) */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-surface shadow-sm">
          <iframe
            src="/demos/mepresento.html"
            title="Demostración animada: así usa un cliente mepresento"
            loading="lazy"
            className="block h-[1080px] w-full border-0 md:h-[720px]"
          />
        </div>

        {/* Tres pilares clave debajo del recorrido */}
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <li
                key={point.title}
                className="flex gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-brand-950">
                    {point.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {point.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
