import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildDirectoryHref } from "@/lib/utils/directory-url";
import { cn } from "@/lib/utils/cn";
import type { DirectoryFilters } from "@/types";

type Props = {
  filters: DirectoryFilters;
  currentPage: number;
  totalPages: number;
  useCategoryRoute?: boolean;
};

export function Pagination({
  filters,
  currentPage,
  totalPages,
  useCategoryRoute = false,
}: Props) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  const prevPage = currentPage > 1 ? currentPage - 1 : null;
  const nextPage = currentPage < totalPages ? currentPage + 1 : null;

  function pageHref(targetPage: number): string {
    return buildDirectoryHref(
      filters,
      { pagina: targetPage },
      { useCategoryRoute }
    );
  }

  return (
    <nav
      aria-label="Paginación del directorio"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-6"
    >
      {prevPage ? (
        <Link
          href={pageHref(prevPage)}
          className="inline-flex h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-brand-950 transition-colors hover:bg-slate-50 motion-reduce:transition-none"
        >
          <ChevronLeft size={17} aria-hidden="true" />
          <span>Anterior</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200/70 bg-slate-100/70 px-4 text-sm font-semibold text-slate-400"
        >
          <ChevronLeft size={17} aria-hidden="true" />
          <span>Anterior</span>
        </span>
      )}

      <ul className="flex flex-wrap items-center gap-1.5">
        {pages.map((pageNumber) => {
          const isCurrent = pageNumber === currentPage;
          return (
            <li key={pageNumber}>
              <Link
                href={pageHref(pageNumber)}
                aria-current={isCurrent ? "page" : undefined}
                aria-label={`Página ${pageNumber}`}
                className={cn(
                  "inline-flex h-11 min-w-11 touch-manipulation items-center justify-center rounded-xl px-3 text-sm font-semibold tabular-nums transition-colors motion-reduce:transition-none",
                  isCurrent
                    ? "bg-brand-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-brand-950"
                )}
              >
                {pageNumber}
              </Link>
            </li>
          );
        })}
      </ul>

      {nextPage ? (
        <Link
          href={pageHref(nextPage)}
          className="inline-flex h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-brand-950 transition-colors hover:bg-slate-50 motion-reduce:transition-none"
        >
          <span>Siguiente</span>
          <ChevronRight size={17} aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-slate-200/70 bg-slate-100/70 px-4 text-sm font-semibold text-slate-400"
        >
          <span>Siguiente</span>
          <ChevronRight size={17} aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}

