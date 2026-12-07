"use client";

import { useState, useTransition } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { updatePasswordAction } from "@/lib/actions/auth";
import {
  type NewPasswordFieldKey,
  PASSWORD_MIN_LENGTH,
  validateNewPassword,
} from "@/lib/validation/auth";

export function UpdatePasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Partial<Record<NewPasswordFieldKey, string>>>({});
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const result = validateNewPassword({ password, confirmPassword });
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    setErrors({});

    startTransition(async () => {
      const response = await updatePasswordAction({ password, confirmPassword });
      if (response?.status === "error") {
        setError(response.message);
        if (response.fieldErrors) setErrors(response.fieldErrors);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <PasswordInput
        id="update-password"
        name="password"
        label="Nueva contraseña"
        autoComplete="new-password"
        placeholder={`Mínimo ${PASSWORD_MIN_LENGTH} caracteres…`}
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
      />

      <PasswordInput
        id="update-password-confirm"
        name="confirmPassword"
        label="Repite tu nueva contraseña"
        autoComplete="new-password"
        placeholder="Vuelve a escribirla…"
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
        error={errors.confirmPassword}
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={isPending}
        className="w-full touch-manipulation"
      >
        {isPending ? "Guardando…" : "Guardar nueva contraseña"}
      </Button>
    </form>
  );
}
