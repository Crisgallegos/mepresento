import { Calendar, CheckCircle2, Clock, Sparkles, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { SubscriptionInfo, SubscriptionStatus } from "@/types";

const STATUS_META: Record<
  SubscriptionStatus,
  {
    label: string;
    className: string;
    icon: typeof Sparkles;
  }
> = {
  trial: {
    label: "Prueba gratuita",
    className: "border-brand-200 bg-brand-50 text-brand-800",
    icon: Sparkles,
  },
  active: {
    label: "Activa",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: CheckCircle2,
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
};

export function CurrentPlanCard({
  subscription,
}: {
  subscription: SubscriptionInfo;
}) {
  const meta = STATUS_META[subscription.status];
  const Icon = meta.icon;

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-brand-950">
              {subscription.planName}
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.className}`}
            >
              <Icon size={13} aria-hidden="true" />
              <span>{meta.label}</span>
            </span>
          </div>

          {subscription.status === "trial" &&
            subscription.trialDaysRemaining !== undefined && (
              <p className="text-sm font-medium text-brand-800">
                Te quedan{" "}
                <strong className="tabular-nums">
                  {subscription.trialDaysRemaining}{" "}
                  {subscription.trialDaysRemaining === 1 ? "día" : "días"}
                </strong>{" "}
                de prueba gratuita.
              </p>
            )}

          <p className="inline-flex items-center gap-1.5 text-sm tabular-nums text-slate-600">
            <Calendar size={15} aria-hidden="true" className="shrink-0" />
            <span>
              {subscription.status === "trial"
                ? `Término del período de prueba: ${subscription.renewsOrEndsAt}`
                : subscription.status === "active"
                  ? `Próxima renovación: ${subscription.renewsOrEndsAt}`
                  : `Fecha de término: ${subscription.renewsOrEndsAt}`}
            </span>
          </p>
        </div>

        <Badge tone="neutral">Datos de ejemplo</Badge>
      </div>
    </Card>
  );
}

