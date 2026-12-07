import {
  DEMO_ADMIN_PRESET,
  DEMO_ADMIN_ROLE,
  type DemoAdminPreset,
  type DemoAdminRole,
} from "@/lib/config/demo";
import {
  MOCK_ADMIN_ACCOUNTS,
  MOCK_ADMIN_CARDS,
  MOCK_ADMIN_CATEGORIES,
  MOCK_ADMIN_COMMUNES,
  MOCK_ADMIN_MONTHLY_REVIEWS,
  MOCK_ADMIN_PLANS,
  MOCK_ADMIN_PROFESSIONALS,
  MOCK_ADMIN_REVIEWS,
  MOCK_ADMIN_SUBSCRIPTIONS,
  MOCK_ADMIN_USERS,
  MOCK_AUDIT_LOGS,
} from "@/lib/mock/admin";
import type {
  AdminAccount,
  AdminCardRecord,
  AdminCardStatus,
  AdminCategoryRecord,
  AdminCommuneRecord,
  AdminPermission,
  AdminPlanRecord,
  AdminProfessionalRecord,
  AdminProfileStatus,
  AdminReviewReport,
  AdminSubscriptionRecord,
  AdminUserRecord,
  AdminUserRole,
  AdminUserStatus,
  AuditActionType,
  AuditLogEntry,
} from "@/types";

/**
 * IMPORTANTE DE SEGURIDAD:
 * Este acceso devuelve un administrador de ejemplo para la fase de interfaces.
 * Ocultar controles en la interfaz con `hasAdminPermission` NO es seguridad:
 * la autorización real se aplicará en el servidor (Server Actions / Route Handlers)
 * y en políticas RLS de Supabase.
 */
export function getCurrentAdmin(
  role: DemoAdminRole = DEMO_ADMIN_ROLE
): AdminAccount {
  return MOCK_ADMIN_ACCOUNTS[role];
}

export function hasAdminPermission(
  admin: AdminAccount,
  permission: AdminPermission
): boolean {
  return admin.permissions.includes(permission);
}

export function getAdminUsers(
  preset: DemoAdminPreset = DEMO_ADMIN_PRESET
): AdminUserRecord[] {
  return preset === "empty" ? [] : MOCK_ADMIN_USERS;
}

export function searchAdminUsers(params: {
  q?: string;
  role?: AdminUserRole | "";
  status?: AdminUserStatus | "";
  page?: number;
  pageSize?: number;
  preset?: DemoAdminPreset;
}) {
  const all = getAdminUsers(params.preset);
  const query = params.q?.trim().toLowerCase() ?? "";

  const filtered = all.filter((user) => {
    if (params.role && user.role !== params.role) return false;
    if (params.status && user.status !== params.status) return false;
    if (query) {
      const match =
        user.fullName.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query);
      if (!match) return false;
    }
    return true;
  });

  const pageSize = params.pageSize ?? 8;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, params.page ?? 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
  };
}

export function getAdminProfessionals(
  preset: DemoAdminPreset = DEMO_ADMIN_PRESET
): AdminProfessionalRecord[] {
  return preset === "empty" ? [] : MOCK_ADMIN_PROFESSIONALS;
}

export function searchAdminProfessionals(params: {
  q?: string;
  status?: AdminProfileStatus | "";
  category?: string;
  commune?: string;
  plan?: string;
  preset?: DemoAdminPreset;
}): AdminProfessionalRecord[] {
  const all = getAdminProfessionals(params.preset);
  const query = params.q?.trim().toLowerCase() ?? "";

  return all.filter((pro) => {
    if (params.status && pro.status !== params.status) return false;
    if (params.category && pro.categorySlug !== params.category) return false;
    if (params.commune && pro.communeSlug !== params.commune) return false;
    if (params.plan && pro.planName !== params.plan) return false;
    if (query) {
      const match =
        pro.fullName.toLowerCase().includes(query) ||
        pro.categoryName.toLowerCase().includes(query) ||
        pro.communeName.toLowerCase().includes(query);
      if (!match) return false;
    }
    return true;
  });
}

export function getModerationQueue(
  preset: DemoAdminPreset = DEMO_ADMIN_PRESET
): AdminReviewReport[] {
  if (preset === "empty") return [];
  // Prioridad por antigüedad de denuncia (más antigua primero) para las pendientes
  return [...MOCK_ADMIN_REVIEWS].sort((a, b) => {
    if (a.status === "under_review" && b.status !== "under_review") return -1;
    if (a.status !== "under_review" && b.status === "under_review") return 1;
    return (a.reportedAt ?? a.reviewCreatedAt).localeCompare(
      b.reportedAt ?? b.reviewCreatedAt
    );
  });
}

