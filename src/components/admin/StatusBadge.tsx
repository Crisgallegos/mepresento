import {
  Archive,
  Ban,
  CheckCircle2,
  Clock,
  EyeOff,
  FileEdit,
  Package,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react";

export type AdminStatusKey =
  | "active"
  | "inactive"
  | "suspended"
  | "pending_confirmation"
  | "draft"
  | "pending_review"
  | "published"
  | "hidden"
  | "under_review"
  | "in_inventory"
  | "assigned"
  | "blocked"
  | "replaced"
  | "available"
  | "archived"
  | "trial"
  | "expired"
  | "canceled"
  | "launch_enabled"
  | "launch_pending";

const STATUS_CONFIG: Record<
  AdminStatusKey,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  active: {
    label: "Activo",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
  },
  inactive: {
    label: "Inactivo",
    className: "border-slate-200 bg-slate-100 text-slate-700",
    icon: XCircle,
  },
  suspended: {
    label: "Suspendido",
    className: "border-red-200 bg-red-50 text-red-800",
    icon: Ban,
  },
  pending_confirmation: {
    label: "Pendiente de confirmación",
    className: "border-amber-200 bg-amber-50 text-amber-900",
    icon: Clock,
  },
  draft: {
    label: "Borrador",
    className: "border-slate-200 bg-slate-100 text-slate-700",
    icon: FileEdit,
  },
  pending_review: {
    label: "En revisión",
    className: "border-amber-200 bg-amber-50 text-amber-900",
    icon: Clock,
  },
  published: {
    label: "Publicado",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
  },
  hidden: {
    label: "Oculto",
    className: "border-slate-300 bg-slate-100 text-slate-800",
    icon: EyeOff,
  },
  under_review: {
    label: "En revisión",
    className: "border-amber-200 bg-amber-50 text-amber-900",
    icon: ShieldAlert,
  },
  in_inventory: {
    label: "En inventario",
    className: "border-slate-200 bg-slate-100 text-slate-700",
    icon: Package,
  },
  assigned: {
    label: "Asignada",
    className: "border-brand-200 bg-brand-50 text-brand-800",
    icon: UserCheck,
  },
  blocked: {
    label: "Bloqueada",
    className: "border-red-200 bg-red-50 text-red-800",
    icon: Ban,
  },
  replaced: {
    label: "Reemplazada",
    className: "border-slate-200 bg-slate-100 text-slate-700",
    icon: RefreshCw,
  },
  available: {
    label: "Disponible",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
  },
  archived: {
    label: "Archivado",
    className: "border-slate-200 bg-slate-100 text-slate-700",
    icon: Archive,
  },
  trial: {
    label: "Prueba gratuita",
    className: "border-brand-200 bg-brand-50 text-brand-800",
    icon: Sparkles,
  },
  expired: {
    label: "Vencida",
    className: "border-amber-200 bg-amber-50 text-amber-900",
    icon: Clock,
  },
  canceled: {
    label: "Cancelada",
    className: "border-slate-200 bg-slate-100 text-slate-700",
    icon: XCircle,
  },
  launch_enabled: {
    label: "Habilitada lanzamiento",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
  },
  launch_pending: {
    label: "Próxima etapa",
    className: "border-slate-200 bg-slate-100 text-slate-700",
    icon: Clock,
  },
};

export function StatusBadge({
  status,
  customLabel,
}: {
  status: AdminStatusKey;
  customLabel?: string;
}) {
  const config = STATUS_CONFIG[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${config.className}`}
    >
      <Icon size={12} aria-hidden="true" />
      <span>{customLabel ?? config.label}</span>
    </span>
  );
}

