// Configuración pública del sitio.
// Los datos de contacto están PENDIENTES DE DEFINIR: mientras sean `null`,
// el footer los muestra como pendientes y el botón flotante de WhatsApp no se renderiza.

type SiteContact = {
  /** Correo de contacto público. Ej: "hola@mepresento.cl" */
  email: string | null;
  /** Número de WhatsApp en formato internacional, solo dígitos. Ej: "56912345678" */
  whatsappNumber: string | null;
  /** Mensaje inicial sugerido al abrir WhatsApp. */
  whatsappMessage: string;
};

type SiteConfig = {
  name: string;
  domain: string;
  contact: SiteContact;
};

export const SITE_CONFIG: SiteConfig = {
  name: "mepresento",
  domain: "mepresento.cl",
  contact: {
    email: null,
    whatsappNumber: null,
    whatsappMessage: "Hola, quiero saber más sobre mepresento.",
  },
};

/** Devuelve el enlace de WhatsApp de contacto, o `null` si el número no está configurado. */
export function getContactWhatsAppUrl(): string | null {
  const number = SITE_CONFIG.contact.whatsappNumber?.replace(/\D/g, "");
  if (!number) return null;
  const text = encodeURIComponent(SITE_CONFIG.contact.whatsappMessage);
  return `https://wa.me/${number}?text=${text}`;
}

