import { Shield } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "@/components/panel/settings/AccountForm";
import { ChangePasswordForm } from "@/components/panel/settings/ChangePasswordForm";
import { DangerZone } from "@/components/panel/settings/DangerZone";
import { Card } from "@/components/ui/Card";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Configuración",
};

export default async function PanelSettingsPage() {
  const user = await requireUser("/panel/configuracion");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
          Configuración
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Administra los datos de acceso de tu cuenta, tu contraseña y tus
          opciones de privacidad.
        </p>
      </div>

      <AccountForm
        initialFullName={user.fullName ?? ""}
        initialEmail={user.email ?? ""}
      />

      <ChangePasswordForm />

      {/* Privacidad */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Shield size={18} aria-hidden="true" />
          </span>
          <div className="space-y-2 text-sm text-slate-600">
            <h2 className="text-lg font-bold text-brand-950">
              Privacidad de tu perfil público
            </h2>
            <p className="leading-relaxed">
              En tu perfil público se muestran tu nombre profesional, rubro,
              comuna, presentación, servicios, galería, opiniones recibidas y tu
              WhatsApp de contacto.
            </p>
            <p className="leading-relaxed">
              Los campos opcionales como tu <strong>correo electrónico</strong>,{" "}
              <strong>horarios de atención</strong> y{" "}
              <strong>redes sociales</strong> se ocultan automáticamente si los
              dejas vacíos en{" "}
              <Link
                href="/panel/perfil"
                className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
              >
                Tu perfil
              </Link>
              .
            </p>
            <p className="pt-1">
              <Link
                href="/privacidad"
                className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-800"
              >
                Leer Política de Privacidad
              </Link>
            </p>
          </div>
        </div>
      </Card>

      <DangerZone />
    </div>
  );
}

