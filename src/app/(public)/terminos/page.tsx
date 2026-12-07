import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = {
  title: "Términos de uso",
  description:
    "Condiciones de uso de la plataforma mepresento para profesionales independientes y visitantes en Chile.",
};

export default function TermsPage() {
  return (
    <div className="bg-surface py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-8 px-4 sm:px-6 lg:px-8">
        <header className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
            Condiciones de servicio
          </p>
          <h1 className="text-balance text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
            Términos de uso
          </h1>
          <p className="text-sm text-slate-600">
            Versión vigente: <strong className="text-brand-950">v1-2026</strong>{" "}
            · Aplicable en Chile.
          </p>
        </header>

        <Card className="space-y-8 p-6 text-sm leading-relaxed text-slate-700 sm:p-8 sm:text-base">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              1. Qué es mepresento
            </h2>
            <p>
              <strong>mepresento</strong> es una plataforma digital que permite
              a trabajadores y profesionales independientes en Chile crear un
              perfil público, compartirlo mediante enlace, código QR o tarjeta
              NFC, y recopilar opiniones verificadas por invitación.
            </p>
            <p>
              <strong>mepresento no es empleador, contratista ni parte</strong>{" "}
              de los acuerdos, presupuestos, pagos o trabajos convenidos entre
              un profesional y sus clientes. Cada profesional es responsable de
              la veracidad de su información, sus permisos o certificaciones y
              la calidad de los servicios que presta.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              2. Cuenta y publicación del perfil
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Para crear un perfil debes registrar un correo electrónico
                válido y confirmarlo. Eres responsable de resguardar tu
                contraseña.
              </li>
              <li>
                Los perfiles pasan por una revisión antes de aparecer
                públicamente en el directorio, con el fin de prevenir cuentas
                falsas o contenido engañoso.
              </li>
              <li>
                Está prohibido suplantar identidad, publicar datos de terceros
                sin autorización o subir imágenes que infrinjan derechos de
                autor o la ley chilena.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              3. Opiniones verificadas y moderación
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Las opiniones se reciben mediante invitaciones de un solo uso
                enviadas por el profesional a clientes reales tras finalizar un
                trabajo.
              </li>
              <li>
                Está prohibida la autoevaluación y la compra o intercambio de
                opiniones falsas.
              </li>
              <li>
                Para proteger la confianza del directorio, el profesional{" "}
                <strong>no puede editar ni eliminar</strong> la calificación ni
                el texto de una opinión recibida; sí puede publicar una
                respuesta respetuosa o reportarla al equipo de moderación si
                contiene insultos, datos personales o incumple estas reglas.
              </li>
              <li>
                Denunciar una opinión no la oculta automáticamente: nuestro
                equipo revisa cada caso y deja constancia del motivo de su
                decisión.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              4. Planes, prueba gratuita y tarjetas NFC
            </h2>
            <p>
              Al crear tu perfil profesional puedes acceder a un periodo de
              prueba gratuita (por defecto 90 días, según el plan vigente) sin
              cobros automáticos sorpresa. Si tu periodo de prueba o suscripción
              vence, tus datos se conservan pero no podrás agregar nuevos
              servicios o fotografías hasta renovar.
            </p>
            <p>
              Las tarjetas NFC vinculadas apuntan a tu perfil mediante un código
              corto independiente de tu dirección pública y pueden bloquearse en
              cualquier momento en caso de pérdida o robo.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              5. Suspensión y baja de cuenta
            </h2>
            <p>
              Podemos ocultar o suspender cuentas que incumplan estos Términos
              de uso, intentando siempre informar el motivo. Asimismo, puedes
              solicitar la baja voluntaria de tu cuenta en cualquier momento
              desde tu panel, conforme a nuestra{" "}
              <Link
                href="/privacidad"
                className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900"
              >
                Política de privacidad
              </Link>
              .
            </p>
          </section>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600">
          <Link
            href="/privacidad"
            className="font-semibold text-brand-700 hover:text-brand-900"
          >
            Ver Política de privacidad →
          </Link>
          <Link href="/" className="hover:text-brand-900">
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
