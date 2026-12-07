"use client";

import {
  Ban,
  History,
  PackagePlus,
  RefreshCw,
  RotateCcw,
  Unlink,
} from "lucide-react";
import { useState } from "react";
import { useAuditLog } from "@/components/admin/AuditLogContext";
import { DataTable } from "@/components/admin/DataTable";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { ReasonDialog } from "@/components/admin/ReasonDialog";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import { Input } from "@/components/ui/Input";
import { hasAdminPermission } from "@/lib/data/admin";
import { validateCardBatchInput } from "@/lib/validation/admin";
import type { FieldErrors } from "@/lib/validation/panel";
import type {
  AdminAccount,
  AdminCardRecord,
  AdminCardStatus,
  AuditActionType,
} from "@/types";

type CardActionKind = "block" | "unblock" | "replace" | "unlink";

export function CardInventoryTable({
  initialCards,
  admin,
}: {
  initialCards: AdminCardRecord[];
  admin: AdminAccount;
}) {
  const { recordDemoAction } = useAuditLog();
  const [cards, setCards] = useState<AdminCardRecord[]>(initialCards);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    card: AdminCardRecord;
    action: CardActionKind;
  } | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Formulario de lote nuevo (demostración, nunca genera códigos en el navegador)
  const [batchCode, setBatchCode] = useState("");
  const [quantity, setQuantity] = useState("25");
  const [supplierNote, setSupplierNote] = useState("");
  const [batchErrors, setBatchErrors] = useState<
    FieldErrors<"batchCode" | "quantity" | "supplierNote">
  >({});

  const selected = cards.find((c) => c.id === selectedId) ?? null;
  const canManage = hasAdminPermission(admin, "cards:manage");
  const canBatches = hasAdminPermission(admin, "cards:batches");

  function handleConfirmCardReason(reason: string) {
    if (!pendingAction) return;
    const { card, action } = pendingAction;

    const nextStatusMap: Record<CardActionKind, AdminCardStatus> = {
      block: "blocked",
      unblock: "active",
      replace: "replaced",
      unlink: "in_inventory",
    };

    const metaMap: Record<
      CardActionKind,
      { type: AuditActionType; label: string }
    > = {
      block: { type: "block_card", label: "Bloqueo de tarjeta NFC" },
      unblock: { type: "unblock_card", label: "Desbloqueo de tarjeta NFC" },
      replace: { type: "replace_card", label: "Reemplazo de tarjeta NFC" },
      unlink: { type: "unlink_card", label: "Desvinculación de tarjeta NFC" },
    };

    const today = "2026-12-02";

    setCards((prev) =>
      prev.map((item) => {
        if (item.id !== card.id) return item;
        return {
          ...item,
          status: nextStatusMap[action],
          professionalName:
            action === "unlink" ? undefined : item.professionalName,
          blockedAt: action === "block" ? today : item.blockedAt,
          history: [
            {
              id: `ch-demo-${Date.now()}`,
              date: today,
              event: metaMap[action].label,
              actor: admin.fullName,
              note: reason,
            },
            ...item.history,
          ],
        };
      })
    );

    recordDemoAction({
      actionType: metaMap[action].type,
      actionLabel: metaMap[action].label,
      targetType: "Tarjeta",
      targetLabel: card.maskedCode,
      reason,
    });

    setFeedback(
      `${metaMap[action].label} sobre ${card.maskedCode} aplicada en vista previa y anotada en el registro de sesión.`
    );
    setPendingAction(null);
  }

  function handleBatchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateCardBatchInput({
      batchCode,
      quantity,
      supplierNote,
    });
    setBatchErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const cleanCode = batchCode.trim().toUpperCase();
    recordDemoAction({
      actionType: "register_card_batch",
      actionLabel: "Registro de lote de tarjetas",
      targetType: "Lote",
      targetLabel: `${cleanCode} (${quantity} tarjetas)`,
      reason:
        supplierNote.trim() ||
        "Registro demostrativo de lote de fabricación NFC.",
    });

    setFeedback(
      `Lote ${cleanCode} (${quantity} unidades) validado en modo demostración. Los códigos cortos reales siempre se generan en el servidor, nunca en el navegador.`
    );
    setBatchCode("");
    setSupplierNote("");
  }

  return (
    <div className="space-y-6">
      <div aria-live="polite">
        {feedback && (
          <DemoNotice
            title="Acción registrada en demostración"
            description={feedback}
          />
        )}
      </div>

      {/* Detalle e historial de tarjeta seleccionada */}
      {selected && (
        <Card className="border-brand-200 p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  translate="no"
                  className="font-mono text-lg font-bold text-brand-950"
                >
                  {selected.maskedCode}
                </h2>
                <StatusBadge status={selected.status} />
                <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {selected.batchCode}
                </span>
              </div>
              <p className="text-sm text-slate-600">
                Perfil asociado:{" "}
                <strong>{selected.professionalName ?? "Sin asignar"}</strong> ·
                Ingreso: <span className="tabular-nums">{selected.createdAt}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="inline-flex min-h-11 items-center self-start rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cerrar detalle
            </button>
          </div>

          {/* Historial de la tarjeta */}
          <div className="mt-4 rounded-2xl bg-surface p-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600">
              <History size={13} aria-hidden="true" />
              <span>Historial de la tarjeta</span>
            </p>
            <ul className="mt-2 space-y-2 text-xs text-slate-700">
              {selected.history.map((entry) => (
                <li key={entry.id} className="rounded-xl bg-white px-3 py-2">
                  <span className="font-semibold text-brand-950">
                    {entry.event}
                  </span>{" "}
                  · <span className="tabular-nums">{entry.date}</span> ·{" "}
                  {entry.actor}
                  {entry.note ? ` — ${entry.note}` : ""}
                </li>
              ))}
            </ul>
          </div>

          {/* Acciones sobre la tarjeta */}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            <PermissionGate admin={admin} permission="cards:manage" mode="inline">
              <>
                {selected.status !== "blocked" && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAction({ card: selected, action: "block" })
                    }
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Ban size={15} aria-hidden="true" />
                    <span>Bloquear</span>
                  </button>
                )}

                {selected.status === "blocked" && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAction({ card: selected, action: "unblock" })
                    }
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <RotateCcw size={15} aria-hidden="true" />
                    <span>Desbloquear</span>
                  </button>
                )}

                {selected.status !== "replaced" && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAction({ card: selected, action: "replace" })
                    }
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-brand-950 hover:bg-slate-50"
                  >
                    <RefreshCw size={15} aria-hidden="true" />
                    <span>Marcar reemplazo</span>
                  </button>
                )}

                {selected.professionalName && (
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAction({ card: selected, action: "unlink" })
                    }
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Unlink size={15} aria-hidden="true" />
                    <span>Desvincular</span>
                  </button>
                )}
              </>
            </PermissionGate>
          </div>
        </Card>
      )}

      {/* Inventario */}
      <DataTable
        caption="Inventario de tarjetas NFC"
        rows={cards}
        rowKey={(card) => card.id}
        emptyTitle="No se encontraron tarjetas NFC"
        columns={[
          {
            key: "code",
            header: "Código (enmascarado)",
            className: "font-mono font-bold text-brand-950",
            cell: (card) => <span translate="no">{card.maskedCode}</span>,
          },
          {
            key: "batch",
            header: "Lote",
            className: "text-slate-700",
            cell: (card) => card.batchCode,
          },
          {
            key: "status",
            header: "Estado",
            cell: (card) => <StatusBadge status={card.status} />,
          },
          {
            key: "pro",
            header: "Perfil asociado",
            className: "text-slate-700",
            cell: (card) => card.professionalName ?? "Sin asignar",
          },
          {
            key: "date",
            header: "Fecha",
            className: "whitespace-nowrap tabular-nums text-slate-600",
            cell: (card) => card.linkedAt ?? card.createdAt,
          },
          {
            key: "actions",
            header: "Historial",
            cell: (card) => (
              <button
                type="button"
                onClick={() => setSelectedId(card.id)}
                className="inline-flex min-h-10 touch-manipulation items-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50"
              >
                {canManage ? "Gestionar" : "Ver historial"}
              </button>
            ),
          },
        ]}
        mobileCard={(card) => (
          <Card className="space-y-2.5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                translate="no"
                className="font-mono text-sm font-bold text-brand-950"
              >
                {card.maskedCode}
              </span>
              <StatusBadge status={card.status} />
            </div>
            <p className="text-xs text-slate-600">
              Lote: {card.batchCode} · Perfil:{" "}
              <strong>{card.professionalName ?? "Sin asignar"}</strong>
            </p>
            <button
              type="button"
              onClick={() => setSelectedId(card.id)}
              className="inline-flex min-h-11 w-full touch-manipulation items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
            >
              Ver historial y acciones
            </button>
          </Card>
        )}
      />

      {/* Registrar lote nuevo */}
      {canBatches && (
        <Card className="p-5 sm:p-6">
          <h2 className="text-lg font-bold text-brand-950">
            Registrar nuevo lote de tarjetas (demostración)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Los códigos cortos aleatorios se generarán exclusivamente en el
            servidor al emitir el lote. Este formulario valida los datos en modo
            demostración.
          </p>

          <form
            onSubmit={handleBatchSubmit}
            noValidate
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <Input
              id="batch-code"
              label="Código de lote"
              value={batchCode}
              onChange={(event) => {
                setBatchCode(event.target.value.toUpperCase());
                setBatchErrors((p) => ({ ...p, batchCode: undefined }));
              }}
              error={batchErrors.batchCode}
              placeholder="LOTE-2026-03"
            />
            <Input
              id="batch-qty"
              label="Cantidad de tarjetas"
              inputMode="numeric"
              value={quantity}
              onChange={(event) => {
                setQuantity(event.target.value.replace(/\D/g, ""));
                setBatchErrors((p) => ({ ...p, quantity: undefined }));
              }}
              error={batchErrors.quantity}
            />
            <Input
              id="batch-note"
              label="Nota de lote (opcional)"
              value={supplierNote}
              onChange={(event) => setSupplierNote(event.target.value)}
              error={batchErrors.supplierNote}
              placeholder="Ej. PVC mate Los Ángeles"
            />
            <div className="sm:col-span-3">
              <Button type="submit" variant="primary" size="md">
                <PackagePlus size={16} aria-hidden="true" />
                <span>Registrar lote (demostración)</span>
              </Button>
            </div>
          </form>
        </Card>
      )}

      <ReasonDialog
        open={Boolean(pendingAction)}
        title={
          pendingAction?.action === "block"
            ? `Bloquear tarjeta ${pendingAction.card.maskedCode}`
            : pendingAction?.action === "unblock"
              ? `Desbloquear tarjeta ${pendingAction.card.maskedCode}`
              : pendingAction?.action === "replace"
                ? `Marcar tarjeta ${pendingAction.card.maskedCode} como reemplazada`
                : `Desvincular tarjeta ${pendingAction?.card.maskedCode ?? ""}`
        }
        description="Esta acción quedará registrada en el historial de la tarjeta y en el registro administrativo."
        destructive={
          pendingAction?.action === "block" ||
          pendingAction?.action === "unlink"
        }
        onConfirm={handleConfirmCardReason}
        onCancel={() => setPendingAction(null)}
      />
    </div>
  );
}

