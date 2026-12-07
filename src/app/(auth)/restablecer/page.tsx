import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/AuthCard";
import { UpdatePasswordForm } from "@/components/auth/UpdatePasswordForm";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Restablecer contraseña",
  description: "Define una nueva contraseña para tu cuenta de mepresento.",
  robots: { index: false, follow: false },
};

async function AuthenticatedResetForm() {
  // Solo se llega con la sesión que abre el enlace de recuperación.
  await requireUser("/restablecer");
  return <UpdatePasswordForm />;
}

export default function ResetPasswordPage() {
  return (
    <AuthCard
      title="Define tu nueva contraseña"
      description="Elige una contraseña segura de al menos 8 caracteres. Cerraremos tus otras sesiones abiertas."
    >
      <Suspense
        fallback={
          <p className="text-sm text-slate-500">Verificando enlace…</p>
        }
      >
        <AuthenticatedResetForm />
      </Suspense>
    </AuthCard>
  );
}
