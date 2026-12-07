import { MessageCircle } from "lucide-react";
import { buildProfessionalWhatsAppUrl } from "@/components/profile/ContactActions";
import { ShareButton } from "@/components/profile/ShareButton";
import type { Professional } from "@/types";

export function StickyContactBar({
  professional,
}: {
  professional: Pick<Professional, "whatsappPhone" | "fullName">;
}) {
  const whatsappUrl = buildProfessionalWhatsAppUrl(professional);

  return (
    <div
      role="region"
      aria-label="Acciones rápidas de contacto"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex max-w-5xl items-center gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 min-w-0 flex-1 touch-manipulation items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 motion-reduce:transition-none sm:text-base"
        >
          <MessageCircle size={19} aria-hidden="true" className="shrink-0" />
          <span className="truncate">Contactar por WhatsApp</span>
        </a>

        <ShareButton professionalName={professional.fullName} compact />
      </div>
    </div>
  );
}

