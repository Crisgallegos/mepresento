"use client";

import { Check, Copy, ExternalLink, Link2 } from "lucide-react";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function PublicProfileLink({ slug }: { slug: string }) {
  const [copied, setCopied] = useState(false);
  const displayUrl = `mepresento.cl/p/${slug}`;

  async function handleCopy() {
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/p/${slug}`
        : `https://${displayUrl}`;

    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
            <Link2 size={16} aria-hidden="true" />
            <span>Tu enlace público</span>
          </p>
          <p
            translate="no"
            className="truncate text-base font-bold text-brand-950 sm:text-lg"
          >
            {displayUrl}
          </p>
          <p className="text-sm text-slate-600">
            Compártelo por WhatsApp, redes sociales o tu tarjeta NFC y código QR.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleCopy}
            className="flex-1 sm:flex-none"
          >
            {copied ? (
              <>
                <Check size={16} aria-hidden="true" />
                <span>Enlace copiado</span>
              </>
            ) : (
              <>
                <Copy size={16} aria-hidden="true" />
                <span>Copiar enlace</span>
              </>
            )}
          </Button>
          <ButtonLink
            href={`/p/${slug}`}
            variant="secondary"
            size="md"
            className="flex-1 sm:flex-none"
          >
            <span>Ver perfil</span>
            <ExternalLink size={15} aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "Enlace público copiado al portapapeles." : ""}
      </p>
    </Card>
  );
}

