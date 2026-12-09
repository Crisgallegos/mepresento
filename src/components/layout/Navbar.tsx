import Link from "next/link";
import { Suspense } from "react";
import { LayoutDashboard } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { MobileMenu } from "@/components/layout/MobileMenu";
import { getSessionUser } from "@/lib/auth/session";

const NAV_LINKS = [
  { href: "/#como-funciona", label: "Cómo funciona" },
  { href: "/profesionales", label: "Profesionales" },
  { href: "/tarjetas", label: "Tarjetas" },
  { href: "/#planes", label: "Planes" },
] as const;

function GuestDesktopActions() {
  return (
    <div className="hidden items-center gap-2 md:flex">
      <ButtonLink href="/login" variant="ghost" size="sm">
        Iniciar sesión
      </ButtonLink>
      <ButtonLink href="/registro" variant="primary" size="sm">
        Crea tu perfil gratis
      </ButtonLink>
    </div>
  );
}

async function NavbarSessionControls() {
  const user = await getSessionUser();
  const isAuthenticated = Boolean(user);

  return (
    <>
      {isAuthenticated ? (
        <div className="hidden items-center gap-2 md:flex">
          <ButtonLink href="/panel" variant="primary" size="sm">
            <LayoutDashboard size={15} aria-hidden="true" />
            <span>Ir a mi panel</span>
          </ButtonLink>
        </div>
      ) : (
        <GuestDesktopActions />
      )}
      <MobileMenu links={NAV_LINKS} isAuthenticated={isAuthenticated} />
    </>
  );
}

export function BrandLogo() {
  return (
    <Link
      href="/"
      className="inline-flex touch-manipulation items-center gap-2.5 text-brand-950 transition-opacity hover:opacity-85 focus-visible:rounded-lg motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white shadow-xs"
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
      <span translate="no" className="text-lg font-bold tracking-tight">
        mepresento
      </span>
    </Link>
  );
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="touch-manipulation text-sm font-medium text-slate-600 transition-colors hover:text-brand-950 motion-reduce:transition-none"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Suspense
          fallback={
            <>
              <GuestDesktopActions />
              <MobileMenu links={NAV_LINKS} />
            </>
          }
        >
          <NavbarSessionControls />
        </Suspense>
      </div>
    </header>
  );
}

