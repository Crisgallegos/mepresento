"use client";

import { Check, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

type Props = {
  professionalName: string;
  compact?: boolean;
  className?: string;
};

export function ShareButton({
  professionalName,
  compact = false,
  className,
}: Props) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleShare() {
    const url = window.location.href;
    const shareData = {
      title: `${professionalName} | mepresento`,
      text: `Mira el perfil profesional de ${professionalName} en mepresento.`,
      url,
    };

    if (typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2600);
    } catch {
      // Si el navegador restringe portapapeles sin HTTPS, no simulamos éxito falso.
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="lg"
        onClick={handleShare}
        aria-label={
          compact
            ? copied
              ? "Enlace copiado"
              : `Compartir perfil de ${professionalName}`
            : undefined
        }
        className={cn(
          "touch-manipulation motion-reduce:transition-none",
          compact ? "h-12 shrink-0 px-4" : "h-12 w-full",
          copied && "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-50",
          className
        )}
      >
        {copied ? (
          <Check size={18} aria-hidden="true" className="shrink-0" />
        ) : (
          <Share2 size={18} aria-hidden="true" className="shrink-0" />
        )}
        {compact ? (
          <span className="text-sm font-semibold">
            {copied ? "Copiado" : "Compartir"}
          </span>
        ) : (
          <span>{copied ? "Enlace copiado" : "Compartir perfil"}</span>
        )}
      </Button>

      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Enlace del perfil copiado al portapapeles." : ""}
      </span>
    </>
  );
}

