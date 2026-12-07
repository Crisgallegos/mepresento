import type { AdminPermission } from "@/types";

export type AdminNavIconKey =
  | "dashboard"
  | "reviews"
  | "professionals"
  | "users"
  | "cards"
  | "categories"
  | "communes"
  | "plans"
  | "audit";

export interface AdminNavItem {
  id: string;
  label: string;
  href: string;
  icon: AdminNavIconKey;
  requiredPermission: AdminPermission;
}

export interface AdminNavGroup {
  id: string;
  label: string;
  items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    id: "general",
    label: "General",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/admin",
        icon: "dashboard",
        requiredPermission: "dashboard:view",
      },
      {
        id: "audit",
        label: "Registro de acciones",
        href: "/admin/registro",
        icon: "audit",
        requiredPermission: "audit:view",
      },
    ],
  },
  {
    id: "moderation",
    label: "Operación y moderación",
    items: [
      {
        id: "reviews",
        label: "Opiniones",
        href: "/admin/opiniones",
        icon: "reviews",
        requiredPermission: "reviews:view",
      },
      {
        id: "professionals",
        label: "Profesionales",
        href: "/admin/profesionales",
        icon: "professionals",
        requiredPermission: "professionals:view",
      },
      {
        id: "users",
        label: "Usuarios",
        href: "/admin/usuarios",
        icon: "users",
        requiredPermission: "users:view",
      },
    ],
  },
  {
    id: "catalog",
    label: "Catálogo y negocio",
    items: [
      {
        id: "cards",
        label: "Tarjetas NFC",
        href: "/admin/tarjetas",
        icon: "cards",
        requiredPermission: "cards:view",
      },
      {
        id: "categories",
        label: "Categorías",
        href: "/admin/categorias",
        icon: "categories",
        requiredPermission: "categories:view",
      },
      {
        id: "communes",
        label: "Comunas",
        href: "/admin/comunas",
        icon: "communes",
        requiredPermission: "communes:view",
      },
      {
        id: "plans",
        label: "Planes y suscripciones",
        href: "/admin/planes",
        icon: "plans",
        requiredPermission: "plans:view",
      },
    ],
  },
];

