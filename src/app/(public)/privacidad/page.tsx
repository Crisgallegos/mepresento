import type { Metadata } from "next";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { SITE_CONFIG } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Política de privacidad",
  description:
    "Conoce qué datos almacena mepresento, cómo los protegemos bajo la Ley N° 19.628 y la Ley N° 21.719 de Chile y cómo ejercer tus derechos.",
};

export default function PrivacyPolicyPage() {
  const contactEmail = SITE_CONFIG.contact.email;

  return (
    <div className="bg-surface py-12 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-8 px-4 sm:px-6 lg:px-8">
        <header className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">
            Privacidad y protección de datos
          </p>
          <h1 className="text-balance text-3xl font-bold tracking-tight text-brand-950 sm:text-4xl">
            Política de privacidad
          </h1>
          <p className="text-sm text-slate-600">
            Versión vigente: <strong className="text-brand-950">v1-2026</strong>{" "}
            · Estándar Ley N° 19.628 y Ley N° 21.719 (Chile).
          </p>
        </header>

        <Card className="space-y-8 p-6 text-sm leading-relaxed text-slate-700 sm:p-8 sm:text-base">
          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              1. Principio rector: minimización de datos
            </h2>
            <p>
              En <strong>mepresento</strong> guardamos únicamente los datos
              estrictamente necesarios para que trabajadores independientes en
              Chile tengan su perfil profesional público, reciban contactos por
              WhatsApp y construyan reputación verificable mediante opiniones
              por invitación.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              2. Qué NO almacenamos
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Clientes que dejan opiniones:</strong> no guardamos
                correo electrónico, teléfono, RUT ni dirección IP en texto
                plano.
              </li>
              <li>
                <strong>Visitantes del perfil público o directorio:</strong> no
                usamos cookies de rastreo publicitario de terceros ni perfiles
                individuales de navegación. Las estadísticas del profesional son
                únicamente totales diarios agregados.
              </li>
              <li>
                <strong>Tarjetas NFC físicas:</strong> el chip solo contiene un
                enlace corto (<code className="text-brand-800">/t/codigo</code>
                ), nunca datos personales, contraseñas ni RUT.
              </li>
              <li>
                <strong>Secretos y códigos:</strong> los enlaces de invitación a
                opinar y los códigos de activación de tarjetas se guardan
                exclusivamente como hashes criptográficos SHA-256.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              3. Datos que almacenamos, finalidad y plazos
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Titular</th>
                    <th className="px-4 py-3">Datos</th>
                    <th className="px-4 py-3">Finalidad</th>
                    <th className="px-4 py-3">Retención</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-4 py-3 font-medium text-brand-950">
                      Profesional (cuenta)
                    </td>
                    <td className="px-4 py-3">
                      Correo electrónico y hash seguro de contraseña.
                    </td>
                    <td className="px-4 py-3">
                      Acceso al panel, recuperación de clave y avisos de cuenta.
                    </td>
                    <td className="px-4 py-3">
                      Mientras la cuenta esté activa + 30 días de gracia tras
                      solicitar la baja.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-brand-950">
                      Profesional (perfil)
                    </td>
                    <td className="px-4 py-3">
                      Nombre profesional, rubro, comuna, biografía, WhatsApp,
                      correo opcional, redes, horarios, servicios y fotos.
                    </td>
                    <td className="px-4 py-3">
                      Mostrar el perfil público y permitir que los clientes te
                      contacten.
                    </td>
                    <td className="px-4 py-3">
                      Mientras la cuenta esté activa; los campos opcionales se
                      pueden borrar en cualquier momento.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-brand-950">
                      Cliente que opina
                    </td>
                    <td className="px-4 py-3">
                      Nombre público elegido (nombre, inicial o anónimo),
                      calificación (1–5), comentario opcional y registro de
                      consentimiento.
                    </td>
                    <td className="px-4 py-3">
                      Publicar una experiencia verificada por invitación en el
                      perfil del profesional.
                    </td>
                    <td className="px-4 py-3">
                      Mientras el perfil permanezca activo o según resolución de
                      moderación.
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-brand-950">
                      Antiabuso (opiniones)
                    </td>
                    <td className="px-4 py-3">
                      Huella efímera HMAC-SHA256 con sal rotativa (sin IP en
                      claro).
                    </td>
                    <td className="px-4 py-3">
                      Prevenir spam y envíos duplicados.
                    </td>
                    <td className="px-4 py-3">
                      Máximo 30 días; luego se elimina automáticamente.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              4. Consentimiento al publicar una opinión
            </h2>
            <p>
              Antes de enviar una opinión, el cliente elige cómo mostrar su
              nombre (completo, solo nombre e inicial, o anónimo) y acepta de
              forma expresa la publicación pública de su calificación y
              comentario. Guardamos la fecha y versión exacta de este
              consentimiento (<code className="text-brand-800">v1-2026</code>).
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              5. Eliminación de cuenta y plazo de gracia
            </h2>
            <p>
              Puedes solicitar la eliminación de tu cuenta en cualquier momento
              desde <strong>Panel → Configuración → Zona de peligro</strong>:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong>Efecto inmediato:</strong> tu perfil público deja de
                mostrarse, desapareces del directorio y tus tarjetas NFC dejan
                de redirigir.
              </li>
              <li>
                <strong>Plazo de gracia (30 días):</strong> permite revertir una
                baja accidental o cerrar incidencias abiertas.
              </li>
              <li>
                <strong>Eliminación definitiva (día 31):</strong> se purgan tus
                datos de perfil, fotografías almacenadas y cuenta de acceso.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              6. Transferencia internacional de datos
            </h2>
            <p>
              Para ofrecer una conexión rápida y confiable desde Chile, la base
              de datos y el almacenamiento de imágenes de{" "}
              <strong>mepresento</strong> operan en infraestructura de{" "}
              <strong>Supabase alojada en São Paulo, Brasil</strong> (región{" "}
              <code className="text-brand-800">sa-east-1</code>). Brasil cuenta
              con legislación de protección de datos (LGPD) y toda la
              comunicación se protege con cifrado en tránsito (TLS) y en reposo.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-brand-950">
              7. Tus derechos (acceso, rectificación, cancelación y oposición)
            </h2>
            <p>
              Conforme a la legislación chilena vigente (Ley N° 19.628 y Ley N°
              21.719), puedes solicitar acceso, rectificación, supresión u
              oposición respecto de tus datos personales directamente desde tu
              panel o escribiéndonos
              {contactEmail ? (
                <>
                  {" "}
                  a{" "}
                  <a
                    href={`mailto:${contactEmail}`}
                    translate="no"
                    className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900"
                  >
                    {contactEmail}
                  </a>
                </>
              ) : (
                " a través de nuestros canales de contacto oficiales"
              )}
              .
            </p>
          </section>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600">
          <Link
            href="/terminos"
            className="font-semibold text-brand-700 hover:text-brand-900"
          >
            Ver Términos de uso →
          </Link>
          <Link href="/" className="hover:text-brand-900">
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
