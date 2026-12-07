import { CreditCard } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { resolvePublicNfcCard } from "@/lib/data/public-real";

export const metadata: Metadata = {
  title: "Tarjeta NFC | mepresento",
  robots: { index: false, follow: false },
};

async function NfcCardResolver({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  const resolved = await resolvePublicNfcCard(codigo);

  if (resolved.cardStatus === "active" && resolved.professionalSlug) {
    // Redirección temporal (307) para no cachear el destino si luego se bloquea la tarjeta.
    redirect(`/p/${resolved.professionalSlug}`);
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-12">
      <Card className="p-6 text-center sm:p-8">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <CreditCard size={26} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-balance text-xl font-bold text-brand-950">
          Esta tarjeta no está disponible
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          La tarjeta NFC que escaneaste aún no está activada o fue desactivada
          por su titular. Puedes buscar profesionales disponibles en el
          directorio de mepresento.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <ButtonLink href="/profesionales" variant="primary" size="md">
            Explorar directorio
          </ButtonLink>
          <ButtonLink href="/" variant="ghost" size="md">
            Volver al inicio
          </ButtonLink>
        </div>
      </Card>
    </main>
  );
}

export default function NfcCardPage({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center px-4 text-sm text-slate-500">
          Abriendo perfil profesional…
        </main>
      }
    >
      <NfcCardResolver params={params} />
    </Suspense>
  );
}
