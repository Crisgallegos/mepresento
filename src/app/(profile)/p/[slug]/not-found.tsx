import { UserX } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function ProfessionalNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col justify-center px-4 py-16 sm:px-6 sm:py-24">
      <Card className="p-7 text-center sm:p-10">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <UserX size={26} aria-hidden="true" />
        </span>

        <h1 className="mt-5 text-balance text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
          No encontramos este perfil
        </h1>

        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Es posible que la dirección tenga un error al escribirla o que el
          perfil ya no esté publicado en{" "}
          <span translate="no" className="font-medium text-brand-950">
            mepresento
          </span>
          .
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/" variant="primary" size="md">
            Ir al inicio
          </ButtonLink>
          <ButtonLink href="/registro" variant="secondary" size="md">
            Crear mi perfil gratis
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}

