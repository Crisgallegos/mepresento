"use server";

import { createHash, createHmac, randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { requireUser } from "@/lib/auth/session";
import { getRealPanelBundle } from "@/lib/data/panel-real";
import { getSiteUrl } from "@/lib/supabase/env";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  validateReviewReply,
  validateReviewReport,
} from "@/lib/validation/panel";
import {
  formatPublicReviewerName,
  validateReviewSubmission,
} from "@/lib/validation/review";
import type {
  PanelReviewInvite,
  ReviewReportReason,
  ReviewSubmission,
} from "@/types";

export type ReviewActionResult<T = undefined> =
  | { status: "ok"; message: string; data?: T }
  | { status: "error"; message: string };

const INVITE_EXPIRY_DAYS = 14;
const CONSENT_TEXT_VERSION = "v1-2026";

async function getRequestSiteUrl(): Promise<string> {
  const h = await headers();
  const forwardedHost = h.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || h.get("host")?.trim();
  if (host && !host.startsWith("localhost") && !host.startsWith("127.0.0.1")) {
    const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
    return `${proto}://${host}`;
  }
  return getSiteUrl();
}

function sha256Hex(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

async function computeAbuseFingerprint(): Promise<string | null> {
  const salt = process.env.ABUSE_FINGERPRINT_SALT?.trim();
  if (!salt) return null;
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  const ua = h.get("user-agent")?.trim() ?? "";
  if (!forwarded && !ua) return null;
  return createHmac("sha256", salt).update(`${forwarded}|${ua}`).digest("hex");
}

/**
 * Crea una invitación real de un solo uso en `public.review_invites`.
 * Almacena SOLO el hash SHA-256 en BD y devuelve el enlace completo una única vez.
 */
export async function createReviewInviteAction(
  clientReference?: string
): Promise<
  ReviewActionResult<{ invite: PanelReviewInvite; shareUrl: string }>
> {
  const user = await requireUser("/panel/opiniones");
  const bundle = await getRealPanelBundle();

  if (!bundle.hasProfile || !bundle.professional.id) {
    return {
      status: "error",
      message: "Primero crea y guarda tu perfil en Tu perfil antes de pedir opiniones.",
    };
  }

  const rawToken = randomBytes(24).toString("base64url");
  const tokenHash = sha256Hex(rawToken);
  const tokenHint = rawToken.slice(-8);
  const expiresAt = new Date(
    Date.now() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();
  const cleanRef = clientReference?.trim().slice(0, 120) || null;

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("review_invites")
    .insert({
      professional_id: bundle.professional.id,
      created_by_user_id: user.id,
      token_hash: tokenHash,
      token_hint: tokenHint,
      reference_label: cleanRef,
      expires_at: expiresAt,
      status: "active",
    })
    .select("id, token_hint, reference_label, status, created_at, expires_at")
    .single();

  if (error || !data) {
    console.error("[reviews:createInvite] error", error);
    return {
      status: "error",
      message: "No pudimos crear la invitación en este momento. Intenta nuevamente.",
    };
  }

  const siteUrl = await getRequestSiteUrl();
  const shareUrl = `${siteUrl}/opinar/${rawToken}`;
  revalidatePath("/panel/opiniones");

  return {
    status: "ok",
    message: "Invitación creada. Comparte este enlace único con tu cliente.",
    data: {
      shareUrl,
      invite: {
        id: data.id,
        demoToken: `…${data.token_hint}`,
        demoUrl: shareUrl,
        referenceLabel: data.reference_label ?? undefined,
        status: data.status as PanelReviewInvite["status"],
        createdAt: data.created_at.slice(0, 10),
        expiresAt: data.expires_at.slice(0, 10),
        isExample: false,
      },
    },
  };
}

/**
 * Revoca una invitación activa del profesional autenticado.
 */
export async function revokeReviewInviteAction(
  inviteId: string
): Promise<ReviewActionResult> {
  await requireUser("/panel/opiniones");
  const bundle = await getRealPanelBundle();
  if (!bundle.hasProfile) {
    return { status: "error", message: "No encontramos tu perfil profesional." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("review_invites")
    .update({ status: "revoked", revoked_at: new Date().toISOString() })
    .eq("id", inviteId)
    .eq("professional_id", bundle.professional.id)
    .eq("status", "active");

  if (error) {
    return { status: "error", message: "No pudimos revocar la invitación." };
  }

  revalidatePath("/panel/opiniones");
  return { status: "ok", message: "Invitación revocada correctamente." };
}

/**
 * Guarda o edita la respuesta del profesional en una opinión propia.
 */
export async function replyToReviewAction(
  reviewId: string,
  reply: string
): Promise<ReviewActionResult<{ reply: string; repliedAt: string }>> {
  await requireUser("/panel/opiniones");
  const bundle = await getRealPanelBundle();
  if (!bundle.hasProfile) {
    return { status: "error", message: "No encontramos tu perfil profesional." };
  }

  const validationError = validateReviewReply(reply);
  if (validationError) {
    return { status: "error", message: validationError };
  }

  const cleanReply = reply.trim();
  const nowIso = new Date().toISOString();

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("reviews")
    .update({
      professional_reply: cleanReply,
      professional_replied_at: nowIso,
    })
    .eq("id", reviewId)
    .eq("professional_id", bundle.professional.id);

  if (error) {
    return {
      status: "error",
      message: "No pudimos guardar tu respuesta. Intenta nuevamente.",
    };
  }

  revalidatePath("/panel/opiniones");
  revalidatePath(`/p/${bundle.professional.slug}`);

  return {
    status: "ok",
    message: "Tu respuesta quedó publicada.",
    data: { reply: cleanReply, repliedAt: nowIso.slice(0, 10) },
  };
}

/**
 * Envía una denuncia de opinión a moderación (NO oculta la opinión ni altera reputación).
 */
export async function reportReviewAction(input: {
  reviewId: string;
  reason: ReviewReportReason;
  comment: string;
}): Promise<ReviewActionResult> {
  const user = await requireUser("/panel/opiniones");

  const errors = validateReviewReport({
    reason: input.reason,
    comment: input.comment,
  });
  const firstError = Object.values(errors).find(Boolean);
  if (firstError) {
    return { status: "error", message: firstError };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("review_reports").insert({
    review_id: input.reviewId,
    reported_by_user_id: user.id,
    reason: input.reason,
    comment: input.comment.trim() || null,
    status: "open",
  });

  if (error) {
    if (error.code === "23505") {
      return {
        status: "error",
        message: "Ya enviaste un reporte para esta opinión. Nuestro equipo lo revisará.",
      };
    }
    return {
      status: "error",
      message: "No pudimos enviar el reporte en este momento.",
    };
  }

  revalidatePath("/panel/opiniones");
  return {
    status: "ok",
    message:
      "Reporte enviado al equipo de moderación. La opinión seguirá visible mientras se revisa.",
  };
}

/**
 * Publica una opinión real validando el token por hash SHA-256 vía RPC `submit_review_by_invite`.
 */
export async function submitReviewByInviteAction(
  rawToken: string,
  submission: ReviewSubmission
): Promise<ReviewActionResult> {
  const parsed = validateReviewSubmission(submission);
  if (!parsed.success) {
    const firstError = Object.values(parsed.errors).find(Boolean);
    return {
      status: "error",
      message: firstError ?? "Revisa los campos del formulario antes de enviar.",
    };
  }

  const trimmedComment = parsed.data.comment.trim();
  if (trimmedComment.length > 0 && trimmedComment.length < 10) {
    return {
      status: "error",
      message:
        "Si escribes un comentario, debe tener al menos 10 caracteres (o puedes dejarlo vacío).",
    };
  }

  const authorPublicName = formatPublicReviewerName(
    parsed.data.publicNameMode,
    parsed.data.clientName
  );
  const tokenHash = sha256Hex(rawToken.trim());
  const abuseHash = await computeAbuseFingerprint();

  const supabase = createPublicSupabaseClient();
  const { error } = await supabase.rpc("submit_review_by_invite", {
    p_token_hash: tokenHash,
    p_author_public_name: authorPublicName,
    p_public_name_mode: parsed.data.publicNameMode,
    p_rating: parsed.data.rating,
    p_comment: trimmedComment || null,
    p_consent_text_version: CONSENT_TEXT_VERSION,
    p_abuse_fingerprint_hash: abuseHash,
  });

  if (error) {
    if (error.code === "23514" || error.code === "P0002") {
      return {
        status: "error",
        message: "Esta invitación ya fue utilizada, venció o no está disponible.",
      };
    }
    return {
      status: "error",
      message: "No pudimos publicar tu opinión en este momento. Intenta nuevamente.",
    };
  }

  return { status: "ok", message: "¡Gracias! Tu opinión quedó publicada." };
}
