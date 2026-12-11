"use client";

import { Check, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import {
  buildProfessionalVCard,
  type VCardProfessional,
} from "@/lib/utils/vcard";
import { cn } from "@/lib/utils/cn";

export function SaveContactButton({
  professional,
  compact = false,
  className,
}: {
  professional: VCardProfessional;
  compact?: boolean;
  className?: string;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2500);
    return () => window.clearTimeout(timer);
  }, [saved]);

  function handleSaveContact() {
    const profileUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/p/${professional.slug}`
        : "";
    const vcard = buildProfessionalVCard(professional, profileUrl);
    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `${professional.slug || "contacto"}.vcf`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSaved(true);
  }

  return (
    <button
      type="button"
      onClick={handleSaveContact}
      aria-label={`Guardar contacto de ${professional.fullName} en el celular`}
      className={cn(
        "inline-flex cursor-pointer touch-manipulation items-center justify-center gap-2 rounded-xl border border-brand-200 bg-brand-50/80 font-semibold text-brand-800 shadow-xs transition-[color,background-color,border-color,transform] duration-150 hover:border-brand-300 hover:bg-brand-100/80 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
        compact ? "h-12 px-3.5 text-sm" : "h-12 w-full px-5 text-base",
        className
      )}
    >
      {saved ? (
        <Check
          size={compact ? 18 : 19}
          aria-hidden="true"
          className="shrink-0 text-emerald-600"
        />
      ) : (
        <UserPlus
          size={compact ? 18 : 19}
          aria-hidden="true"
          className="shrink-0"
        />
      )}
      <span className="truncate">
        {saved ? "Guardado" : "Guardar contacto"}
      </span>
    </button>
  );
}
