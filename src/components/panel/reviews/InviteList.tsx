"use client";

import {
  Ban,
  CheckCircle2,
  Clock,
  Link2,
  XCircle,
} from "lucide-react";
import { useState, useTransition } from "react";
import { ConfirmDialog } from "@/components/panel/ConfirmDialog";
import { Card } from "@/components/ui/Card";
import { revokeReviewInviteAction } from "@/lib/actions/reviews";
import type { PanelReviewInvite, ReviewInviteStatus } from "@/types";

const STATUS_META: Record<
  ReviewInviteStatus,
  {
    label: string;
    className: string;
    icon: typeof Clock;
  }
> = {
  active: {
    label: "Activa",
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
    icon: CheckCircle2,
  },
  used: {
    label: "Usada",
    className: "bg-brand-50 text-brand-800 border-brand-200",
    icon: CheckCircle2,
  },
  expired: {
    label: "Vencida",
    className: "bg-slate-100 text-slate-700 border-slate-200",
    icon: Clock,
  },
  revoked: {
    label: "Revocada",
    className: "bg-red-50 text-red-800 border-red-200",
    icon: XCircle,
  },
};

export function InviteList({
  initialInvites,
}: {
  initialInvites: PanelReviewInvite[];
}) {
  const [invites, setInvites] = useState<PanelReviewInvite[]>(initialInvites);
  const [pendingRevoke, setPendingRevoke] =
    useState<PanelReviewInvite | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [, startTransition] = useTransition();

  function handleConfirmRevoke() {
    if (!pendingRevoke) return;
    const id = pendingRevoke.id;
    setFeedback(null);
    startTransition(async () => {
      const res = await revokeReviewInviteAction(id);
      if (res.status === "error") {
        setFeedback({ tone: "error", text: res.message });
        setPendingRevoke(null);
        return;
      }
      setInvites((prev) =>
        prev.map((inv) => (inv.id === id ? { ...inv, status: "revoked" } : inv))
      );
      setPendingRevoke(null);
      setFeedback({ tone: "ok", text: res.message });
      setStatusMessage(res.message);
    });
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-brand-950">
            Invitaciones enviadas
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Revisa qué enlaces siguen activos, cuáles ya fueron respondidos o
            vencieron.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          role={feedback.tone === "error" ? "alert" : "status"}
          className={
            feedback.tone === "error"
              ? "mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              : "mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
          }
        >
          {feedback.text}
        </div>
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {invites.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-slate-200 bg-surface p-6 text-center">
          <Link2
            size={22}
            aria-hidden="true"
            className="mx-auto text-slate-400"
          />
          <p className="mt-2 text-sm font-semibold text-brand-950">
            Todavía no has enviado invitaciones
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Usa el botón superior cuando termines un trabajo para invitar a tu
            cliente a opinar.
          </p>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-slate-100">
          {invites.map((invite) => {
            const meta = STATUS_META[invite.status];
            const Icon = meta.icon;

            return (
              <li
                key={invite.id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}
                    >
                      <Icon size={13} aria-hidden="true" />
                      <span>{meta.label}</span>
                    </span>
                    <span className="text-sm font-semibold text-brand-950">
                      {invite.referenceLabel || "Invitación sin referencia"}
                    </span>
                  </div>
                  <p className="text-sm tabular-nums text-slate-600">
                    Creada: {invite.createdAt} · Vence: {invite.expiresAt}
                  </p>
                  <p
                    translate="no"
                    className="truncate text-xs text-slate-500"
                  >
                    Ejemplo: {invite.demoUrl}
                  </p>
                </div>

                {invite.status === "active" && (
                  <button
                    type="button"
                    onClick={() => setPendingRevoke(invite)}
                    className="inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center gap-1.5 self-start rounded-xl border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 sm:self-center motion-reduce:transition-none"
                  >
                    <Ban size={15} aria-hidden="true" />
                    <span>Revocar</span>
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(pendingRevoke)}
        title="¿Revocar esta invitación?"
        description="El enlace dejará de aceptar opiniones. Esta acción es una demostración visual y no modifica datos reales."
        confirmLabel="Sí, revocar"
        onConfirm={handleConfirmRevoke}
        onCancel={() => setPendingRevoke(null)}
      />
    </Card>
  );
}

