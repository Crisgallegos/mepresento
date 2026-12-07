"use client";

import { Mail } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { recoverPasswordAction } from "@/lib/actions/auth";
import {
  type RecoverFieldKey,
  validateRecover,
} from "@/lib/validation/auth";
import { cn } from "@/lib/utils/cn";

export function RecoverForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<
    Partial<Record<RecoverFieldKey, string>>
  >({});
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const emailRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = validateRecover({ email });
    if (!result.success) {
      setErrors(result.errors);
      emailRef.current?.focus();
      return;
    }

    setErrors({});
    setFormError(null);
    startTransition(async () => {
      const response = await recoverPasswordAction({ email: result.data.email });
      if (response.status === "error") {
        setFormError(response.message);
        return;
      }
      setSubmitted(true);
    });
  }

  if (submitted) {
    return (
      <div className="space-y-5 text-center" role="status" aria-live="polite">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <Mail size={26} aria-hidden="true" />
        </span>

        <div className="space-y-2">
          <h2 className="text-balance text-xl font-bold text-brand-950">
            Solicitud recibida
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Si el correo está registrado, te enviaremos instrucciones para
            restablecer tu contraseña.
          </p>
        </div>


        <div className="flex flex-col gap-2.5 pt-1">
          <ButtonLink href="/login" variant="primary" size="md" className="w-full">
            Volver a iniciar sesión
          </ButtonLink>
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={() => setSubmitted(false)}
            className="w-full touch-manipulation"
          >
            Intentar con otro correo
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {formError}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="recover-email"
          className="block text-sm font-medium text-slate-700"
        >
          Correo electrónico
        </label>
        <input
          ref={emailRef}
          id="recover-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="nombre@correo.cl…"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) setErrors({});
          }}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "recover-email-err" : undefined}
          className={cn(
            "h-11 w-full rounded-xl border bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600",
            errors.email ? "border-red-500" : "border-slate-200"
          )}
        />
        {errors.email && (
          <p id="recover-email-err" className="text-sm text-red-600">
            {errors.email}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={isPending}
        className="w-full touch-manipulation"
      >
        {isPending ? "Enviando…" : "Enviar instrucciones"}
      </Button>
    </form>
  );
}

