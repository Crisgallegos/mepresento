import Link from "next/link";
import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { RecoverForm } from "@/components/auth/RecoverForm";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  description: "Solicita instrucciones para restablecer tu contraseña en mepresento.",
};

export default function RecuperarPage() {
  return (
    <AuthCard
      title="Recuperar contraseña"
      description="Ingresa el correo con el que te registraste y te enviaremos instrucciones."
      footer={
        <Link
          href="/login"
          className="font-semibold text-brand-700 hover:text-brand-900"
        >
          Volver a iniciar sesión
        </Link>
      }
    >
      <RecoverForm />
    </AuthCard>
  );
}

