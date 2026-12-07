"use client";

import { useRouter } from "next/navigation";
import { buildDirectoryHref } from "@/lib/utils/directory-url";
import type { DirectoryFilters, DirectorySort } from "@/types";

const SORT_OPTIONS: ReadonlyArray<{ value: DirectorySort; label: string }> = [
  { value: "reputacion", label: "Reputación ponderada" },
  { value: "opiniones", label: "Más opiniones" },
  { value: "recientes", label: "Más recientes" },
  { value: "nombre", label: "Nombre (A – Z)" },
];

type Props = {
  filters: DirectoryFilters;
  useCategoryRoute?: boolean;
};

export function SortSelect({ filters, useCategoryRoute = false }: Props) {
  const router = useRouter();

  function handleChange(nextSort: DirectorySort) {
    const href = buildDirectoryHref(
      filters,
      { orden: nextSort, pagina: 1 },
      { useCategoryRoute }
    );
    router.push(href);
  }

  return (
    <div className="flex items-center gap-2.5">
      <label
        htmlFor="directory-sort-select"
        className="shrink-0 text-sm font-medium text-slate-600"
      >
        Ordenar por
      </label>
      <select
        id="directory-sort-select"
        value={filters.orden}
        onChange={(event) => handleChange(event.target.value as DirectorySort)}
        className="h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-900 focus:border-brand-600 [&>option]:bg-white [&>option]:text-slate-900"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
