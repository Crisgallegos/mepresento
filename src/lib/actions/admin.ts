"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/session";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { validateAdminReason } from "@/lib/validation/admin";
import type { AdminProfileStatus } from "@/types";

export type AdminActionResult =
  | { status: "ok"; message: string }
  | { status: "error"; message: string };

const ALLOWED_PROFILE_STATUSES: AdminProfileStatus[] = [
  "draft",
  "pending_review",
  "published",
  "hidden",
  "suspended",
];

/**
 * Aprueba, oculta o suspende un perfil profesional en `public.professional_profiles`
 * y registra la acción inmutable en `public.admin_audit_logs`.
 */
export async function updateProfessionalStatusAdminAction(input: {
  professionalId: string;
  professionalLabel: string;
  nextStatus: AdminProfileStatus;
  reason: string;
}): Promise<AdminActionResult> {
  const actor = await requireRole(["super_admin", "moderator"], "/admin/profesionales");
  const reasonError = validateAdminReason(input.reason);
  if (reasonError) {
    return { status: "error", message: reasonError };
  }

  if (!ALLOWED_PROFILE_STATUSES.includes(input.nextStatus)) {
    return { status: "error", message: "Estado de perfil no válido." };
  }

  const supabase = await createServerSupabaseClient();
  const { error: updateError } = await supabase
    .from("professional_profiles")
    .update({ status: input.nextStatus })
    .eq("id", input.professionalId);

  if (updateError) {
    return {
      status: "error",
      message: "No pudimos actualizar el estado del perfil profesional.",
    };
  }

  const actionType =
    input.nextStatus === "published"
      ? "profile_approved"
      : input.nextStatus === "suspended"
        ? "profile_suspended"
        : "profile_hidden";

  await supabase.from("admin_audit_logs").insert({
    actor_user_id: actor.id,
    actor_role: actor.roles[0],
    action_type: actionType,
    target_type: "professional_profile",
    target_id: input.professionalId,
    target_label: input.professionalLabel.slice(0, 160),
    reason: input.reason.trim(),
    metadata: { next_status: input.nextStatus },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/profesionales");
  revalidatePath("/admin/registro");
  revalidatePath("/profesionales");

  return {
    status: "ok",
    message: "Estado del perfil actualizado y registrado en la bitácora.",
  };
}

/**
 * Resuelve una denuncia en `public.review_reports`, actualiza `reviews.status`
 * si corresponde ('hidden' o 'published') y registra la acción en `admin_audit_logs`.
 */
export async function moderateReviewAdminAction(input: {
  reportId: string;
  reviewId: string;
  targetLabel: string;
  decision: "keep_published" | "hide_review";
  reason: string;
}): Promise<AdminActionResult> {
  const actor = await requireRole(["super_admin", "moderator"], "/admin/opiniones");
  const reasonError = validateAdminReason(input.reason);
  if (reasonError) {
    return { status: "error", message: reasonError };
  }

  const supabase = await createServerSupabaseClient();
  const nextReviewStatus =
    input.decision === "hide_review" ? "hidden" : "published";

  const { error: reviewError } = await supabase
    .from("reviews")
    .update({ status: nextReviewStatus })
    .eq("id", input.reviewId);

  if (reviewError) {
    return {
      status: "error",
      message: "No pudimos actualizar el estado de la opinión.",
    };
  }

  await supabase
    .from("review_reports")
    .update({ status: "resolved", resolved_at: new Date().toISOString() })
    .eq("id", input.reportId);

  await supabase.from("admin_audit_logs").insert({
    actor_user_id: actor.id,
    actor_role: actor.roles[0],
    action_type:
      input.decision === "hide_review" ? "review_hidden" : "review_dismissed",
    target_type: "review",
    target_id: input.reviewId,
    target_label: input.targetLabel.slice(0, 160),
    reason: input.reason.trim(),
    metadata: { report_id: input.reportId, next_status: nextReviewStatus },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/opiniones");
  revalidatePath("/admin/registro");

  return {
    status: "ok",
    message:
      input.decision === "hide_review"
        ? "Opinión ocultada y acción registrada en bitácora."
        : "Denuncia desestimada; la opinión permanece publicada.",
  };
}

export async function toggleCategoryAdminAction(input: {
  categoryId: string;
  categoryLabel: string;
  nextActive: boolean;
  reason: string;
}): Promise<AdminActionResult> {
  const actor = await requireRole(["super_admin"], "/admin/categorias");
  const reasonError = validateAdminReason(input.reason);
  if (reasonError) return { status: "error", message: reasonError };

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("categories")
    .update({ is_active: input.nextActive })
    .eq("id", input.categoryId);

  if (error) {
    return { status: "error", message: "No pudimos actualizar la categoría." };
  }

  await supabase.from("admin_audit_logs").insert({
    actor_user_id: actor.id,
    actor_role: actor.roles[0],
    action_type: "toggle_category",
    target_type: "category",
    target_id: input.categoryId,
    target_label: input.categoryLabel.slice(0, 160),
    reason: input.reason.trim(),
    metadata: { is_active: input.nextActive },
  });

  revalidatePath("/admin/categorias");
  revalidatePath("/profesionales");
  return { status: "ok", message: "Estado de la categoría actualizado." };
}

export async function toggleCommuneAdminAction(input: {
  communeId: string;
  communeLabel: string;
  nextActive: boolean;
  reason: string;
}): Promise<AdminActionResult> {
  const actor = await requireRole(["super_admin"], "/admin/comunas");
  const reasonError = validateAdminReason(input.reason);
  if (reasonError) return { status: "error", message: reasonError };

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("communes")
    .update({ is_active: input.nextActive })
    .eq("id", input.communeId);

  if (error) {
    return { status: "error", message: "No pudimos actualizar la comuna." };
  }

  await supabase.from("admin_audit_logs").insert({
    actor_user_id: actor.id,
    actor_role: actor.roles[0],
    action_type: "toggle_commune",
    target_type: "commune",
    target_id: input.communeId,
    target_label: input.communeLabel.slice(0, 160),
    reason: input.reason.trim(),
    metadata: { is_active: input.nextActive },
  });

  revalidatePath("/admin/comunas");
  revalidatePath("/profesionales");
  return { status: "ok", message: "Estado de la comuna actualizado." };
}
