import Link from "next/link";
import { cacheLife } from "next/cache";
import { Check } from "lucide-react";
import { BrandLogo } from "@/components/layout/Navbar";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const HIGHLIGHTS = [
  "Tu perfil público listo para compartir por enlace, QR o tarjeta NFC.",
  "Contacto directo con tus clientes a través de WhatsApp.",
  "Opiniones verificadas por invitación que respaldan tu trabajo.",
] as const;

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-surface lg:grid lg:grid-cols-12">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-brand-600 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Saltar al contenido principal
      </a>

      {/* Cabecera ligera solo en móvil y tablet */}
      <header className="border-b border-slate-200/80 bg-white lg:hidden">
        <div className="mx-auto flex h-14 max-w-md items-center justify-between px-4">
          <BrandLogo />
          <Link
            href="/"
            className="inline-flex min-h-11 touch-manipulation items-center rounded-xl px-2.5 text-sm font-medium text-slate-600 transition-colors hover:text-brand-950 motion-reduce:transition-none"
          >
            Volver al inicio
          </Link>
        </div>
      </header>

      {/* Panel lateral de marca en escritorio */}
      <aside className="relative hidden overflow-hidden bg-brand-950 p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between xl:p-12 [&_a:focus-visible]:outline-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-[420px] w-[420px] rounded-full bg-[radial-gradient(closest-side,rgb(37_99_235/0.45),transparent)]"
        />

        <div className="relative">
          <Link
            href="/"
            className="inline-flex touch-manipulation items-center gap-2.5 text-white transition-opacity hover:opacity-85 motion-reduce:transition-none"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-xs"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="3"
                  y="4"
                  width="18"
                  height="16"
                  rx="3.5"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle cx="9" cy="11" r="2.2" fill="currentColor" />
                <path
                  d="M14 10H18M14 14H17M6.5 16.5C7.1 15 8.2 14.5 9 14.5C9.8 14.5 10.9 15 11.5 16.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span translate="no" className="text-xl font-bold tracking-tight">
              mepresento
            </span>
          </Link>
        </div>

        <div className="relative space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-brand-300">
              Para trabajadores independientes en Chile
            </p>
            <p className="text-balance text-3xl font-bold tracking-tight text-white xl:text-4xl">
              Tu trabajo habla por ti.
            </p>
            <p className="max-w-md text-base leading-relaxed text-brand-100">
              Presenta tus servicios, trabajos realizados y opiniones de
              clientes en un solo enlace.
            </p>
          </div>

          <ul className="space-y-3 pt-2">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-brand-100"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-600/40 text-brand-200"
                >
                  <Check size={13} />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-brand-200">
          &copy; <CurrentYear /> <span translate="no">mepresento</span> ·
          Plataforma de presentación y contacto.
        </p>
      </aside>

      {/* Zona del formulario */}
      <main
        id="contenido-principal"
        className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:col-span-7 lg:px-10"
      >
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}

