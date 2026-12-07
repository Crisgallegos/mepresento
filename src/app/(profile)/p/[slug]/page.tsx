import { Mail } from "lucide-react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { AboutSection } from "@/components/profile/AboutSection";
import { ContactActions } from "@/components/profile/ContactActions";
import { Gallery } from "@/components/profile/Gallery";
import { OpeningHours } from "@/components/profile/OpeningHours";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ReviewList } from "@/components/profile/ReviewList";
import { ServiceList } from "@/components/profile/ServiceList";
import { SocialLinks } from "@/components/profile/SocialLinks";
import { StickyContactBar } from "@/components/profile/StickyContactBar";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  getAllProfessionalSlugs,
  getGalleryByProfessional,
  getProfessionalBySlug,
  getReviewsByProfessional,
  getServicesByProfessional,
} from "@/lib/data/professionals";
import { getPublicProfessionalBySlug } from "@/lib/data/public-real";
import { cn } from "@/lib/utils/cn";

type PageParams = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getAllProfessionalSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: PageParams;
}): Promise<Metadata> {
  const { slug } = await params;
  const realLookup = await getPublicProfessionalBySlug(slug);
  const professional =
    realLookup.kind === "found"
      ? realLookup.professional
      : getProfessionalBySlug(slug);

  if (!professional) {
    return { title: "Perfil no encontrado" };
  }

  const roleLower = professional.category.name.toLowerCase();
  const title = `${professional.fullName}, ${roleLower} en ${professional.commune.name}`;
  const description = `${professional.headline}. Revisa los servicios y datos de contacto de ${professional.fullName} en ${professional.commune.name}.`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | mepresento`,
      description,
      type: "profile",
      locale: "es_CL",
    },
  };
}

function ProfileSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando perfil profesional…"
      className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
    >
      <Card className="overflow-hidden">
        <div className="h-28 bg-slate-200/70 sm:h-36" />
        <div className="space-y-3 p-6">
          <div className="h-6 w-48 rounded-lg bg-slate-200/80" />
          <div className="h-4 w-72 max-w-full rounded-lg bg-slate-100" />
        </div>
      </Card>
    </div>
  );
}

async function ProfileContent({ params }: { params: PageParams }) {
  const { slug } = await params;
  const realLookup = await getPublicProfessionalBySlug(slug);

  if (realLookup.kind === "redirect") {
    permanentRedirect(`/p/${realLookup.toSlug}`);
  }

  const professional =
    realLookup.kind === "found"
      ? realLookup.professional
      : getProfessionalBySlug(slug);

  if (!professional) {
    notFound();
  }

  const services =
    realLookup.kind === "found"
      ? realLookup.services
      : getServicesByProfessional(professional.id);
  const galleryItems =
    realLookup.kind === "found"
      ? realLookup.gallery
      : getGalleryByProfessional(professional.id);
  const reviews =
    realLookup.kind === "found"
      ? realLookup.reviews
      : getReviewsByProfessional(professional.id);

  const hasEmail = Boolean(professional.email);
  const hasHours = Boolean(
    professional.openingHours && professional.openingHours.length > 0
  );
  const hasSocials = Boolean(
    professional.socialLinks && professional.socialLinks.length > 0
  );
  const hasExtraContactInfo = hasEmail || hasHours || hasSocials;

  return (
    <>
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* 1. Cabecera */}
        <ProfileHeader professional={professional} />

        {/* 2. Acciones de contacto en móvil y tablet */}
        <Card className="p-4 sm:p-5 lg:hidden">
          <ContactActions professional={professional} />
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Columna principal */}
          <div className="space-y-6 lg:col-span-8">
            {/* 3. Sobre mí */}
            <AboutSection
              bio={professional.bio}
              yearsExperience={professional.yearsExperience}
            />

            {/* 4. Servicios */}
            <ServiceList services={services} />

            {/* 5. Trabajos realizados (se oculta si no hay fotos) */}
            <Gallery items={galleryItems} />

            {/* 6. Opiniones */}
            <ReviewList
              reviews={reviews}
              ratingAverage={professional.ratingAverage}
              professionalName={professional.fullName}
            />
          </div>

          {/* 7. Contacto, redes y horarios (debajo en móvil, barra lateral fija en escritorio) */}
          <aside
            aria-labelledby="contacto-heading"
            className={cn(
              "lg:col-span-4 lg:sticky lg:top-20",
              !hasExtraContactInfo && "hidden lg:block"
            )}
          >
            <Card className="space-y-6 p-5 sm:p-6">
              <div className="space-y-4">
                <h2
                  id="contacto-heading"
                  className="text-lg font-bold tracking-tight text-brand-950"
                >
                  Contacto directo
                </h2>

                <div className="hidden lg:block">
                  <ContactActions professional={professional} />
                </div>

                {professional.email && (
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-semibold text-brand-950">
                      Correo electrónico
                    </h3>
                    <a
                      href={`mailto:${professional.email}`}
                      translate="no"
                      className="flex min-h-11 touch-manipulation items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-brand-300 hover:text-brand-800 motion-reduce:transition-none"
                    >
                      <Mail
                        size={17}
                        aria-hidden="true"
                        className="shrink-0 text-brand-600"
                      />
                      <span className="break-all">{professional.email}</span>
                    </a>
                  </div>
                )}
              </div>

              {hasHours && (
                <OpeningHours
                  hours={professional.openingHours}
                  note={professional.openingHoursNote}
                />
              )}

              {hasSocials && <SocialLinks links={professional.socialLinks} />}
            </Card>
          </aside>
        </div>

        {/* 8. Cierre discreto para captar profesionales */}
        <section
          aria-labelledby="cta-profesional-heading"
          className="pt-2"
        >
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-100 bg-brand-50/60 p-5 sm:flex-row sm:items-center sm:px-7">
            <div className="space-y-1">
              <h2
                id="cta-profesional-heading"
                className="text-base font-bold text-brand-950"
              >
                ¿Eres profesional independiente?
              </h2>
              <p className="text-sm text-slate-600">
                Crea tu perfil gratis en{" "}
                <span translate="no" className="font-medium text-brand-950">
                  mepresento
                </span>{" "}
                y comparte tu trabajo con un enlace, QR o tarjeta NFC.
              </p>
            </div>
            <ButtonLink
              href="/registro"
              variant="secondary"
              size="md"
              className="w-full shrink-0 sm:w-auto"
            >
              Crea tu perfil gratis
            </ButtonLink>
          </div>
        </section>
      </div>

      {/* 9. Barra inferior fija en móvil */}
      <StickyContactBar professional={professional} />
    </>
  );
}

export default function ProfessionalProfilePage({
  params,
}: {
  params: PageParams;
}) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <ProfileContent params={params} />
    </Suspense>
  );
}

