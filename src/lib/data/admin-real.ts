import "server-only";
import { ADMIN_ROLES, requireRole } from "@/lib/auth/session";
import { getRealCatalog } from "@/lib/data/catalog";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  AdminAccount,
  AdminPermission,
  AdminProfessionalRecord,
  AdminReviewReport,
  AdminReviewStatus,
  AdminRole,
  AdminUserRecord,
  AuditActionType,
  AuditLogEntry,
  ReviewReportReason,
} from "@/types";

const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "Superadministrador",
  moderator: "Moderador",
  support: "Soporte",
};

const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  super_admin: [
    "dashboard:view",
    "users:view",
    "users:manage",
    "professionals:view",
    "professionals:moderate",
    "professionals:sponsor",
    "reviews:view",
    "reviews:moderate",
    "categories:view",
    "categories:manage",
    "communes:view",
    "communes:manage",
    "cards:view",
    "cards:manage",
    "cards:batches",
    "plans:view",
    "plans:manage",
    "audit:view",
  ],
  moderator: [
    "dashboard:view",
    "users:view",
    "professionals:view",
    "professionals:moderate",
    "reviews:view",
    "reviews:moderate",
    "audit:view",
  ],
  support: [
    "dashboard:view",
    "users:view",
    "professionals:view",
    "cards:view",
    "cards:manage",
  ],
};

export async function getRealAdminAccount(): Promise<AdminAccount> {
  const user = await requireRole(ADMIN_ROLES, "/admin");
  const primaryRole: AdminRole = user.roles.includes("super_admin")
    ? "super_admin"
    : user.roles.includes("moderator")
      ? "moderator"
      : "support";

  return {
    id: user.id,
    fullName: user.fullName || user.email || "Administrador",
    email: user.email ?? "",
    role: primaryRole,
    roleLabel: ROLE_LABELS[primaryRole],
    permissions: ROLE_PERMISSIONS[primaryRole],
    isExample: false,
  };
}

export async function getRealAdminProfessionals(): Promise<
  AdminProfessionalRecord[]
> {
  await requireRole(ADMIN_ROLES, "/admin/profesionales");
  const supabase = await createServerSupabaseClient();
  const [catalog, proRes] = await Promise.all([
    getRealCatalog(),
    supabase
      .from("professional_profiles")
      .select(
        "id, slug, display_name, category_id, commune_id, status, is_sponsored, rating_average, reviews_count, bio, created_at"
      )
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
  ]);

  const catById = new Map(catalog.categories.map((c) => [c.id, c]));
  const comById = new Map(catalog.communes.map((c) => [c.id, c]));

  return (proRes.data ?? []).map((p) => {
    const cat = catById.get(p.category_id);
    const com = comById.get(p.commune_id);
    return {
      id: p.id,
      slug: p.slug,
      fullName: p.display_name,
      categorySlug: cat?.slug ?? "",
      categoryName: cat?.name ?? "Sin categoría",
      communeSlug: com?.slug ?? "",
      communeName: com?.name ?? "Sin comuna",
      regionName: com?.region ?? "",
      status: p.status as AdminProfessionalRecord["status"],
      planName: "Plan Profesional",
      completenessPercent: p.bio ? 80 : 40,
      reviewsCount: Number(p.reviews_count ?? 0),
      ratingAverage: Number(p.rating_average ?? 0),
      isSponsored: Boolean(p.is_sponsored),
      createdAt: p.created_at?.slice(0, 10) ?? "",
      bioExcerpt: (p.bio ?? "").slice(0, 140),
      isExample: false,
    };
  });
}

export async function getRealAuditLogs(): Promise<AuditLogEntry[]> {
  await requireRole(["super_admin", "moderator"], "/admin/registro");
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("admin_audit_logs")
    .select(
      "id, actor_user_id, actor_role, action_type, target_type, target_label, reason, created_at, profiles(full_name)"
    )
    .order("created_at", { ascending: false })
    .limit(100);

  return (data ?? []).map((row) => {
    const prof = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
    const role = row.actor_role as AdminRole;
    return {
      id: row.id,
      timestamp: row.created_at.slice(0, 16).replace("T", " "),
      adminName: prof?.full_name ?? "Administrador",
      adminRoleLabel: ROLE_LABELS[role] ?? role,
      actionType: row.action_type as AuditActionType,
      actionLabel: row.action_type,
      targetType: row.target_type,
      targetLabel: row.target_label,
      reason: row.reason,
      isExample: false,
    };
  });
}


