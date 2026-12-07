export type PanelNavIconKey =
  | "dashboard"
  | "profile"
  | "services"
  | "gallery"
  | "reviews"
  | "cards"
  | "stats"
  | "billing"
  | "settings";

export interface PanelNavItem {
  id: string;
  label: string;
  shortLabel: string;
  href: string;
  icon: PanelNavIconKey;
}

export const PANEL_PRIMARY_NAV: PanelNavItem[] = [
  {
    id: "dashboard",
    label: "Inicio",
    shortLabel: "Inicio",
    href: "/panel",
    icon: "dashboard",
  },
  {
    id: "profile",
    label: "Tu perfil",
    shortLabel: "Perfil",
    href: "/panel/perfil",
    icon: "profile",
  },
  {
    id: "services",
    label: "Servicios",
    shortLabel: "Servicios",
    href: "/panel/servicios",
    icon: "services",
  },
  {
    id: "gallery",
    label: "Tus trabajos",
    shortLabel: "Galería",
    href: "/panel/galeria",
    icon: "gallery",
  },
];

export const PANEL_SECONDARY_NAV: PanelNavItem[] = [
  {
    id: "reviews",
    label: "Opiniones",
    shortLabel: "Opiniones",
    href: "/panel/opiniones",
    icon: "reviews",
  },
  {
    id: "cards",
    label: "Tarjeta NFC y QR",
    shortLabel: "Tarjetas",
    href: "/panel/tarjetas",
    icon: "cards",
  },
  {
    id: "stats",
    label: "Estadísticas",
    shortLabel: "Estadísticas",
    href: "/panel/estadisticas",
    icon: "stats",
  },
  {
    id: "billing",
    label: "Suscripción",
    shortLabel: "Plan",
    href: "/panel/suscripcion",
    icon: "billing",
  },
  {
    id: "settings",
    label: "Configuración",
    shortLabel: "Ajustes",
    href: "/panel/configuracion",
    icon: "settings",
  },
];