export function getAdminCategories(
  preset: DemoAdminPreset = DEMO_ADMIN_PRESET
): AdminCategoryRecord[] {
  return preset === "empty"
    ? []
    : [...MOCK_ADMIN_CATEGORIES].sort((a, b) => a.order - b.order);
}

export function getAdminCommunes(
  preset: DemoAdminPreset = DEMO_ADMIN_PRESET
): AdminCommuneRecord[] {
  return preset === "empty" ? [] : MOCK_ADMIN_COMMUNES;
}

export function getAdminCards(
  preset: DemoAdminPreset = DEMO_ADMIN_PRESET
): AdminCardRecord[] {
  return preset === "empty" ? [] : MOCK_ADMIN_CARDS;
}

export function searchAdminCards(params: {
  q?: string;
  status?: AdminCardStatus | "";
  batch?: string;
  preset?: DemoAdminPreset;
}): AdminCardRecord[] {
  const all = getAdminCards(params.preset);
  const query = params.q?.trim().toLowerCase() ?? "";

  return all.filter((card) => {
    if (params.status && card.status !== params.status) return false;
    if (params.batch && card.batchCode !== params.batch) return false;
    if (query) {
      const match =
        card.shortCode.toLowerCase().includes(query) ||
        card.batchCode.toLowerCase().includes(query) ||
        (card.professionalName?.toLowerCase().includes(query) ?? false);
      if (!match) return false;
    }
    return true;
  });
}

export function getAdminPlans(
  preset: DemoAdminPreset = DEMO_ADMIN_PRESET
): AdminPlanRecord[] {
  return preset === "empty" ? [] : MOCK_ADMIN_PLANS;
}

export function getAdminSubscriptions(
  preset: DemoAdminPreset = DEMO_ADMIN_PRESET
): AdminSubscriptionRecord[] {
  return preset === "empty" ? [] : MOCK_ADMIN_SUBSCRIPTIONS;
}

export function getAuditLogs(
  preset: DemoAdminPreset = DEMO_ADMIN_PRESET
): AuditLogEntry[] {
  return preset === "empty" ? [] : MOCK_AUDIT_LOGS;
}

export function searchAuditLogs(params: {
  q?: string;
  admin?: string;
  actionType?: AuditActionType | "";
  date?: string;
  page?: number;
  pageSize?: number;
  preset?: DemoAdminPreset;
}) {
  const all = getAuditLogs(params.preset);
  const query = params.q?.trim().toLowerCase() ?? "";

  const filtered = all.filter((entry) => {
    if (params.admin && entry.adminName !== params.admin) return false;
    if (params.actionType && entry.actionType !== params.actionType)
      return false;
    if (params.date && !entry.timestamp.startsWith(params.date)) return false;
    if (query) {
      const match =
        entry.targetLabel.toLowerCase().includes(query) ||
        entry.reason.toLowerCase().includes(query) ||
        entry.actionLabel.toLowerCase().includes(query);
      if (!match) return false;
    }
    return true;
  });

  const pageSize = params.pageSize ?? 8;
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(1, params.page ?? 1), totalPages);
  const start = (page - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page,
    pageSize,
    totalPages,
  };
}

export function getAdminDashboardData(
  preset: DemoAdminPreset = DEMO_ADMIN_PRESET
) {
  const users = getAdminUsers(preset);
  const professionals = getAdminProfessionals(preset);
  const reviews = getModerationQueue(preset);
  const cards = getAdminCards(preset);
  const subscriptions = getAdminSubscriptions(preset);
  const auditLogs = getAuditLogs(preset);

  return {
    pendingModerationCount: reviews.filter((r) => r.status === "under_review")
      .length,
    pendingProfilesCount: professionals.filter(
      (p) => p.status === "pending_review"
    ).length,
    unassignedOrBlockedCardsCount: cards.filter(
      (c) => c.status === "in_inventory" || c.status === "blocked"
    ).length,
    expiringSubscriptionsCount: subscriptions.filter(
      (s) =>
        s.status === "trial" &&
        s.trialDaysRemaining !== undefined &&
        s.trialDaysRemaining <= 10
    ).length,
    usersByStatus: {
      active: users.filter((u) => u.status === "active").length,
      suspended: users.filter((u) => u.status === "suspended").length,
      pending: users.filter((u) => u.status === "pending_confirmation").length,
    },
    profilesByStatus: {
      published: professionals.filter((p) => p.status === "published").length,
      pending: professionals.filter((p) => p.status === "pending_review")
        .length,
      draft: professionals.filter((p) => p.status === "draft").length,
      hiddenOrSuspended: professionals.filter(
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
    monthlyReviews: preset === "empty" ? [] : MOCK_ADMIN_MONTHLY_REVIEWS,
    recentAuditLogs: auditLogs.slice(0, 5),
  };
}

