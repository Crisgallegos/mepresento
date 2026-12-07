"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";

export interface ToolbarFilterOption {
  value: string;
  label: string;
}

export interface ToolbarSelectFilter {
  name: string;
  label: string;
  placeholder: string;
  options: ToolbarFilterOption[];
}

type Props = {
  searchPlaceholder: string;
  searchLabel?: string;
  filters?: ToolbarSelectFilter[];
};

export function TableToolbar({
  searchPlaceholder,
  searchLabel = "Buscar",
  filters = [],
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentQuery = searchParams.get("q") ?? "";
  const hasActiveFilters =
    Boolean(currentQuery) ||
    filters.some((f) => Boolean(searchParams.get(f.name)));

  function updateParams(updates: Record<string, string>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("pagina");
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const q = String(formData.get("q") ?? "").trim();
    updateParams({ q });
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:flex-row sm:flex-wrap sm:items-center">
      <form
        key={currentQuery}
        onSubmit={handleSearchSubmit}
        role="search"
        className="flex flex-1 items-center gap-2 sm:min-w-60"
      >
        <div className="relative flex flex-1 items-center">
          <label htmlFor="admin-toolbar-search" className="sr-only">
            {searchLabel}
          </label>
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 text-slate-400"
          />
          <input
            id="admin-toolbar-search"
            name="q"
            type="search"
            defaultValue={currentQuery}
            placeholder={searchPlaceholder}
            className="min-h-11 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-brand-950 placeholder:text-slate-400"
          />
        </div>
        <Button type="submit" variant="secondary" size="md">
          Buscar
        </Button>
      </form>

      {filters.map((filter) => {
        const value = searchParams.get(filter.name) ?? "";
        return (
          <div key={filter.name} className="sm:w-auto">
            <label htmlFor={`admin-filter-${filter.name}`} className="sr-only">
              {filter.label}
            </label>
            <select
              id={`admin-filter-${filter.name}`}
              value={value}
              onChange={(event) =>
                updateParams({ [filter.name]: event.target.value })
              }
              className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-brand-950 sm:w-auto"
            >
              <option value="">{filter.placeholder}</option>
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        );
      })}

      {hasActiveFilters && (
        <Button
          type="button"
          variant="ghost"
          size="md"
          onClick={() => router.push(pathname)}
        >
          <X size={15} aria-hidden="true" />
          <span>Limpiar</span>
        </Button>
      )}
    </div>
  );
}

