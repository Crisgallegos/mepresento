import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "@/components/auth/LoginForm";
import { safeNextPath } from "@/lib/auth/redirect";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu cuenta profesional en mepresento.",
};

const NOTICES: Record<string, { tone: "warn" | "ok"; text: React.ReactNode }> = {
  enlace_invalido: {
    tone: "warn",
    text: (
      <>
        El enlace ya no es válido o venció. Puedes{" "}
        <Link href="/recuperar" className="font-semibold underline">
          pedir uno nuevo
        </Link>{" "}
        o iniciar sesión si ya confirmaste tu cuenta.
      </>
    ),
  },
  sesion_cerrada: { tone: "ok", text: "Cerraste sesión. ¡Hasta pronto!" },
  sesion_expirada: {
    tone: "warn",
    text: "Tu sesión se cerró automáticamente por inactividad. Inicia sesión nuevamente para continuar.",
  },
  cuenta_eliminada: {
    tone: "ok",
    text: "Tu cuenta fue marcada para eliminación y tu perfil dejó de mostrarse públicamente.",
  },
};

async function LoginFormWithParams({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(
    typeof params.next === "string" ? params.next : undefined
  );
  const notice =
    typeof params.aviso === "string" ? NOTICES[params.aviso] : undefined;

  return (
    <div className="space-y-4">
      {notice && (
        <div
          role={notice.tone === "warn" ? "alert" : "status"}
          className={
            notice.tone === "warn"
              ? "rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
              : "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
          }
        >
          {notice.text}
        </div>
      )}
      <LoginForm nextPath={nextPath} />
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <AuthCard
      title="Iniciar sesión"
      description="Ingresa con tu correo y contraseña para administrar tu perfil."
      footer={
        <>
          ¿Aún no tienes cuenta?{" "}
          <Link
            href="/registro"
            className="font-semibold text-brand-700 hover:text-brand-900"
          >
            Crea tu perfil gratis
          </Link>
        </>
      }
    >
      <Suspense fallback={<LoginForm />}>
        <LoginFormWithParams searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
