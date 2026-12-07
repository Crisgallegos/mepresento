import type { Metadata } from "next";
import { PermissionGate } from "@/components/admin/PermissionGate";
import { PlanEditor } from "@/components/admin/PlanEditor";
import { Badge } from "@/components/ui/Badge";
import { getAdminPlans, getAdminSubscriptions } from "@/lib/data/admin";
import { getRealAdminAccount } from "@/lib/data/admin-real";

export const metadata: Metadata = {
  title: "Planes y suscripciones",
};

export default async function AdminPlansPage() {
  const admin = await getRealAdminAccount();
  const plans = getAdminPlans();
  const subscriptions = getAdminSubscriptions();

  return (
    <PermissionGate
      admin={admin}
      permission="plans:view"
      moduleLabel="Planes y suscripciones"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-brand-950">
              Planes y suscripciones
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Edita límites, características y precios referenciales sin tocar
              código. Sin pasarela de pago conectada en esta etapa.
            </p>
          </div>
          <Badge tone="neutral">Datos de ejemplo</Badge>
        </div>

        <PlanEditor
          initialPlans={plans}
          initialSubscriptions={subscriptions}
          admin={admin}
        />
      </div>
    </PermissionGate>
  );
}

