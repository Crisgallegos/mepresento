"use client";

import { ExternalLink, MoreHorizontal, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  PANEL_PRIMARY_NAV,
  PANEL_SECONDARY_NAV,
} from "@/components/panel/panel-nav";
import { PanelNavIcon } from "@/components/panel/PanelSidebar";
import { cn } from "@/lib/utils/cn";

export function PanelBottomNav({
  publicSlug,
}: {
  publicSlug: string;
}) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (moreOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [moreOpen]);

  function handleClose() {
    setMoreOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <nav
        aria-label="Navegación móvil del panel"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xs lg:hidden"
      >
        <ul className="grid grid-cols-5">
          {PANEL_PRIMARY_NAV.map((item) => {
            const isActive = item.href === pathname;
            return (
              <li key={item.id}>
                <Link
                  href={item.href ?? "/panel"}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex min-h-14 touch-manipulation flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium transition-colors motion-reduce:transition-none",
                    isActive
                      ? "font-semibold text-brand-700"
                      : "text-slate-600 hover:text-brand-950"
                  )}
                >
                  <PanelNavIcon icon={item.icon} size={20} />
                  <span className="truncate">{item.shortLabel}</span>
                </Link>
              </li>
            );
          })}

          <li>
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-expanded={moreOpen}
              aria-controls="panel-more-dialog"
              className="flex min-h-14 w-full touch-manipulation flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium text-slate-600 transition-colors hover:text-brand-950 motion-reduce:transition-none"
            >
              <MoreHorizontal size={20} aria-hidden="true" />
              <span>Más</span>
            </button>
          </li>
        </ul>
      </nav>

      <dialog
        id="panel-more-dialog"
        ref={dialogRef}
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setMoreOpen(false);
          }
        }}
        aria-labelledby="panel-more-title"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-sm overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 id="panel-more-title" className="text-base font-bold text-brand-950">
            Más secciones del panel
          </h2>
          <button
            type="button"
            onClick={() => setMoreOpen(false)}
            aria-label="Cerrar menú"
            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <Link
            href={`/p/${publicSlug}`}
            onClick={() => setMoreOpen(false)}
            className="flex min-h-11 items-center justify-between rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-2.5 text-sm font-semibold text-brand-700"
          >
            <span>Ver mi perfil público</span>
            <ExternalLink size={16} aria-hidden="true" />
          </Link>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Gestión y cuenta
            </p>
            <ul className="mt-2 space-y-1">
              {PANEL_SECONDARY_NAV.map((item) => {
                const isActive = item.href === pathname;
                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors motion-reduce:transition-none",
                        isActive
                          ? "bg-brand-50 text-brand-700"
                          : "text-slate-700 hover:bg-slate-100 hover:text-brand-950"
                      )}
                    >
                      <PanelNavIcon icon={item.icon} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </dialog>
    </>
  );
}

