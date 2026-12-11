import { MessageCircle } from "lucide-react";
import { SaveContactButton } from "@/components/profile/SaveContactButton";
import { ShareButton } from "@/components/profile/ShareButton";
import { cn } from "@/lib/utils/cn";
import type { VCardProfessional } from "@/lib/utils/vcard";
import type { Professional } from "@/types";

export function buildProfessionalWhatsAppUrl(
  professional: Pick<Professional, "whatsappPhone" | "fullName">
): string {
  const digits = professional.whatsappPhone.replace(/\D/g, "");
  const message = `Hola ${professional.fullName}, vi tu perfil en mepresento y me gustaría consultar por tus servicios.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function ContactActions({
  professional,
  className,
}: {
  professional: VCardProfessional;
  className?: string;
}) {
  const whatsappUrl = buildProfessionalWhatsAppUrl(professional);

  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row lg:flex-col", className)}>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-12 w-full touch-manipulation items-center justify-center gap-2.5 rounded-xl bg-emerald-600 px-5 text-base font-semibold text-white shadow-xs transition-[background-color,transform] duration-150 hover:bg-emerald-700 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        <MessageCircle size={20} aria-hidden="true" className="shrink-0" />
        <span>Contactar por WhatsApp</span>
      </a>

      <div className="sm:w-auto sm:shrink-0 lg:hidden">
        <SaveContactButton
          professional={professional}
          className="sm:px-5"
        />
      </div>

      <div className="sm:w-auto sm:shrink-0 lg:w-full">
        <ShareButton
          professionalName={professional.fullName}
          className="sm:px-5 lg:w-full"
        />
      </div>
    </div>
  );
}

