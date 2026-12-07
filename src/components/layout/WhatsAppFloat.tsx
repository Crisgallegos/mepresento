import { MessageCircle } from "lucide-react";
import { getContactWhatsAppUrl } from "@/lib/config/site";

// Botón flotante de contacto. Si el número no está configurado en
// src/lib/config/site.ts, no se renderiza.
export function WhatsAppFloat() {
  const href = getContactWhatsAppUrl();
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp (se abre en una nueva pestaña)"
      className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-[max(1.25rem,env(safe-area-inset-right))] z-40 flex h-14 w-14 touch-manipulation items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition-colors hover:bg-emerald-700 motion-reduce:transition-none"
    >
      <MessageCircle size={26} aria-hidden="true" />
    </a>
  );
}

