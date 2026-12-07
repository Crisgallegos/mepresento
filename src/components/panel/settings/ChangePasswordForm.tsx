"use client";

import { KeyRound } from "lucide-react";
import { useState, useTransition } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { changePasswordAction } from "@/lib/actions/account";
import { PASSWORD_MIN_LENGTH } from "@/lib/validation/auth";
import {
  type FieldErrors,
  validateChangePasswordForm,
} from "@/lib/validation/panel";

export function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<
    FieldErrors<"currentPassword" | "newPassword" | "confirmPassword">
  >({});
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateChangePasswordForm({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    setErrors(nextErrors);

    const firstKey = Object.keys(nextErrors)[0];
    if (firstKey) {
      setFeedback(null);
      document.getElementById(`settings-${firstKey}`)?.focus();
      return;
    }

    setFeedback(null);
    startTransition(async () => {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      setFeedback({ tone: res.status, text: res.message });
      if (res.status === "ok") {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    });
  }

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-lg font-bold text-brand-950">Cambiar contraseña</h2>
      <p className="mt-1 text-sm text-slate-600">
        Elige una contraseña de al menos {PASSWORD_MIN_LENGTH} caracteres que no
        uses en otros sitios.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="max-w-md space-y-4">
          <PasswordInput
            id="settings-currentPassword"
            name="currentPassword"
            label="Contraseña actual"
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(event) => {
              setCurrentPassword(event.target.value);
              setErrors((prev) => ({ ...prev, currentPassword: undefined }));
              setFeedback(null);
            }}
            error={errors.currentPassword}
          />

          <PasswordInput
            id="settings-newPassword"
            name="newPassword"
            label="Nueva contraseña"
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={(event) => {
              setNewPassword(event.target.value);
              setErrors((prev) => ({ ...prev, newPassword: undefined }));
              setFeedback(null);
            }}
            error={errors.newPassword}
            hint={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres.`}
          />

          <PasswordInput
            id="settings-confirmPassword"
            name="confirmPassword"
            label="Repite la nueva contraseña"
            autoComplete="new-password"
            required
            value={confirmPassword}
            onChange={(event) => {
              setConfirmPassword(event.target.value);
              setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
              setFeedback(null);
            }}
            error={errors.confirmPassword}
          />
        </div>

        <Button type="submit" variant="primary" size="md" disabled={isPending}>
          <KeyRound size={16} aria-hidden="true" />
          <span>{isPending ? "Actualizando…" : "Actualizar contraseña"}</span>
        </Button>
      </form>

      <div aria-live="polite" className="mt-4">
        {feedback && (
          <div
            role={feedback.tone === "error" ? "alert" : "status"}
            className={
              feedback.tone === "error"
                ? "rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                : "rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
            }
          >
            {feedback.text}
          </div>
        )}
      </div>
    </Card>
  );
}

