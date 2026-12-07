import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

type Props<T> = {
  caption: string;
  rows: T[];
  rowKey: (row: T) => string;
  columns: DataTableColumn<T>[];
  mobileCard: (row: T) => ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
};

export function DataTable<T>({
  caption,
  rows,
  rowKey,
  columns,
  mobileCard,
  emptyTitle = "No hay registros para mostrar",
  emptyDescription = "Prueba ajustando o limpiando los filtros.",
}: Props<T>) {
  if (rows.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-base font-bold text-brand-950">{emptyTitle}</p>
        <p className="mt-1 text-sm text-slate-600">{emptyDescription}</p>
      </Card>
    );
  }

  return (
    <>
      {/* Vista móvil en tarjetas legibles (375px) */}
      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={rowKey(row)}>{mobileCard(row)}</li>
        ))}
      </ul>

      {/* Vista tabla accesible en tablet y escritorio */}
      <Card className="hidden overflow-hidden md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead className="border-b border-slate-200 bg-surface text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={`px-4 py-3 ${col.className ?? ""}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {rows.map((row) => (
                <tr
                  key={rowKey(row)}
                  className="transition-colors hover:bg-slate-50/70 motion-reduce:transition-none"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3.5 align-top ${col.className ?? ""}`}
                    >
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}

