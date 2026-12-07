import type { DemoPanelPreset } from "@/lib/config/demo";
import {
  MOCK_GALLERY_ITEMS,
  MOCK_PROFESSIONALS,
  MOCK_SERVICES,
} from "@/lib/mock/professionals";
import { MOCK_CATEGORIES, MOCK_COMMUNES } from "@/lib/mock/locations";
import type {
  PanelGalleryItem,
  PlanLimits,
  Professional,
  Service,
  WeeklyScheduleDay,
} from "@/types";

export const MOCK_PLAN_LIMITS: PlanLimits = {
  planName: "Plan Inicial",
  maxServices: 6,
  maxGalleryImages: 6,
  maxImageSizeBytes: 5 * 1024 * 1024, // 5 MB
  allowedImageTypes: ["image/jpeg", "image/png", "image/webp"],
  allowedImageExtensions: ["JPG", "PNG", "WebP"],
  maxBioLength: 500,
};

export const MOCK_COMPLETE_SCHEDULE: WeeklyScheduleDay[] = [
  { day: "lunes", label: "Lunes", mode: "open", openTime: "08:30", closeTime: "19:30" },
  { day: "martes", label: "Martes", mode: "open", openTime: "08:30", closeTime: "19:30" },
  { day: "miercoles", label: "Miércoles", mode: "open", openTime: "08:30", closeTime: "19:30" },
  { day: "jueves", label: "Jueves", mode: "open", openTime: "08:30", closeTime: "19:30" },
  { day: "viernes", label: "Viernes", mode: "open", openTime: "08:30", closeTime: "19:30" },
  { day: "sabado", label: "Sábado", mode: "open", openTime: "09:00", closeTime: "14:00" },
  { day: "domingo", label: "Domingo", mode: "closed", openTime: "09:00", closeTime: "14:00" },
];

export const MOCK_UNSPECIFIED_SCHEDULE: WeeklyScheduleDay[] = [
  { day: "lunes", label: "Lunes", mode: "unspecified", openTime: "09:00", closeTime: "18:00" },
  { day: "martes", label: "Martes", mode: "unspecified", openTime: "09:00", closeTime: "18:00" },
  { day: "miercoles", label: "Miércoles", mode: "unspecified", openTime: "09:00", closeTime: "18:00" },
  { day: "jueves", label: "Jueves", mode: "unspecified", openTime: "09:00", closeTime: "18:00" },
  { day: "viernes", label: "Viernes", mode: "unspecified", openTime: "09:00", closeTime: "18:00" },
  { day: "sabado", label: "Sábado", mode: "unspecified", openTime: "09:00", closeTime: "14:00" },
  { day: "domingo", label: "Domingo", mode: "unspecified", openTime: "09:00", closeTime: "14:00" },
];

const EXTRA_LIMIT_SERVICES: Service[] = [
  {
    id: "srv-limit-5",
    professionalId: "pro-example-1",
    title: "Instalación de citófonos y timbres inalámbricos",
    description:
      "Montaje y configuración de citófonos de acceso para casas y departamentos pequeños.",
    referencePriceClp: 35000,
    priceNote: "Mano de obra referencial",
  },
  {
    id: "srv-limit-6",
    professionalId: "pro-example-1",
    title: "Revisión de consumo eléctrico y balanceo de cargas",
    description:
      "Medición de consumo por circuito para evitar sobrecargas en calefactores y cocina.",
    referencePriceClp: 30000,
  },
];

const EXTRA_LIMIT_GALLERY: PanelGalleryItem[] = [
  {
    id: "gal-limit-4",
    professionalId: "pro-example-1",
    title: "Iluminación LED embutida en cocina",
    description: "Reemplazo de focos halógenos antiguos por focos LED cálidos.",
    altText: "Iluminación LED embutida en cocina",
    illustration: "iluminacion",
    isExample: true,
  },
  {
    id: "gal-limit-5",
    professionalId: "pro-example-1",
    title: "Tendido eléctrico para terraza techada",
    description: "Canalización ordenada con enchufes estancos para exterior.",
    altText: "Tendido eléctrico para terraza techada",
    illustration: "enchufes",
    isExample: true,
  },
  {
    id: "gal-limit-6",
    professionalId: "pro-example-1",
    title: "Rotulación completa de circuitos en tablero",
    description: "Identificación clara de cada automático para uso seguro del hogar.",
    altText: "Rotulación completa de circuitos en tablero",
    illustration: "tablero",
    isExample: true,
  },
];

const MINIMAL_PROFESSIONAL: Professional = {
  id: "pro-demo-minimal",
  slug: "carlos-mendez-electricista",
  fullName: "Sofía Navarro",
  initials: "SN",
  avatarColorClass: "bg-brand-600",
  coverTone: "brand",
  category: MOCK_CATEGORIES.electricista,
  specialties: [],
  commune: MOCK_COMMUNES.concepcion,
  city: "Concepción",
  headline: "",
  bio: "",
  whatsappPhone: "+56 9 8765 4321",
  ratingAverage: 0,
  reviewsCount: 0,
  services: [],
  isFeatured: false,
  isExample: true,
};

export interface MockPanelBundle {
  professional: Professional;
  services: Service[];
  gallery: PanelGalleryItem[];
  schedule: WeeklyScheduleDay[];
}

export function getMockPanelBundle(preset: DemoPanelPreset): MockPanelBundle {
  const baseProfessional = MOCK_PROFESSIONALS[0];
  const baseServices = MOCK_SERVICES.filter(
    (s) => s.professionalId === baseProfessional.id
  );
  const baseGallery: PanelGalleryItem[] = MOCK_GALLERY_ITEMS.filter(
    (g) => g.professionalId === baseProfessional.id
  ).map((item) => ({
    ...item,
    altText: item.title || "Fotografía de trabajo realizado",
  }));

  if (preset === "minimal") {
    return {
      professional: MINIMAL_PROFESSIONAL,
      services: [],
      gallery: [],
      schedule: MOCK_UNSPECIFIED_SCHEDULE,
    };
  }

  if (preset === "at_limit") {
    const services = [...baseServices, ...EXTRA_LIMIT_SERVICES].slice(
      0,
      MOCK_PLAN_LIMITS.maxServices
    );
    const gallery = [...baseGallery, ...EXTRA_LIMIT_GALLERY].slice(
      0,
      MOCK_PLAN_LIMITS.maxGalleryImages
    );
    return {
      professional: {
        ...baseProfessional,
        services,
      },
      services,
      gallery,
      schedule: MOCK_COMPLETE_SCHEDULE,
    };
  }

  return {
    professional: baseProfessional,
    services: baseServices,
    gallery: baseGallery,
    schedule: MOCK_COMPLETE_SCHEDULE,
  };
}
