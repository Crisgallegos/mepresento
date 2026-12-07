import { ProfessionalCard } from "@/components/profile/ProfessionalCard";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getFeaturedProfessionals } from "@/lib/data/professionals";

export function ProfilePreview() {
  const professionals = getFeaturedProfessionals();

  return (
    <section aria-labelledby="perfiles-title" className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Contenedor destacado en azul suave redondeado (inspirado en Ref 1) */}
        <div className="rounded-[2rem] border border-brand-100 bg-brand-50/75 px-5 py-10 sm:px-8 sm:py-12 lg:px-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-brand-600">
                Perfiles de ejemplo
              </p>
              <h2
                id="perfiles-title"
                className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-brand-950 sm:text-4xl"
              >
                Así se ve un perfil en <span translate="no">mepresento</span>
              </h2>
              <p className="mt-2.5 text-pretty text-base leading-relaxed text-slate-600">
                Ejemplos referenciales para mostrar cómo presentas tu oficio, tu
                comuna y las opiniones de tus clientes.
              </p>
            </div>
            <ButtonLink
              href="/profesionales"
              variant="secondary"
              size="md"
              className="self-start rounded-full lg:self-auto"
            >
              Explorar directorio
            </ButtonLink>
          </div>

          {professionals.length === 0 ? (
            <Card className="mt-10 p-8 text-center">
              <p className="text-base text-slate-600">
                Aún no hay perfiles destacados para mostrar en esta vista previa.
              </p>
              <div className="mt-5 flex justify-center">
                <ButtonLink href="/registro" variant="primary" size="md">
                  Crea tu perfil gratis
                </ButtonLink>
              </div>
            </Card>
          ) : (
            <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {professionals.map((professional) => (
                <li key={professional.id}>
                  <ProfessionalCard
                    professional={professional}
                    showExampleBadge
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
