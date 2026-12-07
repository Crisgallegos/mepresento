import Link from "next/link";
import { cacheLife } from "next/cache";
import { BrandLogo } from "@/components/layout/Navbar";
import { getContactWhatsAppUrl, SITE_CONFIG } from "@/lib/config/site";

// Aísla la lectura del año actual para cumplir con cacheComponents en Next.js 16.
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const FOOTER_COLUMNS = [
  {
    title: "Plataforma",
    links: [
      { href: "/#como-funciona", label: "Cómo funciona" },
      { href: "/#nfc-title", label: "Tarjetas NFC" },
      { href: "/#planes", label: "Planes" },
    ],
  },
  {
    title: "Profesionales",
    links: [
      { href: "/profesionales", label: "Explorar profesionales" },
      { href: "/registro", label: "Crea tu perfil gratis" },
      { href: "/login", label: "Iniciar sesión" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terminos", label: "Términos de uso" },
      { href: "/privacidad", label: "Política de privacidad" },
    ],
  },
] as const;

export function Footer() {
  const email = SITE_CONFIG.contact.email;
  const whatsappUrl = getContactWhatsAppUrl();
  const contactLinkClass =
    "touch-manipulation text-sm text-slate-600 transition-colors hover:text-brand-700 motion-reduce:transition-none";

  return (
    <footer className="border-t border-slate-200 bg-white [&_a]:scroll-mt-20">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-4">
            <BrandLogo />
            <p className="text-sm font-medium text-brand-950">
              Tu trabajo habla por ti.
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              Identidad digital y reputación profesional para trabajadores
              independientes en Chile.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 md:col-span-8">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.title} className="space-y-3">
                <h2 className="text-sm font-semibold text-brand-950">
                  {column.title}
                </h2>
                <ul className="space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="touch-manipulation text-sm text-slate-600 transition-colors hover:text-brand-700 motion-reduce:transition-none"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-brand-950">Contacto</h2>
              <ul className="space-y-2.5">
                <li>
                  {email ? (
                    <a
                      href={`mailto:${email}`}
                      translate="no"
                      className={contactLinkClass}
                    >
                      {email}
                    </a>
                  ) : (
                    <span className="text-sm text-slate-500">
                      Correo: pendiente de definir
                    </span>
                  )}
                </li>
                <li>
                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={contactLinkClass}
                    >
                      WhatsApp
                    </a>
                  ) : (
                    <span className="text-sm text-slate-500">
                      WhatsApp: pendiente de definir
                    </span>
                  )}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-200 pt-6 text-sm leading-relaxed text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span translate="no">mepresento</span> facilita la presentación y el
            contacto entre profesionales y clientes. No certifica la calidad de
            los servicios.
          </p>
          <p className="shrink-0">
            &copy; <CurrentYear /> <span translate="no">mepresento</span>.
            Chile.
          </p>
        </div>
      </div>
    </footer>
  );
}

