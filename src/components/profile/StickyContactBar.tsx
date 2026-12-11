import { MessageCircle } from "lucide-react";
import { buildProfessionalWhatsAppUrl } from "@/components/profile/ContactActions";
import { SaveContactButton } from "@/components/profile/SaveContactButton";
import type { VCardProfessional } from "@/lib/utils/vcard";

export function StickyContactBar({
  professional,
}: {
  professional: VCardProfessional;
}) {
  const whatsappUrl = buildProfessionalWhatsAppUrl(professional);

  return (
    <div
      role="region"
      aria-label="Acciones rápidas de contacto"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 min-w-0 touch-manipulation items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 text-sm font-semibold text-white shadow-xs transition-[background-color,transform] duration-150 hover:bg-emerald-700 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 sm:text-base"
        >
          <MessageCircle size={19} aria-hidden="true" className="shrink-0" />
          <span className="truncate">WhatsApp</span>
        </a>

        <SaveContactButton
          professional={professional}
          compact
          className="w-full"
        />
      </div>
    </div>
  );
}

