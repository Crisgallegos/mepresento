import "server-only";
import { requireUser } from "@/lib/auth/session";
import { getRealPanelBundle } from "@/lib/data/panel-real";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  NfcCard,
  NfcCardStatus,
  PlanDefinition,
  ProfileStatsSummary,
  StatsPeriod,
  StatsSeriesPoint,
  SubscriptionInfo,
  SubscriptionStatus,
} from "@/types";

function mapCardStatus(dbStatus: string): NfcCardStatus {
  if (dbStatus === "active") return "active";
  if (dbStatus === "blocked") return "blocked";
  if (dbStatus === "replaced") return "replaced";
  return "pending";
}

export async function getRealPanelCards(): Promise<NfcCard[]> {
  await requireUser("/panel/tarjetas");
  const bundle = await getRealPanelBundle();
  if (!bundle.hasProfile || !bundle.professional.id) return [];

  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("nfc_cards")
    .select("id, public_code, label, status, linked_at, blocked_at")
    .eq("professional_id", bundle.professional.id)
    .order("created_at", { ascending: false });

  return (data ?? []).map((c) => ({
    id: c.id,
    shortCode: c.public_code,
    label: c.label ?? "Tarjeta NFC",
    status: mapCardStatus(c.status),
    linkedAt: c.linked_at?.slice(0, 10) ?? undefined,
    blockedAt: c.blocked_at?.slice(0, 10) ?? undefined,
    isExample: false,
  }));
}

export async function getRealPanelBilling(): Promise<{
  subscription: SubscriptionInfo;
  plans: PlanDefinition[];
}> {
  await requireUser("/panel/suscripcion");
  const bundle = await getRealPanelBundle();
  const supabase = await createServerSupabaseClient();

  const [subRes, plansRes] = await Promise.all([
    bundle.professional.id
      ? supabase
          .from("subscriptions")
          .select(
            "id, status, trial_ends_at, current_period_ends_at, plan_version_id, plan_versions(plan_id, name)"
          )
          .eq("professional_id", bundle.professional.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    supabase
      .from("plans")
      .select(
        "id, code, status, display_order, plan_versions(id, name, description, reference_monthly_price_clp, max_services, max_gallery_images, features, is_current_version)"
      )
      .in("status", ["available", "draft"])
      .order("display_order", { ascending: true }),
  ]);

  const subRow = subRes.data;
  const subPv = Array.isArray(subRow?.plan_versions)
    ? subRow?.plan_versions[0]
    : subRow?.plan_versions;

  const currentPlanId = subPv?.plan_id ?? "plan-profesional";
  const endsAtIso =
    subRow?.trial_ends_at ??
    subRow?.current_period_ends_at ??
    new Date(Date.now() + 90 * 86400000).toISOString();

  const daysRemaining =
    subRow?.status === "trial" && subRow.trial_ends_at
      ? Math.max(
          0,
          Math.ceil(
            (new Date(subRow.trial_ends_at).getTime() - Date.now()) / 86400000
          )
        )
      : undefined;

  const subscription: SubscriptionInfo = {
    planId: currentPlanId,
    planName: subPv?.name ?? bundle.limits.planName,
    status: (subRow?.status as SubscriptionStatus) ?? "trial",
    renewsOrEndsAt: endsAtIso.slice(0, 10),
    trialDaysRemaining: daysRemaining,
    isExample: false,
  };

  const plans: PlanDefinition[] = (plansRes.data ?? []).flatMap((p) => {
    const versions = Array.isArray(p.plan_versions) ? p.plan_versions : [];
    const current = versions.find((v) => v.is_current_version) ?? versions[0];
    if (!current) return [];
    const features = Array.isArray(current.features)
      ? (current.features as string[])
      : [];
    return [
      {
        id: p.id,
        name: current.name,
        tagline: current.description,
        referenceMonthlyPriceClp:
          current.reference_monthly_price_clp ?? undefined,
        available: p.status === "available",
        isCurrent: p.id === currentPlanId,
        limits: {
          maxServices: current.max_services,
          maxGalleryImages: current.max_gallery_images,
        },
        features,
      },
    ];
  });

  return { subscription, plans };
}

function buildPeriodSummary(
  period: StatsPeriod,
  periodLabel: string,
  days: number,
  rows: Array<{ metric_date: string; metric_type: string; count: number }>
): ProfileStatsSummary {
  const now = new Date();
  const startCurrent = new Date(now);
  startCurrent.setUTCDate(startCurrent.getUTCDate() - days);
  const startPrev = new Date(startCurrent);
  startPrev.setUTCDate(startPrev.getUTCDate() - days);

  const totals = {
    profile_view: { current: 0, previous: 0 },
    whatsapp_click: { current: 0, previous: 0 },
    card_or_qr_scan: { current: 0, previous: 0 },
    profile_share: { current: 0, previous: 0 },
  };

  const byDate = new Map<string, StatsSeriesPoint>();

  for (const r of rows) {
    const d = new Date(`${r.metric_date}T00:00:00Z`);
    const type = r.metric_type as keyof typeof totals;
    if (!(type in totals)) continue;

    if (d >= startCurrent) {
      totals[type].current += r.count;
      const label = r.metric_date.slice(5); // MM-DD
      const pt = byDate.get(r.metric_date) ?? {
        label,
        profileViews: 0,
        whatsappClicks: 0,
        cardOrQrScans: 0,
      };
      if (type === "profile_view") pt.profileViews += r.count;
      if (type === "whatsapp_click") pt.whatsappClicks += r.count;
      if (type === "card_or_qr_scan") pt.cardOrQrScans += r.count;
      byDate.set(r.metric_date, pt);
    } else if (d >= startPrev) {
      totals[type].previous += r.count;
    }
  }

  const series = Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, pt]) => pt);

  return {
    period,
    periodLabel,
    profileViews: totals.profile_view,
    whatsappClicks: totals.whatsapp_click,
    cardOrQrScans: totals.card_or_qr_scan,
    profileShares: totals.profile_share,
    series,
    isExample: false,
  };
}

export async function getRealPanelStats(): Promise<
  Record<StatsPeriod, ProfileStatsSummary>
> {
  await requireUser("/panel/estadisticas");
  const bundle = await getRealPanelBundle();

  let rows: Array<{ metric_date: string; metric_type: string; count: number }> =
    [];

  if (bundle.hasProfile && bundle.professional.id) {
    const supabase = await createServerSupabaseClient();
    const since = new Date();
    since.setUTCDate(since.getUTCDate() - 180);
    const { data } = await supabase
      .from("profile_daily_metrics")
      .select("metric_date, metric_type, count")
      .eq("professional_id", bundle.professional.id)
      .gte("metric_date", since.toISOString().slice(0, 10))
      .order("metric_date", { ascending: true });
    rows = data ?? [];
  }

  return {
    "7d": buildPeriodSummary("7d", "Últimos 7 días", 7, rows),
    "30d": buildPeriodSummary("30d", "Últimos 30 días", 30, rows),
    "90d": buildPeriodSummary("90d", "Últimos 90 días", 90, rows),
  };
}
