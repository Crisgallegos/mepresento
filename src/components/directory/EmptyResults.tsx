import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function EmptyResults({ resetHref = "/profesionales" }: { resetHref?: string }) {
  return (
    <Card className="p-8 text-center sm:p-12">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
        <SearchX size={26} aria-hidden="true" />
      </span>

      <h2 className="mt-5 text-balance text-xl font-bold tracking-tight text-brand-950 sm:text-2xl">
        No encontramos perfiles con esos criterios
      </h2>

      <p className="mx-auto mt-2.5 max-w-md text-base leading-relaxed text-slate-600">
        Prueba quitando alguno de los filtros de ubicación o especialidad, o
        busca con términos más generales.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <ButtonLink href={resetHref} variant="primary" size="md">
          Limpiar filtros
        </ButtonLink>
        <ButtonLink href="/profesionales" variant="secondary" size="md">
          Ver todo el directorio
        </ButtonLink>
      </div>
    </Card>
  );
}

