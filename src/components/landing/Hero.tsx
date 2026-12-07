import { CheckCircle2, MapPin, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ProfessionalAvatar } from "@/components/profile/ProfessionalAvatar";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { ShinyButtonLink } from "@/components/ui/shiny-button";
import { Stars } from "@/components/ui/Stars";
import { getHeroProfileExample } from "@/lib/data/professionals";

export function Hero() {
  const profile = getHeroProfileExample();

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-linear-to-b from-brand-50/90 via-brand-50/40 to-white"
    >
      {/* Forma orgánica azul suave detrás del retrato (inspirada en las referencias) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-16 hidden h-[640px] w-[54%] rounded-bl-[10rem] bg-brand-100/75 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[46%] top-20 hidden h-5 w-5 rounded-full bg-brand-300/70 lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-28 left-[44%] hidden h-3.5 w-3.5 rounded-full bg-brand-400/60 lg:block"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 pb-12 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-16 lg:pt-14">
        {/* Columna izquierda: mensaje cercano + CTAs + 3 pilares sutiles */}
        <div className="lg:col-span-6">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-sm font-medium text-brand-700 shadow-xs ring-1 ring-brand-200/70">
            <CheckCircle2 size={15} aria-hidden="true" className="text-brand-600" />
            <span>Personas reales, oficios de confianza en Chile</span>
          </p>

          <h1
            id="hero-title"
            className="mt-5 text-balance text-[clamp(2.5rem,4.3vw+1.3rem,4.25rem)] font-extrabold leading-[1.06] tracking-tight text-brand-950"
          >
            Tu trabajo habla por ti.
          </h1>

          <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-slate-600 sm:text-xl">
            Encuentra profesionales independientes recomendados en tu comuna, o
            crea tu perfil para mostrar tus trabajos y recibir clientes directo
            en tu WhatsApp.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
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
        </div>

        {/* Columna derecha: retrato en marco orgánico + tarjetas flotantes */}
        <div className="lg:col-span-6">
          <div className="relative mx-auto max-w-[520px] pb-12 sm:pb-10">
            <div className="relative overflow-hidden rounded-[2.25rem] border-4 border-white bg-brand-100 shadow-2xl shadow-brand-950/10">
              <Image
                src="/images/hero-buscando-profesional.webp"
                alt="Persona en su hogar buscando un profesional de confianza desde su teléfono"
                width={1120}
                height={836}
                sizes="(max-width: 1024px) 100vw, 520px"
                priority
                className="aspect-[4/3] h-auto w-full object-cover"
              />
            </div>

            {/* Píldora flotante superior derecha */}
            <div
              aria-hidden="true"
              className="hidden items-center gap-2.5 rounded-2xl border border-brand-100 bg-white/95 px-4 py-3 shadow-lg shadow-brand-950/8 backdrop-blur-xs sm:absolute sm:-right-4 sm:top-6 sm:flex"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <MessageCircle size={16} />
              </span>
              <div className="text-left">
                <p className="text-xs font-bold text-brand-950">
                  Contacto directo
                </p>
                <p className="text-xs text-slate-500">Sin intermediarios</p>
              </div>
            </div>

            {/* Tarjeta flotante inferior izquierda: perfil de ejemplo */}
            <Link
              href={`/p/${profile.slug}`}
              className="group relative -mt-10 ml-3 mr-3 block rounded-2xl border border-brand-100/90 bg-white/95 p-4 shadow-xl shadow-brand-950/10 backdrop-blur-xs transition-colors hover:border-brand-300 sm:absolute sm:-left-4 sm:bottom-0 sm:right-auto sm:m-0 sm:w-[310px] motion-reduce:transition-none"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <ProfessionalAvatar professional={profile} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-brand-950">
                      {profile.fullName}
                    </p>
                    <p className="truncate text-xs font-semibold text-brand-700">
                      {profile.category.name}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                      <MapPin size={12} aria-hidden="true" />
                      <span className="truncate">{profile.commune.name}</span>
                    </p>
                  </div>
                </div>
                <Badge tone="neutral">Ejemplo</Badge>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                <Stars
                  rating={profile.ratingAverage}
                  count={profile.reviewsCount}
                  size={14}
                />
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                  <MessageCircle size={12} aria-hidden="true" />
                  <span>WhatsApp</span>
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Separador orgánico ondulado hacia la marquesina azul */}
      <div aria-hidden="true" className="relative -mb-px w-full overflow-hidden leading-none">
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
