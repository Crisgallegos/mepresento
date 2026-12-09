"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";

type NavLink = {
  href: string;
  label: string;
};

export function MobileMenu({
  links,
  isAuthenticated = false,
}: {
  links: ReadonlyArray<NavLink>;
  isAuthenticated?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [open]);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav-menu"
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 motion-reduce:transition-none"
      >
        {open ? (
          <X size={20} aria-hidden="true" />
        ) : (
          <Menu size={20} aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          id="mobile-nav-menu"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-slate-200 bg-white px-4 pb-5 pt-3 shadow-lg"
        >
          <nav aria-label="Navegación móvil" className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className="touch-manipulation rounded-xl px-3 py-2.5 text-base font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-brand-950 motion-reduce:transition-none"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <ButtonLink
                href="/panel"
                variant="primary"
                size="md"
                onClick={closeMenu}
                className="w-full touch-manipulation"
              >
                Ir a mi panel
              </ButtonLink>
            ) : (
              <>
                <ButtonLink
                  href="/login"
                  variant="ghost"
                  size="md"
                  onClick={closeMenu}
                  className="w-full touch-manipulation"
                >
                  Iniciar sesión
                </ButtonLink>
                <ButtonLink
                  href="/registro"
                  variant="primary"
                  size="md"
                  onClick={closeMenu}
                  className="w-full touch-manipulation"
                >
                  Crea tu perfil gratis
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

