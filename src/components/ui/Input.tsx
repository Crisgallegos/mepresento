import { useId } from "react";
import { cn } from "@/lib/utils/cn";

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function Input({ label, hint, error, className, id, ...props }: Props) {
  const autoId = useId();
  const inputId = id ?? autoId;

  return (
    <div className="space-y-1.5">
      <label htmlFor={inputId} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={!!error}
        aria-describedby={error || hint ? `${inputId}-msg` : undefined}
        className={cn(
          "h-11 w-full rounded-xl border bg-white px-4 text-base text-slate-900",
          "placeholder:text-slate-400 focus:border-brand-600",
          error ? "border-red-500" : "border-slate-200",
          className
        )}
        {...props}
      />
      {(error || hint) && (
        <p
          id={`${inputId}-msg`}
          className={cn("text-sm", error ? "text-red-600" : "text-slate-500")}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
