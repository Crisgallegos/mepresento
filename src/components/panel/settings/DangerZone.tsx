"use client";

import { AlertTriangle, LogOut, Trash2, X } from "lucide-react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { requestAccountDeletionAction } from "@/lib/actions/account";
import { signOutAction } from "@/lib/actions/auth";
import { DELETE_ACCOUNT_CONFIRM_WORD } from "@/lib/config/demo";

export function DangerZone() {
  const [isSigningOut, startSignOut] = useTransition();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [confirmWord, setConfirmWord] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startDelete] = useTransition();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (deleteDialogOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
      triggerRef.current?.focus();
    }
  }, [deleteDialogOpen]);

  const canConfirmDelete =
    confirmWord.trim().toUpperCase() === DELETE_ACCOUNT_CONFIRM_WORD;

  function handleCloseDialog() {
    setDeleteDialogOpen(false);
    setConfirmWord("");
  }

  function handleConfirmDelete(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canConfirmDelete) return;
    setDeleteError(null);
    startDelete(async () => {
      const res = await requestAccountDeletionAction();
      if (res?.status === "error") {
        setDeleteError(res.message);
        handleCloseDialog();
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Cerrar sesión */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-brand-950">Sesión</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              Cierra tu sesión en este dispositivo cuando termines de editar tu
              perfil.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="md"
            disabled={isSigningOut}
            onClick={() => {
              startSignOut(async () => {
                await signOutAction();
              });
            }}
            className="shrink-0 self-start sm:self-center"
          >
            <LogOut size={16} aria-hidden="true" />
            <span>{isSigningOut ? "Cerrando sesión…" : "Cerrar sesión"}</span>
          </Button>
        </div>
      </Card>

      {/* Zona de peligro */}
      <Card className="border-red-200 bg-red-50/30 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-red-900">Zona de peligro</h2>
            <p className="text-sm leading-relaxed text-red-950/80">
              Si eliminas tu cuenta, tu perfil público dejará de estar
              disponible de inmediato y tus enlaces y tarjetas NFC dejarán de
              abrirlo. Las opiniones recibidas se tratarán conforme a la
              política de retención que se defina en la plataforma.
            </p>
          </div>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => {
              setDeleteError(null);
              setDeleteDialogOpen(true);
            }}
            className="inline-flex min-h-11 shrink-0 touch-manipulation items-center justify-center gap-2 self-start rounded-xl border border-red-300 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 sm:self-center motion-reduce:transition-none"
          >
            <Trash2 size={16} aria-hidden="true" />
            <span>Eliminar cuenta</span>
          </button>
        </div>

        <div aria-live="polite">
          {deleteError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {deleteError}
            </div>
          )}
        </div>
      </Card>

      {/* Diálogo accesible con palabra de confirmación */}
      <dialog
        ref={dialogRef}
        onClose={handleCloseDialog}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            handleCloseDialog();
          }
        }}
        aria-labelledby={titleId}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60"
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-700">
              <AlertTriangle size={20} aria-hidden="true" />
            </div>
            <button
              type="button"
              onClick={handleCloseDialog}
              aria-label="Cerrar confirmación de eliminación"
              className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <h2
            id={titleId}
            className="mt-4 text-lg font-bold tracking-tight text-brand-950"
          >
            Confirmar eliminación de cuenta
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Al eliminar tu cuenta, tu perfil público dejará de mostrarse en
            mepresento y tus tarjetas NFC dejarán de funcionar. Las opiniones
            recibidas se gestionarán según la política de privacidad y
            moderación vigente.
          </p>

          <form onSubmit={handleConfirmDelete} className="mt-5 space-y-4">
            <Input
              id="delete-account-confirm-input"
              label={`Escribe ${DELETE_ACCOUNT_CONFIRM_WORD} para confirmar`}
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              value={confirmWord}
              onChange={(event) => setConfirmWord(event.target.value)}
              placeholder={DELETE_ACCOUNT_CONFIRM_WORD}
            />

            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleCloseDialog}
              >
                Cancelar
              </Button>
              <button
                type="submit"
                disabled={!canConfirmDelete || isDeleting}
                className="inline-flex min-h-11 touch-manipulation items-center justify-center rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none"
              >
                {isDeleting ? "Eliminando…" : "Eliminar cuenta"}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}

