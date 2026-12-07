export interface LandingServiceOption {
  id: "digital" | "nfc_pack";
  badge: string;
  name: string;
  subtitle: string;
  highlighted?: boolean;
  /** Precios referenciales en CLP (hipótesis comerciales por validar) */
  referenceMonthlyPriceClp: number;
  referenceAnnualPriceClp: number;
  /** Monto referencial adicional o incluido para la tarjeta física lista */
  cardDeliveryNote: string;
  trialNote?: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
}

export const MOCK_LANDING_SERVICE_OPTIONS: LandingServiceOption[] = [
  {
    id: "digital",
    badge: "Sin tarjeta física",
    name: "Suscripción Digital",
    subtitle:
      "Administra tu perfil y tu código QR descargable. Puedes imprimir tu QR o mandar a hacer tu tarjeta donde prefieras.",
    highlighted: false,
    referenceMonthlyPriceClp: 3990,
    referenceAnnualPriceClp: 39990,
    cardDeliveryNote:
      "Sin tarjeta física incluida: descarga tu QR listo para imprimir o compartir.",
    trialNote: "Incluye período de prueba gratuita al comenzar",
    features: [
      "Perfil público con tu enlace propio (mepresento.cl/p/tu-nombre)",
      "Código QR descargable en PNG y SVG listo para imprimir",
      "Libertad para mandar a hacer tu propia tarjeta o usar solo el enlace",
      "Catálogo de servicios, galería de trabajos y botón directo a WhatsApp",
      "Opiniones verificadas por invitación de tus clientes",
    ],
    ctaLabel: "Comenzar gratis",
    ctaHref: "/registro",
  },
  {
    id: "nfc_pack",
    badge: "Todo listo para entregar",
    name: "Suscripción + Tarjeta NFC lista",
    subtitle:
      "Nosotros preparamos y te entregamos tu tarjeta física NFC con QR de respaldo configurada junto a tu suscripción.",
    highlighted: true,
    referenceMonthlyPriceClp: 5990,
    referenceAnnualPriceClp: 59990,
    cardDeliveryNote:
      "Incluye tarjeta NFC física lista y vinculada a tu perfil (valor referencial sujeto a confirmación).",
    trialNote: "Ideal si quieres compartir tu perfil en persona desde el día 1",
    features: [
      "Todo lo incluido en la Suscripción Digital",
      "Tarjeta NFC física lista para usar, con código QR de respaldo impreso",
      "Tus clientes acercan su celular y ven tu perfil al instante, sin apps",
      "Si cambias tu número, fotos o enlace, tu tarjeta sigue funcionando igual",
      "Bloqueo inmediato desde tu panel en caso de pérdida o robo",
    ],
    ctaLabel: "Quiero mi perfil + tarjeta",
    ctaHref: "/registro",
  },
];

