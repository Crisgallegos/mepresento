import { Share2, Star, UserPlus } from "lucide-react";
import { Card } from "@/components/ui/Card";

const STEPS = [
  {
    number: "1",
    title: "Crea tu perfil",
    description: "Sube tu foto, tus servicios y tus trabajos.",
    icon: UserPlus,
  },
  {
    number: "2",
    title: "Compártelo",
    description: "Con un enlace, un código QR o una tarjeta NFC.",
    icon: Share2,
  },
  {
    number: "3",
    title: "Genera confianza",
    description: "Tus clientes te contactan y dejan su opinión.",
    icon: Star,
  },
] as const;

export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      className="scroll-mt-20 bg-surface py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
            Cómo funciona
          </h2>
          <p className="mt-3 text-base text-slate-600">
            En pocos minutos tienes un lugar claro y ordenado para mostrar lo
            que haces.
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <li key={step.number}>
                <Card className="h-full p-6">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                      <Icon size={20} aria-hidden="true" />
                    </span>
                    <span className="text-sm font-semibold tabular-nums text-slate-600">
                      Paso {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-brand-950">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </Card>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

