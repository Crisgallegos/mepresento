import Link from "next/link";
import { cacheLife } from "next/cache";
import { BrandLogo } from "@/components/layout/Navbar";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export default function ProfileLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-surface">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-brand-600 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Saltar al contenido principal
      </a>

      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo />
          <Link
            href="/registro"
            className="inline-flex min-h-11 touch-manipulation items-center rounded-xl px-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 motion-reduce:transition-none"
          >
            Crea tu perfil
          </Link>
        </div>
      </header>

      <main
        id="contenido-principal"
        className="flex-1 scroll-mt-16 [&_a]:scroll-mt-16 [&_button]:scroll-mt-16"
      >
        {children}
      </main>

      {/* pb-28 en móvil reserva espacio real sobre StickyContactBar + safe-area */}
      <footer className="border-t border-slate-200 bg-white pb-28 pt-8 lg:pb-10 [&_a]:scroll-mt-16">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 text-sm leading-relaxed text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            <span translate="no">mepresento</span> facilita la presentación y el
            contacto entre profesionales y clientes. No certifica la calidad de
            los servicios.
          </p>
          <p className="shrink-0">
            &copy; <CurrentYear /> <span translate="no">mepresento</span>
          </p>
        </div>
      </footer>
    </div>
  );
}

