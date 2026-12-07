import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { ResendConfirmationButton } from "@/components/auth/ResendConfirmationButton";
import { SessionBar } from "@/components/auth/SessionBar";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Estado de tu cuenta",
  robots: { index: false, follow: false },
};

const COPY: Record<string, { title: string; description: string }> = {
  pendiente: {
    title: "Confirma tu correo para entrar",
    description:
      "Te enviamos un enlace al registrarte. Ábrelo para activar tu cuenta. Si no lo encuentras, revisa la carpeta de spam o pídelo nuevamente aquí abajo.",
  },
  no_disponible: {
    title: "Tu cuenta no está disponible",
    description:
      "Por ahora no puedes entrar al panel. Si crees que es un error, escríbenos y lo revisamos contigo.",
  },
  sin_permiso: {
    title: "No tienes acceso a esta sección",
    description:
      "Esta zona es solo para el equipo de mepresento. Puedes seguir usando tu panel profesional.",
  },
};

async function AccountStatusContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const key = typeof params.motivo === "string" ? params.motivo : "";
  const copy = COPY[key] ?? COPY.no_disponible;
  const user = await getSessionUser();

  return (
    <>
      <AuthCard title={copy.title} description={copy.description}>
        <div className="flex flex-col gap-3 text-sm">
          {key === "pendiente" && user?.email && (
            <ResendConfirmationButton email={user.email} />
          )}
          {key === "sin_permiso" ? (
            <Link
              href="/panel"
              className="font-semibold text-brand-700 hover:text-brand-900"
            >
              Ir a mi panel
            </Link>
          ) : (
            <Link
              href="/"
              className="font-semibold text-brand-700 hover:text-brand-900"
            >
              Volver al inicio
            </Link>
          )}
        </div>
      </AuthCard>
      {user && <SessionBar email={user.email} />}
    </>
  );
}

export default function AccountStatusPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-4 py-10">
      <Suspense
        fallback={
          <p className="text-center text-sm text-slate-500">
            Cargando estado de tu cuenta…
          </p>
        }
      >
        <AccountStatusContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