export async function getRealModerationQueue(): Promise<AdminReviewReport[]> {
  await requireRole(["super_admin", "moderator"], "/admin/opiniones");
  const supabase = await createServerSupabaseClient();

  const { data } = await supabase
    .from("review_reports")
    .select(
      "id, review_id, reason, comment, status, created_at, reviews(id, professional_id, author_public_name, rating, comment, created_at, verified_by_invitation, professional_reply, status, professional_profiles(display_name, slug)), profiles(full_name)"
    )
    .order("created_at", { ascending: true });

  return (data ?? []).flatMap((row) => {
    const rev = Array.isArray(row.reviews) ? row.reviews[0] : row.reviews;
    if (!rev) return [];
    const pro = Array.isArray(rev.professional_profiles)
      ? rev.professional_profiles[0]
      : rev.professional_profiles;
    const reporter = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;

    const mappedStatus: AdminReviewStatus =
      row.status === "open"
        ? "under_review"
        : (rev.status as AdminReviewStatus);

    return [
      {
        id: row.id,
        reviewId: rev.id,
        professionalId: rev.professional_id,
        professionalName: pro?.display_name ?? "Profesional",
        professionalSlug: pro?.slug ?? "",
        authorPublicName: rev.author_public_name,
        rating: rev.rating,
        comment: rev.comment ?? "",
        reviewCreatedAt: rev.created_at?.slice(0, 10) ?? "",
        verifiedByInvitation: Boolean(rev.verified_by_invitation),
        professionalReply: rev.professional_reply ?? undefined,
        status: mappedStatus,
        reportReason: row.reason as ReviewReportReason,
        reportComment: row.comment ?? undefined,
        reportedByName: reporter?.full_name ?? "Profesional",
        reportedAt: row.created_at?.slice(0, 10) ?? "",
        history: [],
        isExample: false,
      },
    ];
  });
}

export async function getRealAdminUsers(): Promise<AdminUserRecord[]> {
  await requireRole(ADMIN_ROLES, "/admin/usuarios");
  const supabase = await createServerSupabaseClient();

  const [profilesRes, rolesRes, prosRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, account_status, created_at, updated_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(200),
    supabase.from("user_roles").select("user_id, role"),
    supabase
      .from("professional_profiles")
      .select("user_id, slug")
      .is("deleted_at", null),
  ]);

  const adminUserIds = new Set((rolesRes.data ?? []).map((r) => r.user_id));
  const slugByUserId = new Map(
    (prosRes.data ?? []).map((p) => [p.user_id, p.slug])
  );

  return (profilesRes.data ?? []).map((p) => ({
    id: p.id,
    fullName: p.full_name,
    email: "Cuenta verificada",
    role: adminUserIds.has(p.id) ? "admin" : "professional",
    status: p.account_status as AdminUserRecord["status"],
    registeredAt: p.created_at?.slice(0, 10) ?? "",
    lastActivityAt: p.updated_at?.slice(0, 10) ?? "",
    linkedProfileSlug: slugByUserId.get(p.id),
    isExample: false,
  }));
}

export async function getRealAdminDashboardData() {
  await requireRole(ADMIN_ROLES, "/admin");
  const supabase = await createServerSupabaseClient();

  const [profilesRes, prosRes, reportsRes, cardsRes, subsRes, auditLogs] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("account_status")
        .is("deleted_at", null),
      supabase
        .from("professional_profiles")
        .select("status")
        .is("deleted_at", null),
      supabase.from("review_reports").select("status").eq("status", "open"),
      supabase.from("nfc_cards").select("status"),
      supabase
        .from("subscriptions")
        .select("status, trial_ends_at")
        .eq("status", "trial"),
      getRealAuditLogs().catch(() => []),
    ]);

  const profiles = profilesRes.data ?? [];
  const pros = prosRes.data ?? [];
  const cards = cardsRes.data ?? [];
  const subs = subsRes.data ?? [];
  const tenDaysFromNow = Date.now() + 10 * 86400000;

  return {
    pendingModerationCount: (reportsRes.data ?? []).length,
    pendingProfilesCount: pros.filter((p) => p.status === "pending_review")
      .length,
    unassignedOrBlockedCardsCount: cards.filter(
      (c) => c.status === "in_inventory" || c.status === "blocked"
    ).length,
    expiringSubscriptionsCount: subs.filter(
      (s) =>
        s.trial_ends_at && new Date(s.trial_ends_at).getTime() <= tenDaysFromNow
    ).length,
    usersByStatus: {
      active: profiles.filter((u) => u.account_status === "active").length,
      suspended: profiles.filter((u) => u.account_status === "suspended")
        .length,
      pending: profiles.filter(
        (u) => u.account_status === "pending_confirmation"
      ).length,
    },
    profilesByStatus: {
      published: pros.filter((p) => p.status === "published").length,
      pending: pros.filter((p) => p.status === "pending_review").length,
      draft: pros.filter((p) => p.status === "draft").length,
      hiddenOrSuspended: pros.filter(
        (p) => p.status === "hidden" || p.status === "suspended"
      ).length,
    },
    cardsByStatus: {
      active: cards.filter((c) => c.status === "active").length,
      inInventory: cards.filter((c) => c.status === "in_inventory").length,
      assigned: cards.filter((c) => c.status === "assigned").length,
      blockedOrReplaced: cards.filter(
        (c) => c.status === "blocked" || c.status === "replaced"
      ).length,
    },
    monthlyReviews: [] as Array<{ month: string; count: number }>,
    recentAuditLogs: auditLogs.slice(0, 5),
  };
}
