"use client";

import { SlidersHorizontal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Filters } from "@/components/directory/Filters";
import { Button, ButtonLink } from "@/components/ui/Button";
import type { Category, Commune, DirectoryFilters, Region } from "@/types";

type Props = {
  filters: DirectoryFilters;
  categories: Category[];
  regions: Region[];
  communes: Commune[];
  activeFilterCount: number;
};

export function FilterDrawer({
  filters,
  categories,
  regions,
  communes,
  activeFilterCount,
}: Props) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleDialogClose() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div className="lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-directory-filters"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 touch-manipulation items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-base font-semibold text-brand-950 transition-colors hover:bg-slate-50 motion-reduce:transition-none"
      >
        <SlidersHorizontal size={17} aria-hidden="true" />
        <span>Filtros</span>
        {activeFilterCount > 0 && (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1.5 text-xs font-bold tabular-nums text-white">
            {activeFilterCount}
          </span>
        )}
      </button>

      <dialog
        id="mobile-directory-filters"
        ref={dialogRef}
        onClose={handleDialogClose}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setOpen(false);
          }
        }}
        aria-labelledby="mobile-filters-title"
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-xs"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
          <h2
            id="mobile-filters-title"
            className="text-lg font-bold text-brand-950"
          >
            Filtrar profesionales
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar filtros"
            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 motion-reduce:transition-none"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          <Filters
            filters={filters}
            categories={categories}
            regions={regions}
            communes={communes}
            idPrefix="mobile"
            onNavigate={() => setOpen(false)}
          />
        </div>

        <div className="sticky bottom-0 flex items-center gap-3 border-t border-slate-100 bg-white px-5 py-4">
          {activeFilterCount > 0 && (
            <ButtonLink
              href="/profesionales"
              variant="ghost"
              size="md"
              onClick={() => setOpen(false)}
              className="touch-manipulation"
            >
              Limpiar
            </ButtonLink>
          )}
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setOpen(false)}
            className="flex-1 touch-manipulation"
          >
            Ver resultados
          </Button>
        </div>
      </dialog>
    </div>
  );
}
