"use client";

import Link from "next/link";
import { Check, Circle, MailCheck } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button, ButtonLink } from "@/components/ui/Button";
import { signUpAction } from "@/lib/actions/auth";
import {
  PASSWORD_MIN_LENGTH,
  type RegisterFieldKey,
  validateRegister,
} from "@/lib/validation/auth";
import { cn } from "@/lib/utils/cn";

export function RegisterForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<RegisterFieldKey, string>>
  >({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<{
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const termsRef = useRef<HTMLInputElement>(null);

  const meetsMinLength = password.length >= PASSWORD_MIN_LENGTH;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const result = validateRegister({
      fullName,
      email,
      password,
      acceptTerms,
    });

    if (!result.success) {
      setErrors(result.errors);
      if (result.errors.fullName) {
        nameRef.current?.focus();
      } else if (result.errors.email) {
        emailRef.current?.focus();
      } else if (result.errors.password) {
        passwordRef.current?.focus();
      } else if (result.errors.acceptTerms) {
        termsRef.current?.focus();
      }
      return;
    }

    setErrors({});
    startTransition(async () => {
      const response = await signUpAction(result.data);
      if (response.status === "error") {
        setServerError(response.message);
        return;
      }
      setSubmittedState({
        message: response.message ?? "Revisa tu correo para continuar.",
      });
    });
  }

  if (submittedState) {
    return (
      <div className="space-y-5 text-center" role="status" aria-live="polite">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <MailCheck size={28} aria-hidden="true" />
        </span>

        <div className="space-y-2">
          <h2 className="text-balance text-xl font-bold text-brand-950">
            Revisa tu correo para confirmar tu cuenta
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            {submittedState.message}
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <ButtonLink href="/login" variant="primary" size="md" className="w-full">
            Ir a iniciar sesión
          </ButtonLink>
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={() => setSubmittedState(null)}
            className="w-full touch-manipulation"
          >
            Probar con otro correo
          </Button>
        </div>
      </div>
    );
  }

  const errorEntries = Object.values(errors).filter(Boolean);

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {(errorEntries.length > 0 || serverError) && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {serverError ?? "Revisa los campos marcados antes de continuar."}
        </div>
      )}

      <div className="space-y-1.5">
        <label
          htmlFor="register-name"
          className="block text-sm font-medium text-slate-700"
        >
          Nombre completo
        </label>
        <input
          ref={nameRef}
          id="register-name"
          name="fullName"
          type="text"
          autoComplete="name"
          placeholder="Ej. Juan Pérez…"
          value={fullName}
          onChange={(event) => {
            setFullName(event.target.value);
            if (errors.fullName) {
              setErrors((prev) => ({ ...prev, fullName: undefined }));
            }
          }}
          aria-invalid={Boolean(errors.fullName)}
          aria-describedby={errors.fullName ? "register-name-err" : undefined}
          className={cn(
            "h-11 w-full rounded-xl border bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600",
            errors.fullName ? "border-red-500" : "border-slate-200"
          )}
        />
        {errors.fullName && (
          <p id="register-name-err" className="text-sm text-red-600">
            {errors.fullName}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="register-email"
          className="block text-sm font-medium text-slate-700"
        >
          Correo electrónico
        </label>
        <input
          ref={emailRef}
          id="register-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          spellCheck={false}
          placeholder="nombre@correo.cl…"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) {
              setErrors((prev) => ({ ...prev, email: undefined }));
            }
          }}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "register-email-err" : undefined}
          className={cn(
            "h-11 w-full rounded-xl border bg-white px-4 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-600",
            errors.email ? "border-red-500" : "border-slate-200"
          )}
        />
        {errors.email && (
          <p id="register-email-err" className="text-sm text-red-600">
            {errors.email}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <PasswordInput
          inputRef={passwordRef}
          id="register-password"
          name="password"
          label="Contraseña"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres…"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
          error={errors.password}
        />

        <p
          className={cn(
            "flex items-center gap-2 text-sm",
            meetsMinLength ? "text-emerald-700" : "text-slate-500"
          )}
        >
          {meetsMinLength ? (
            <Check size={15} aria-hidden="true" className="shrink-0" />
          ) : (
            <Circle size={13} aria-hidden="true" className="shrink-0" />
          )}
          <span>Mínimo {PASSWORD_MIN_LENGTH} caracteres</span>
        </p>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="register-terms"
          className="flex min-h-11 cursor-pointer touch-manipulation items-start gap-3 rounded-xl py-1 text-sm leading-relaxed text-slate-700"
        >
          <input
            ref={termsRef}
            id="register-terms"
            name="acceptTerms"
            type="checkbox"
            checked={acceptTerms}
            onChange={(event) => {
              setAcceptTerms(event.target.checked);
              if (errors.acceptTerms) {
                setErrors((prev) => ({ ...prev, acceptTerms: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.acceptTerms)}
            aria-describedby={
              errors.acceptTerms ? "register-terms-err" : undefined
            }
            className="mt-1 h-5 w-5 shrink-0 rounded border-slate-300 accent-brand-600"
          />
          <span>
            Acepto los{" "}
            <Link
              href="/terminos"
              className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900"
            >
              Términos de uso
            </Link>{" "}
            y la{" "}
            <Link
              href="/privacidad"
              className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900"
            >
              Política de privacidad
            </Link>
            .
          </span>
        </label>
        {errors.acceptTerms && (
          <p id="register-terms-err" className="text-sm text-red-600">
            {errors.acceptTerms}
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
        {isPending ? "Creando cuenta…" : "Crear cuenta gratis"}
      </Button>
    </form>
  );
}

