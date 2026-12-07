"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/utils/cn";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  hint?: string;
  error?: string;
  inputRef?: React.Ref<HTMLInputElement>;
};

export function PasswordInput({
  label,
  hint,
  error,
  id,
  className,
  inputRef,
  ...props
}: Props) {
  const [visible, setVisible] = useState(false);
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-msg`;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <input
          ref={inputRef}
          id={inputId}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            "h-11 w-full rounded-xl border bg-white pl-4 pr-12 text-base text-slate-900",
            "placeholder:text-slate-400 focus:border-brand-600",
            error ? "border-red-500" : "border-slate-200",
            className
          )}
          {...props}
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          className="absolute right-0 top-0 inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-r-xl text-slate-500 transition-colors hover:text-brand-950 motion-reduce:transition-none"
        >
          {visible ? (
            <EyeOff size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
        </button>
      </div>

      {(error || hint) && (
        <p
          id={messageId}
          className={cn("text-sm", error ? "text-red-600" : "text-slate-500")}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

