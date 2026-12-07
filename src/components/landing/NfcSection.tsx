import { CheckCircle2, QrCode, ShieldCheck, Smartphone } from "lucide-react";
import { NfcCardIllustration } from "@/components/landing/NfcCardIllustration";
import { ButtonLink } from "@/components/ui/Button";
import { getHeroProfileExample } from "@/lib/data/professionals";

const HIGHLIGHTS = [
  {
    title: "Un toque y se abre tu perfil",
    description: "Sin instalar aplicaciones ni dictar tu número.",
    icon: Smartphone,
  },
  {
    title: "Código QR de respaldo",
    description: "Compatible con cualquier teléfono con cámara.",
    icon: QrCode,
  },
  {
    title: "Segura si se pierde",
    description: "No guarda datos personales y se bloquea en un clic.",
    icon: ShieldCheck,
  },
  {
    title: "Siempre actualizada",
    description: "Cambia tus datos o precios sin reemplazar la tarjeta.",
    icon: CheckCircle2,
  },
] as const;

export function NfcSection() {
  const profile = getHeroProfileExample();

  return (
    <section aria-labelledby="nfc-title" className="bg-white py-10 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Banner editorial redondeado en azul vibrante (inspirado en las referencias) */}
        <div className="relative overflow-hidden rounded-[2rem] bg-linear-to-br from-brand-600 via-brand-700 to-brand-900 px-6 py-12 text-white shadow-xl shadow-brand-900/15 sm:px-10 sm:py-14 lg:px-14 [&_a:focus-visible]:outline-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-brand-400/20 blur-2xl"
          />

          <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <figure className="lg:col-span-5">
              <div className="mx-auto w-full max-w-[420px]">
                <NfcCardIllustration
                  size="lg"
                  tone="brand"
                  name={profile.fullName}
                  role={`${profile.category.name} en ${profile.commune.name}`}
                  url={`mepresento.cl/p/${profile.slug}`}
                  className="rotate-[-2deg] shadow-2xl"
                />
              </div>
              <figcaption className="mt-5 text-center text-xs text-brand-100/90">
                Ilustración referencial de tarjeta NFC con código QR de respaldo.
              </figcaption>
            </figure>

            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-brand-100">
                Tarjeta NFC opcional
              </p>
              <h2
                id="nfc-title"
                className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-white sm:text-4xl"
              >
                Comparte tu perfil en persona con un solo toque
              </h2>
              <p className="mt-3 max-w-xl text-pretty text-base leading-relaxed text-brand-100">
                Tu perfil digital funciona aunque no compres tarjeta. Y si
                quieres destacar en terreno, puedes pedir el pack con tarjeta
                lista para usar.
              </p>

              <ul className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li
                      key={item.title}
                      className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-white">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs leading-relaxed text-brand-100">
                          {item.description}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink
                  href="#planes"
                  variant="secondary"
                  size="lg"
                  className="rounded-full border-transparent bg-white text-brand-950 hover:bg-brand-50"
                >
                  Ver planes con o sin tarjeta
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
