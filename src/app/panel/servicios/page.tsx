import type { Metadata } from "next";
import { ServiceListEditor } from "@/components/panel/ServiceListEditor";
import { getRealPanelBundle } from "@/lib/data/panel-real";

export const metadata: Metadata = {
  title: "Servicios",
};

export default async function PanelServicesPage() {
  const { professional, services, limits } = await getRealPanelBundle();

  return (
    <ServiceListEditor
      professionalId={professional.id}
      initialServices={services}
      limits={limits}
    />
  );
}
