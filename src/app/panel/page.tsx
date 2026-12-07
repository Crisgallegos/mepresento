import {
  ArrowRight,
  Briefcase,
  Images,
  Star,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProfileCompleteness } from "@/components/panel/ProfileCompleteness";
import { PublicProfileLink } from "@/components/panel/PublicProfileLink";
import { Card } from "@/components/ui/Card";
import { getRealPanelBundle } from "@/lib/data/panel-real";
import { calculateProfileCompleteness } from "@/lib/utils/completeness";

export const metadata: Metadata = {
  title: "Inicio",
};

const PANEL_NOTICES: Record<string, string> = {
  cuenta_confirmada: "¡Cuenta confirmada! Ya puedes usar tu panel profesional.",
  contrasena_actualizada:
    "Tu contraseña se actualizó correctamente y cerramos tus otras sesiones abiertas.",
};

async function PanelNoticeBanner({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const notice =
    typeof params.aviso === "string" ? PANEL_NOTICES[params.aviso] : undefined;

  if (!notice) return null;

  return (
    <div
      role="status"
      className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
    >
      {notice}
    </div>
  );
}

export default async function PanelDashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { professional, services, gallery, limits, hasProfile, profileStatus } =
    await getRealPanelBundle();

  const completeness = calculateProfileCompleteness({
    hasAvatar: Boolean(professional.avatarUrl),
    bio: professional.bio,
    servicesCount: services.length,
    galleryCount: gallery.length,
    whatsappPhone: professional.whatsappPhone,
  });

  const firstName = professional.fullName.split(" ")[0] || professional.fullName;

  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <PanelNoticeBanner searchParams={searchParams} />
      </Suspense>

      {!hasProfile && (
        <Card className="border-brand-200 bg-brand-50/70 p-5">
          <p className="text-base font-bold text-brand-950">
            Completa tu perfil para activar tu prueba gratuita de 90 días
          </p>
          <p className="mt-1 text-sm text-brand-900">
            Ingresa tus datos básicos, categoría, comuna y WhatsApp en{" "}
            <Link href="/panel/perfil" className="font-semibold underline">
              Tu perfil
            </Link>{" "}
            para comenzar a publicar tus servicios y trabajos.
          </p>
        </Card>
      )}

      {hasProfile && profileStatus === "pending_review" && (
        <Card className="border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-950">
          <p className="font-semibold">Tu perfil está en revisión</p>
          <p className="mt-0.5">
            Mientras nuestro equipo lo revisa, ya puedes completar tus servicios y subir fotos de tus trabajos.
          </p>
        </Card>
      )}

      {/* Saludo */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
          Hola, {firstName}
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Desde aquí mantienes al día tu perfil público, tus servicios y las
          fotos de tus trabajos.
        </p>
      </div>

      {/* Enlace público */}
      <PublicProfileLink slug={professional.slug} />

      {/* Tarjetas de resumen (solo datos reales del mock) */}
      <section aria-labelledby="resumen-heading">
        <h2 id="resumen-heading" className="sr-only">
          Resumen de tu perfil
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-600">Servicios</p>
              <Briefcase
                size={18}
                aria-hidden="true"
                className="text-brand-600"
              />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-brand-950">
              {services.length}{" "}
              <span className="text-sm font-normal text-slate-500">
                de {limits.maxServices}
              </span>
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Publicados en tu perfil
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-600">Fotografías</p>
              <Images size={18} aria-hidden="true" className="text-brand-600" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-brand-950">
              {gallery.length}{" "}
              <span className="text-sm font-normal text-slate-500">
                de {limits.maxGalleryImages}
              </span>
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Trabajos en tu galería
            </p>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-600">Opiniones</p>
              <Star size={18} aria-hidden="true" className="text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold tabular-nums text-brand-950">
              {professional.reviewsCount > 0
                ? professional.ratingAverage.toFixed(1).replace(".", ",")
                : "Sin opiniones"}
            </p>
            <p className="mt-1 text-sm tabular-nums text-slate-500">
              {professional.reviewsCount === 0
                ? "Aún no recibes opiniones"
                : `${professional.reviewsCount} ${
                    professional.reviewsCount === 1
                      ? "opinión verificada por invitación"
                      : "opiniones verificadas por invitación"
                  }`}
            </p>
          </Card>
        </div>
      </section>

      {/* Completitud del perfil */}
      <ProfileCompleteness completeness={completeness} />

      {/* Accesos rápidos */}
      <section aria-labelledby="accesos-rapidos-heading" className="space-y-3">
        <h2
          id="accesos-rapidos-heading"
          className="text-lg font-bold tracking-tight text-brand-950"
        >
          Accesos rápidos
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/panel/perfil"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-brand-300 hover:bg-brand-50/30 motion-reduce:transition-none"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <UserRound size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-bold text-brand-950">
                Editar tu perfil
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Foto, presentación, WhatsApp, horarios y dirección pública.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
              <span>Ir a tu perfil</span>
              <ArrowRight size={15} aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/panel/servicios"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-brand-300 hover:bg-brand-50/30 motion-reduce:transition-none"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Briefcase size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-bold text-brand-950">
                Administrar servicios
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Agrega, edita u ordena los trabajos que ofreces y precios referenciales.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
              <span>Ir a servicios</span>
              <ArrowRight size={15} aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/panel/galeria"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-brand-300 hover:bg-brand-50/30 motion-reduce:transition-none"
          >
            <div>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Images size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-bold text-brand-950">
                Galería de trabajos
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Sube fotografías de tus trabajos terminados para mostrar tu oficio.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
              <span>Ir a galería</span>
              <ArrowRight size={15} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}

