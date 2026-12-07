"use client";

import { Mail } from "lucide-react";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { resendConfirmationAction } from "@/lib/actions/auth";

export function ResendConfirmationButton({ email }: { email: string }) {
  const [feedback, setFeedback] = useState<{
    tone: "ok" | "error";
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleResend() {
    setFeedback(null);
    startTransition(async () => {
      const res = await resendConfirmationAction({ email });
      setFeedback({
        tone: res.status === "ok" ? "ok" : "error",
        text:
          res.message ??
          "Si tu cuenta está pendiente de confirmar, te enviamos un nuevo enlace.",
      });
    });
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="primary"
        size="md"
        disabled={isPending}
        onClick={handleResend}
        className="w-full touch-manipulation"
      >
        <Mail size={16} aria-hidden="true" />
        <span>
          {isPending ? "Reenviando enlace…" : "Reenviar correo de confirmación"}
        </span>
      </Button>

      {feedback && (
        <p
          role={feedback.tone === "error" ? "alert" : "status"}
          className={
            feedback.tone === "error"
              ? "rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
              : "rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-900"
          }
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
