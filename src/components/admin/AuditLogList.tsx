"use client";

import { History } from "lucide-react";
import { useAuditLog } from "@/components/admin/AuditLogContext";
import { DataTable } from "@/components/admin/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { AuditLogEntry } from "@/types";

export function AuditLogList({
  initialEntries,
  maxItems,
  showSessionEntries = true,
}: {
  initialEntries: AuditLogEntry[];
  maxItems?: number;
  showSessionEntries?: boolean;
}) {
  const { sessionEntries } = useAuditLog();

  const merged = showSessionEntries
    ? [...sessionEntries, ...initialEntries]
    : initialEntries;

  const entries = maxItems ? merged.slice(0, maxItems) : merged;

  return (
    <DataTable
      caption="Registro cronológico de acciones administrativas (solo lectura)"
      rows={entries}
      rowKey={(entry) => entry.id}
      emptyTitle="Sin entradas en el registro"
      emptyDescription="No hay acciones administrativas que coincidan con los filtros seleccionados."
      columns={[
        {
          key: "timestamp",
          header: "Fecha y hora",
          className: "whitespace-nowrap tabular-nums text-slate-600",
          cell: (entry) => entry.timestamp,
        },
        {
          key: "admin",
          header: "Administrador",
          cell: (entry) => (
            <div>
              <p className="font-semibold text-brand-950">{entry.adminName}</p>
              <p className="text-xs text-slate-500">{entry.adminRoleLabel}</p>
            </div>
          ),
        },
        {
          key: "action",
          header: "Acción y objeto",
          cell: (entry) => (
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-semibold text-brand-950">
                  {entry.actionLabel}
                </span>
                {entry.isDemoSessionEntry && (
                  <Badge tone="brand">Sesión demo</Badge>
                )}
              </div>
              <p className="text-xs text-slate-600">
                {entry.targetType}: {entry.targetLabel}
              </p>
            </div>
          ),
        },
        {
          key: "reason",
          header: "Motivo registrado",
          cell: (entry) => (
            <p className="max-w-md text-sm leading-relaxed text-slate-700">
              {entry.reason}
            </p>
          ),
        },
      ]}
      mobileCard={(entry) => (
        <Card className="space-y-2 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium tabular-nums text-slate-500">
              <History size={13} aria-hidden="true" />
              <span>{entry.timestamp}</span>
            </span>
            {entry.isDemoSessionEntry ? (
              <Badge tone="brand">Sesión demo</Badge>
            ) : (
              <Badge tone="neutral">Ejemplo</Badge>
            )}
          </div>
          <p className="text-sm font-bold text-brand-950">{entry.actionLabel}</p>
          <p className="text-xs text-slate-600">
            {entry.targetType}: <strong>{entry.targetLabel}</strong> · Por{" "}
            {entry.adminName} ({entry.adminRoleLabel})
          </p>
          <p className="rounded-xl bg-surface p-2.5 text-sm text-slate-700">
            {entry.reason}
          </p>
        </Card>
      )}
    />
  );
}

