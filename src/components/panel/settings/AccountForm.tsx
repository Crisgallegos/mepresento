"use client";

import { Save } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { updateAccountAction } from "@/lib/actions/account";
import {
  type FieldErrors,
  validateAccountForm,
} from "@/lib/validation/panel";

type Props = {
  initialFullName: string;
  initialEmail: string;
};

export function AccountForm({ initialFullName, initialEmail }: Props) {
  const [fullName, setFullName] = useState(initialFullName);
  const [email, setEmail] = useState(initialEmail);
  const [errors, setErrors] = useState<FieldErrors<"fullName" | "email">>({});
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateAccountForm({ fullName, email });
    setErrors(nextErrors);

    if (nextErrors.fullName) {
      setFeedback(null);
      document.getElementById("settings-fullName")?.focus();
      return;
    }
    if (nextErrors.email) {
      setFeedback(null);
      document.getElementById("settings-email")?.focus();
      return;
    }

    setFeedback(null);
    startTransition(async () => {
      const res = await updateAccountAction({ fullName, email });
      setFeedback({ tone: res.status, text: res.message });
    });
  }

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-lg font-bold text-brand-950">Datos de tu cuenta</h2>
      <p className="mt-1 text-sm text-slate-600">
        Son los datos con los que inicias sesión y recibes avisos de tu cuenta.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="settings-fullName"
            name="fullName"
            label="Nombre"
            autoComplete="name"
            required
            value={fullName}
            onChange={(event) => {
              setFullName(event.target.value);
              setErrors((prev) => ({ ...prev, fullName: undefined }));
              setFeedback(null);
            }}
            error={errors.fullName}
          />

          <Input
            id="settings-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            label="Correo electrónico"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((prev) => ({ ...prev, email: undefined }));
              setFeedback(null);
            }}
            error={errors.email}
            hint="Si cambias tu correo, te enviaremos un enlace de confirmación antes de aplicar el cambio."
          />
        </div>

        <Button type="submit" variant="primary" size="md" disabled={isPending}>
          <Save size={16} aria-hidden="true" />
          <span>{isPending ? "Guardando…" : "Guardar datos de cuenta"}</span>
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

