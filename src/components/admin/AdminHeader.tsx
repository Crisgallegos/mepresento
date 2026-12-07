"use client";

import { ExternalLink, Lock, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ADMIN_NAV_GROUPS } from "@/components/admin/admin-nav";
import { AdminNavIcon } from "@/components/admin/AdminSidebar";
import { hasAdminPermission } from "@/lib/data/admin";
import { cn } from "@/lib/utils/cn";
import type { AdminAccount } from "@/types";

export function AdminHeader({ admin }: { admin: AdminAccount }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (menuOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [menuOpen]);

  function handleClose() {
    setMenuOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="admin-mobile-menu"
              aria-label="Abrir menú de administración"
              className="inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-xl border border-slate-200 text-brand-950 hover:bg-slate-50 lg:hidden"
            >
              <Menu size={20} aria-hidden="true" />
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-brand-950 sm:text-base">
                Administración interna
              </p>
              <p className="truncate text-xs text-slate-600">
                {admin.fullName} ·{" "}
                <span className="font-semibold text-brand-700">
                  {admin.roleLabel}
                </span>
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-brand-950 transition-colors hover:bg-slate-50 motion-reduce:transition-none"
          >
            <span className="hidden sm:inline">Sitio público</span>
            <span className="sm:hidden">Sitio</span>
            <ExternalLink size={15} aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Menú móvil accesible */}
      <dialog
        id="admin-mobile-menu"
        ref={dialogRef}
        onClose={handleClose}
        onClick={(event) => {
          if (event.target === dialogRef.current) setMenuOpen(false);
        }}
        aria-labelledby="admin-mobile-menu-title"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-sm overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
          <h2
            id="admin-mobile-menu-title"
            className="text-base font-bold text-brand-950"
          >
            Módulos de administración
          </h2>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Cerrar menú"
            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Módulos móvil" className="space-y-5 p-4">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.id}>
              <p className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {group.label}
              </p>
              <ul className="mt-1.5 space-y-1">
                {group.items.map((item) => {
                  const isActive = item.href === pathname;
                  const allowed = hasAdminPermission(
                    admin,
                    item.requiredPermission
                  );
                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold",
                          isActive
                            ? "bg-brand-50 text-brand-700"
                            : allowed
                              ? "text-slate-700 hover:bg-slate-100"
                              : "text-slate-400"
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <AdminNavIcon icon={item.icon} />
                          <span>{item.label}</span>
                        </span>
                        {!allowed && <Lock size={13} aria-hidden="true" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </dialog>
    </>
  );
}

