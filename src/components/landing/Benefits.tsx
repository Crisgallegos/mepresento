import {
  Images,
  Link2,
  MessageCircle,
  Search,
  Smartphone,
  Star,
} from "lucide-react";

const BENEFITS = [
  {
    title: "Tu propio enlace",
    description: (
      <>
        Una dirección clara con tu nombre, como{" "}
        <span translate="no" className="font-medium text-brand-700">
          mepresento.cl/p/juan-perez
        </span>
        .
      </>
    ),
    icon: Link2,
    tint: "bg-brand-50 text-brand-600",
  },
  {
    title: "Directo a tu WhatsApp",
    description: "Quien entra a tu perfil te escribe al tiro, sin intermediarios.",
    icon: MessageCircle,
    tint: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Galería de trabajos",
    description: "Muestra fotos reales de lo que ya has hecho para generar confianza.",
    icon: Images,
    tint: "bg-sky-50 text-sky-600",
  },
  {
    title: "Opiniones verificadas",
    description: "Comentarios reales de clientes que atendiste, en un solo lugar.",
    icon: Star,
    tint: "bg-amber-50 text-amber-600",
  },
  {
    title: "Presencia en el directorio",
    description: "Vecinos y clientes de tu comuna pueden encontrarte por rubro.",
    icon: Search,
    tint: "bg-indigo-50 text-indigo-600",
  },
  {
    title: "Sin tarjeta obligatoria",
    description: "Funciona desde el primer día con enlace y código QR descargable.",
    icon: Smartphone,
    tint: "bg-brand-50 text-brand-700",
  },
] as const;

export function Benefits() {
  return (
    <section aria-labelledby="beneficios-title" className="bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-brand-600">
            Todo lo que necesitas
          </p>
          <h2
            id="beneficios-title"
            className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl"
          >
            Pensado para el día a día de tu oficio
          </h2>
          <p className="mt-3 text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
            Simple de usar, claro para tus clientes y fácil de compartir desde el
            celular.
          </p>
        </div>

        <ul className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                className="flex flex-col items-center rounded-3xl border border-slate-200/70 bg-white p-7 text-center shadow-xs"
              >
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${item.tint}`}
                >
                  <Icon size={24} aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-base font-bold text-brand-950">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
