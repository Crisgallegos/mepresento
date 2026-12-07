import Link from "next/link";
import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description:
    "Crea tu cuenta gratuita en mepresento para comenzar a construir tu perfil profesional.",
};

export default function RegistroPage() {
  return (
    <AuthCard
      title="Crea tu cuenta gratis"
      description="Comienza con tus datos de acceso. Después podrás completar tu perfil, servicios y trabajos."
      footer={
        <>
          ¿Ya tienes cuenta?{" "}
          <Link
            href="/login"
            className="font-semibold text-brand-700 hover:text-brand-900"
          >
            Inicia sesión
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}

