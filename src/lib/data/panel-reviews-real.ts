import "server-only";
import { requireUser } from "@/lib/auth/session";
import { getRealPanelBundle } from "@/lib/data/panel-real";
import { getSiteUrl } from "@/lib/supabase/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { PanelReview, PanelReviewInvite } from "@/types";

export async function getRealPanelReviewsAndInvites(): Promise<{
  hasProfile: boolean;
  professionalName: string;
  reviews: PanelReview[];
  invites: PanelReviewInvite[];
}> {
  await requireUser("/panel/opiniones");
  const bundle = await getRealPanelBundle();

  if (!bundle.hasProfile || !bundle.professional.id) {
    return {
      hasProfile: false,
      professionalName: bundle.professional.fullName,
      reviews: [],
      invites: [],
    };
  }

  const supabase = await createServerSupabaseClient();
  const [reviewsRes, invitesRes, reportsRes] = await Promise.all([
    supabase
      .from("reviews")
      .select(
        "id, professional_id, author_public_name, rating, comment, verified_by_invitation, professional_reply, professional_replied_at, status, created_at"
      )
      .eq("professional_id", bundle.professional.id)
      .in("status", ["published", "under_review"])
      .order("created_at", { ascending: false }),
    supabase
      .from("review_invites")
      .select("id, token_hint, client_reference, status, created_at, expires_at")
      .eq("professional_id", bundle.professional.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("review_reports")
      .select("review_id")
      .eq("status", "open"),
  ]);

  const reportedReviewIds = new Set(
    (reportsRes.data ?? []).map((r) => r.review_id)
  );

  const reviews: PanelReview[] = (reviewsRes.data ?? []).map((r) => ({
    id: r.id,
    professionalId: r.professional_id,
    authorName: r.author_public_name,
    rating: r.rating,
    comment: r.comment ?? "",
    createdAt: r.created_at?.slice(0, 10) ?? "",
    verifiedByInvitation: Boolean(r.verified_by_invitation),
    professionalReply: r.professional_reply ?? undefined,
    repliedAt: r.professional_replied_at?.slice(0, 10) ?? undefined,
    status: r.status as PanelReview["status"],
    reportedByProfessional: reportedReviewIds.has(r.id),
    isExample: false,
  }));

  const siteUrl = getSiteUrl();
  const invites: PanelReviewInvite[] = (invitesRes.data ?? []).map((inv) => {
    const expired =
      inv.status === "active" && new Date(inv.expires_at).getTime() <= Date.now();
    return {
      id: inv.id,
      demoToken: `…${inv.token_hint}`,
      demoUrl: `${siteUrl}/opinar/…${inv.token_hint}`,
      referenceLabel: inv.client_reference ?? undefined,
      status: expired ? "expired" : (inv.status as PanelReviewInvite["status"]),
      createdAt: inv.created_at?.slice(0, 10) ?? "",
      expiresAt: inv.expires_at?.slice(0, 10) ?? "",
      isExample: false,
    };
  });

  return {
    hasProfile: true,
    professionalName: bundle.professional.fullName,
    reviews,
    invites,
  };
}
