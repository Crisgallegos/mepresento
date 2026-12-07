import type {
  ProfileCompletenessResult,
  ProfileCompletenessStep,
} from "@/types";

export interface CompletenessInput {
  hasAvatar: boolean;
  bio: string;
  servicesCount: number;
  galleryCount: number;
  whatsappPhone: string;
}

/**
 * Calcula el porcentaje de completitud del perfil de forma pura y determinística.
 * Cada uno de los 5 pasos esenciales aporta el mismo peso (20%).
 */
export function calculateProfileCompleteness(
  input: CompletenessInput
): ProfileCompletenessResult {
  const hasBio = input.bio.trim().length >= 20;
  const hasWhatsapp = input.whatsappPhone.replace(/\D/g, "").length >= 9;

  const steps: ProfileCompletenessStep[] = [
    {
      id: "photo",
      label: "Sube tu foto de perfil",
      description: "Ayuda a que tus clientes te reconozcan al instante.",
      href: "/panel/perfil#seccion-identidad",
      completed: input.hasAvatar,
    },
    {
      id: "bio",
      label: "Escribe tu presentación",
      description: "Cuenta brevemente tu oficio y experiencia (mínimo 20 caracteres).",
      href: "/panel/perfil#seccion-presentacion",
      completed: hasBio,
    },
    {
      id: "whatsapp",
      label: "Agrega tu WhatsApp de contacto",
      description: "Es el canal principal por donde te escribirán tus clientes.",
      href: "/panel/perfil#seccion-contacto",
      completed: hasWhatsapp,
    },
    {
      id: "services",
      label: "Publica al menos un servicio",
      description: "Detalla qué trabajos realizas y un precio referencial si quieres.",
      href: "/panel/servicios",
      completed: input.servicesCount > 0,
    },
    {
      id: "gallery",
      label: "Agrega al menos una foto de tus trabajos",
      description: "Mostrar trabajos realizados genera más confianza.",
      href: "/panel/galeria",
      completed: input.galleryCount > 0,
    },
  ];

  const completedCount = steps.filter((step) => step.completed).length;
  const totalCount = steps.length;
  const percentage = Math.round((completedCount / totalCount) * 100);

  return {
    percentage,
    completedCount,
    totalCount,
    steps,
  };
}

