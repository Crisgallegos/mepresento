import { Receipt } from "lucide-react";
import type { Metadata } from "next";
import { CurrentPlanCard } from "@/components/panel/billing/CurrentPlanCard";
import { PlanComparison } from "@/components/panel/billing/PlanComparison";
import { UsageMeter } from "@/components/panel/billing/UsageMeter";
import { Card } from "@/components/ui/Card";
import { getRealPanelBilling } from "@/lib/data/panel-extended-real";
import { getRealPanelBundle } from "@/lib/data/panel-real";

export const metadata: Metadata = {
  title: "Suscripción",
};

export default async function PanelBillingPage() {
  const [{ services, gallery, limits }, { subscription, plans }] =
    await Promise.all([getRealPanelBundle(), getRealPanelBilling()]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-brand-950 sm:text-3xl">
          Suscripción
        </h1>
        <p className="mt-1 text-base text-slate-600">
          Revisa el estado de tu plan actual, el espacio utilizado y las
          opciones disponibles.
        </p>
      </div>

      <CurrentPlanCard subscription={subscription} />

      <UsageMeter
        servicesCount={services.length}
        galleryCount={gallery.length}
        limits={limits}
      />

      <PlanComparison plans={plans} currentPlanId={subscription.planId} />

      <Card className="p-5 sm:p-6">
        <h2 className="text-lg font-bold text-brand-950">Historial de pagos</h2>
        <div className="mt-4 rounded-2xl border border-dashed border-slate-200 bg-surface p-6 text-center">
          <Receipt
            size={22}
            aria-hidden="true"
            className="mx-auto text-slate-400"
          />
          <p className="mt-2 text-sm font-semibold text-brand-950">
            Aún no hay pagos
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Cuando se habiliten los cobros y realices pagos en mepresento, aquí
            verás tus comprobantes.
          </p>
        </div>
      </Card>
    </div>
  );
}
