"use client";

import { Check, Copy, MessageCircle, Send, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { createReviewInviteAction } from "@/lib/actions/reviews";
import { REVIEW_INVITE_EXPIRY_DAYS } from "@/lib/config/demo";

type Props = {
  professionalName: string;
  hasProfile: boolean;
};

export function InviteGenerator({ professionalName, hasProfile }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [referenceLabel, setReferenceLabel] = useState("");
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleGenerate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    startTransition(async () => {
      const res = await createReviewInviteAction(referenceLabel);
      if (res.status === "error" || !res.data) {
        setErrorMessage(res.message);
        return;
      }
      setGeneratedUrl(res.data.shareUrl);
      router.refresh();
    });
  }

  async function handleCopy() {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  }

  const whatsappText = generatedUrl
    ? encodeURIComponent(
        `Hola, soy ${professionalName}. Si quedaste conforme con mi trabajo, te agradecería mucho dejar una breve opinión en mi perfil de mepresento: ${generatedUrl}`
      )
    : "";
  const whatsappHref = `https://wa.me/?text=${whatsappText}`;

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-brand-950">
            Solicitar una opinión
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Genera un enlace único de un solo uso para enviarlo a tu cliente al
            terminar un trabajo. Cada invitación vence a los{" "}
            {REVIEW_INVITE_EXPIRY_DAYS} días.
          </p>
        </div>

        {!open && (
          <Button
            type="button"
            variant="primary"
            size="md"
            disabled={!hasProfile}
            onClick={() => {
              setOpen(true);
              setGeneratedUrl(null);
              setErrorMessage(null);
            }}
            className="shrink-0 self-start sm:self-center"
          >
            <Send size={16} aria-hidden="true" />
            <span>Pedir una opinión a un cliente</span>
          </Button>
        )}
      </div>

      {open && (
        <div className="mt-5 border-t border-slate-100 pt-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-brand-950">
              Crear invitación única
            </h3>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setGeneratedUrl(null);
                setErrorMessage(null);
              }}
              aria-label="Cerrar solicitud de opinión"
              className="inline-flex h-11 w-11 touch-manipulation items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleGenerate} className="space-y-4">
            <Input
              id="invite-reference"
              name="referenceLabel"
              label="Referencia del trabajo (opcional, solo visible para ti)"
              value={referenceLabel}
              onChange={(event) => setReferenceLabel(event.target.value)}
              placeholder="Ej. Cambio de tablero — Sra. Marcela"
              hint={`La invitación tendrá una vigencia de ${REVIEW_INVITE_EXPIRY_DAYS} días desde su creación.`}
            />

            <div className="flex flex-wrap gap-2.5">
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isPending}
              >
                {isPending ? "Generando enlace…" : "Generar enlace único"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => {
                  setOpen(false);
                  setGeneratedUrl(null);
                }}
              >
                Cancelar
              </Button>
            </div>
          </form>

          {generatedUrl && (
            <div className="mt-5 space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="success">Enlace activo</Badge>
                <span className="text-sm font-semibold text-brand-950">
                  Cópialo o compártelo ahora (por seguridad no volveremos a
                  mostrar el enlace completo)
                </span>
              </div>

              <p
                translate="no"
                className="break-all rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-brand-900"
              >
                {generatedUrl}
              </p>

              <div className="flex flex-wrap gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <>
                      <Check size={16} aria-hidden="true" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy size={16} aria-hidden="true" />
                      <span>Copiar enlace</span>
                    </>
                  )}
                </Button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 motion-reduce:transition-none"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>Compartir por WhatsApp</span>
                </a>
              </div>

              <p className="sr-only" role="status" aria-live="polite">
                {copied ? "Enlace copiado al portapapeles." : ""}
              </p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
