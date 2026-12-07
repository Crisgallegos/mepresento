import type { Metadata } from "next";
import { StatsOverview } from "@/components/panel/stats/StatsOverview";
import { getRealPanelStats } from "@/lib/data/panel-extended-real";

export const metadata: Metadata = {
  title: "Estadísticas",
};

export default async function PanelStatsPage() {
  const statsByPeriod = await getRealPanelStats();

  return <StatsOverview statsByPeriod={statsByPeriod} />;
}
