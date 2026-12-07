"use client";

import {
  CheckCircle2,
  CreditCard,
  RefreshCw,
  ShieldOff,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CardStatusBadge } from "@/components/panel/cards/CardStatusBadge";
import { ConfirmDialog } from "@/components/panel/ConfirmDialog";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DemoNotice } from "@/components/ui/DemoNotice";
import type { NfcCard } from "@/types";

export function CardList({ initialCards }: { initialCards: NfcCard[] }) {
  const [cards, setCards] = useState<NfcCard[]>(initialCards);
  const [pendingBlock, setPendingBlock] = useState<NfcCard | null>(null);
  const [demoMessage, setDemoMessage] = useState<string | null>(null);

  function handleActivate(card: NfcCard) {
    setCards((prev) =>
      prev.map((item) =>
        item.id === card.id
          ? { ...item, status: "active", linkedAt: "2026-12-02" }
          : item
      )
    );
    setDemoMessage(
      `La tarjeta ${card.shortCode} se marcó como activa en vista previa. En modo demostración no se guarda en el servidor.`
    );
  }

  function handleConfirmBlock() {
    if (!pendingBlock) return;
    const code = pendingBlock.shortCode;
    setCards((prev) =>
      prev.map((item) =>
        item.id === pendingBlock.id
          ? { ...item, status: "blocked", blockedAt: "2026-12-02" }
          : item
      )
    );
    setPendingBlock(null);
    setDemoMessage(
      `La tarjeta ${code} se marcó como bloqueada en vista previa. Al conectar el servidor, su enlace dejará de abrir tu perfil de inmediato.`
    );
  }

  function handleRequestReplacement(card: NfcCard) {
    setDemoMessage(
      `Solicitud de reemplazo para ${card.shortCode} en modo demostración. Aún no se envían solicitudes reales.`
    );
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-brand-950">
            Tus tarjetas NFC vinculadas
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Puedes tener una o más tarjetas asociadas al mismo perfil. Cada una
            usa su propio código corto independiente de tu enlace público.
          </p>
        </div>
        {cards.length > 0 && <Badge tone="neutral">Datos de ejemplo</Badge>}
      </div>

      <div aria-live="polite">
        {demoMessage && (
          <DemoNotice
            className="mt-4"
            title="Modo demostración: acción solo visual"
            description={demoMessage}
          />
        )}
      </div>

      {cards.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-surface p-6 text-center">
          <CreditCard
            size={24}
            aria-hidden="true"
            className="mx-auto text-brand-600"
          />
          <h3 className="mt-3 text-base font-bold text-brand-950">
            Aún no tienes tarjetas NFC vinculadas
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Tu perfil público y tu código QR funcionan siempre, sin necesidad de
            comprar una tarjeta física. Si más adelante quieres una, podrás
            conocerlas aquí.
          </p>
          <div className="mt-4">
            <Link
              href="/tarjetas"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 motion-reduce:transition-none"
            >
              Conocer las tarjetas NFC
            </Link>
          </div>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-slate-100">
          {cards.map((card) => (
            <li
              key={card.id}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    translate="no"
                    className="rounded-lg bg-slate-100 px-2.5 py-0.5 font-mono text-sm font-bold text-brand-950"
                  >
                    {card.shortCode}
                  </span>
                  <CardStatusBadge status={card.status} />
                </div>
                <p className="text-sm font-semibold text-brand-950">
                  {card.label}
                </p>
                <p className="text-sm tabular-nums text-slate-600">
                  {card.linkedAt
                    ? `Vinculada el ${card.linkedAt}`
                    : "Aún no activada"}
                  {card.blockedAt ? ` · Bloqueada el ${card.blockedAt}` : ""}
                  {card.replacedByCode
                    ? ` · Reemplazada por ${card.replacedByCode}`
                    : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                {card.status === "pending" && (
                  <button
                    type="button"
                    onClick={() => handleActivate(card)}
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-700 motion-reduce:transition-none"
                  >
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>Activar</span>
                  </button>
                )}

                {card.status === "active" && (
                  <button
                    type="button"
                    onClick={() => setPendingBlock(card)}
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 motion-reduce:transition-none"
                  >
                    <ShieldOff size={15} aria-hidden="true" />
                    <span>Bloquear</span>
                  </button>
                )}

                {card.status === "blocked" && (
                  <button
                    type="button"
                    onClick={() => handleRequestReplacement(card)}
                    className="inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-brand-950 transition-colors hover:bg-slate-50 motion-reduce:transition-none"
                  >
                    <RefreshCw size={15} aria-hidden="true" />
                    <span>Solicitar reemplazo</span>
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(pendingBlock)}
        title="¿Bloquear esta tarjeta NFC?"
        description={
          pendingBlock
            ? `Si bloqueas la tarjeta ${pendingBlock.shortCode} por pérdida o robo, dejará de abrir tu perfil cuando alguien la acerque a su teléfono. Tu perfil público y tus demás tarjetas seguirán funcionando normalmente.`
            : ""
        }
        confirmLabel="Sí, bloquear tarjeta"
        onConfirm={handleConfirmBlock}
        onCancel={() => setPendingBlock(null)}
      />
    </Card>
  );
}

