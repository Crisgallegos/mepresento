import { CheckCircle2, ShieldCheck } from "lucide-react";
import { ShinyButtonLink } from "@/components/ui/shiny-button";

const CHECKLIST = [
  "90 días de prueba gratuita al crear tu perfil",
  "Enlace público y código QR listos para compartir",
  "Opiniones verificadas por invitación de clientes reales",
  "Sin tarjeta obligatoria ni cobros automáticos sorpresa",
] as const;

export function FinalCta() {
  return (
    <section
      aria-labelledby="cta-title"
      className="relative overflow-hidden bg-linear-to-b from-white via-brand-50/70 to-brand-50 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Izquierda: mensaje + checklist cercano (inspirado en Ref 2) */}
          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-brand-600">Empieza hoy</p>
            <h2
              id="cta-title"
              className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
            >
              Que tu trabajo hable por ti desde hoy
            </h2>
            <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-slate-600 sm:text-lg">
              Arma tu perfil en pocos minutos desde el teléfono y empieza a
              compartir tus trabajos con tus próximos clientes.
            </p>

            <ul className="mt-7 space-y-3">
              {CHECKLIST.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm font-medium text-brand-950 sm:text-base"
                >
                  <CheckCircle2
                    size={18}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-brand-600"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Derecha: tarjeta blanca elevada con CTA limpio (inspirado en Ref 2) */}
          <div className="lg:col-span-5">
            <div className="rounded-[2rem] border border-brand-100 bg-white p-7 text-center shadow-xl shadow-brand-950/8 sm:p-9">
              <p className="text-sm font-semibold text-brand-600">
                Prueba gratuita inicial
              </p>
              <p className="mt-2 text-4xl font-extrabold tracking-tight text-brand-950">
                90 días gratis
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Crea tu perfil digital hoy y decide después si sumas tu tarjeta
                NFC física.
              </p>

              <div className="mt-7">
                <ShinyButtonLink
                  href="/registro"
                  size="lg"
                  className="w-full"
                >
                  Crea tu perfil gratis
                </ShinyButtonLink>
              </div>

              <p className="mt-4 inline-flex items-center justify-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck
                  size={15}
                  aria-hidden="true"
                  className="text-brand-600"
                />
                <span>Puedes editar o dar de baja tu perfil cuando quieras</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
