"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { REVIEW_REPLY_MAX_LENGTH } from "@/lib/config/demo";
import { cn } from "@/lib/utils/cn";
import { validateReviewReply } from "@/lib/validation/panel";

type Props = {
  initialReply?: string;
  onSave: (reply: string) => void;
  onCancel: () => void;
};

export function ReplyForm({ initialReply = "", onSave, onCancel }: Props) {
  const textareaId = useId();
  const [reply, setReply] = useState(initialReply);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateReviewReply(reply);
    if (validationError) {
      setError(validationError);
      document.getElementById(textareaId)?.focus();
      return;
    }
    setError(null);
    onSave(reply.trim());
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-3">
      <div>
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor={textareaId}
            className="text-sm font-semibold text-brand-950"
          >
            {initialReply ? "Editar tu respuesta" : "Escribe tu respuesta"}
          </label>
          <span
            className={cn(
              "text-sm tabular-nums",
              reply.length > REVIEW_REPLY_MAX_LENGTH
                ? "font-semibold text-red-700"
                : "text-slate-500"
            )}
          >
            {reply.length} / {REVIEW_REPLY_MAX_LENGTH}
          </span>
        </div>
        <textarea
          id={textareaId}
          rows={3}
          maxLength={REVIEW_REPLY_MAX_LENGTH + 40}
          value={reply}
          onChange={(event) => {
            setReply(event.target.value);
            if (error) setError(null);
          }}
          aria-invalid={Boolean(error)}
          placeholder="Agradece el comentario o aclara un detalle con respeto…"
          className={cn(
            "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm leading-relaxed text-brand-950 placeholder:text-slate-400",
            error ? "border-red-400" : "border-slate-300"
          )}
        />
        {error && (
          <p role="alert" className="mt-1.5 text-sm font-medium text-red-700">
            {error}
          </p>
        )}
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary" size="sm">
          {initialReply ? "Guardar respuesta" : "Publicar respuesta"}
        </Button>
      </div>
    </form>
  );
}

