import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dejar una opinión",
  description:
    "Comparte tu experiencia con un profesional mediante tu enlace personal de invitación en mepresento.",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

export default function OpinarLayout({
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

      {/* Cabecera ligera sin navegación comercial ni enlaces innecesarios */}
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4 sm:px-6">
          <div className="inline-flex items-center gap-2.5 text-brand-950">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white shadow-xs"
            >
              <svg
                width="17"
                height="17"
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
            <span translate="no" className="text-lg font-bold tracking-tight">
              mepresento
            </span>
          </div>

          <span className="text-sm font-medium text-slate-500">
            Invitación privada
          </span>
        </div>
      </header>

      <main
        id="contenido-principal"
        className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-10"
      >
        {children}
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-6">
        <p className="mx-auto max-w-xl px-4 text-center text-sm leading-relaxed text-slate-500 sm:px-6">
          <span translate="no">mepresento</span> facilita la presentación y el
          contacto entre profesionales y clientes. No certifica la calidad de
          los servicios.
        </p>
      </footer>
    </div>
  );
}

