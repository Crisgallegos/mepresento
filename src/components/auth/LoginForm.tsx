"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/Button";
import { signInAction } from "@/lib/actions/auth";
import {
  type LoginFieldKey,
  validateLogin,
} from "@/lib/validation/auth";
import { cn } from "@/lib/utils/cn";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Partial<Record<LoginFieldKey, string>>>(
    {}
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const result = validateLogin({ email, password });
    if (!result.success) {
      setErrors(result.errors);
      setFormError(
        "Revisa los datos ingresados. Si el correo o la contraseña no coinciden, no podrás iniciar sesión."
      );
      if (result.errors.email) {
        emailRef.current?.focus();
      } else if (result.errors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setFormError(null);

    startTransition(async () => {
      const response = await signInAction({
        email: result.data.email,
        password: result.data.password,
        next: nextPath,
      });

      if (response?.status === "error") {
        setFormError(response.message);
      }
    });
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
          htmlFor="login-email"
          className="block text-sm font-medium text-slate-700"
        >
          Correo electrónico
        </label>
        <input
          ref={emailRef}
          id="login-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="nombre@correo.cl…"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          }}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "login-email-err" : undefined}
          className={cn(
            "h-11 w-full rounded-xl border bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600",
            errors.email ? "border-red-500" : "border-slate-200"
          )}
        />
        {errors.email && (
          <p id="login-email-err" className="text-sm text-red-600">
            {errors.email}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <PasswordInput
          inputRef={passwordRef}
          id="login-password"
          name="password"
          label="Contraseña"
          autoComplete="current-password"
          placeholder="Tu contraseña…"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
          error={errors.password}
        />

        <div className="flex justify-end">
          <Link
            href="/recuperar"
            className="inline-flex min-h-11 touch-manipulation items-center text-sm font-medium text-brand-700 transition-colors hover:text-brand-900 motion-reduce:transition-none"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </div>
      </div>

      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={isPending}
        className="w-full touch-manipulation"
      >
        {isPending ? "Iniciando sesión…" : "Iniciar sesión"}
      </Button>
    </form>
  );
}

