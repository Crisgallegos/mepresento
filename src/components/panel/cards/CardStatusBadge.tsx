import { CheckCircle2, Clock, RefreshCw, ShieldOff } from "lucide-react";
import type { NfcCardStatus } from "@/types";

const STATUS_MAP: Record<
  NfcCardStatus,
  {
    label: string;
    className: string;
    icon: typeof CheckCircle2;
  }
> = {
  pending: {
    label: "Pendiente de activación",
    className: "border-amber-200 bg-amber-50 text-amber-900",
    icon: Clock,
  },
  active: {
    label: "Activa",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
  },
  blocked: {
    label: "Bloqueada",
    className: "border-red-200 bg-red-50 text-red-800",
    icon: ShieldOff,
  },
  replaced: {
    label: "Reemplazada",
    className: "border-slate-200 bg-slate-100 text-slate-700",
    icon: RefreshCw,
  },
};

export function CardStatusBadge({ status }: { status: NfcCardStatus }) {
  const meta = STATUS_MAP[status];
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}
    >
      <Icon size={13} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

