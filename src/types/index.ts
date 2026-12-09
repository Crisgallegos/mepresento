export interface Region {
  id: string;
  slug: string;
  name: string;
  shortName: string;
}

export interface Commune {
  id: string;
  slug: string;
  name: string;
  regionSlug: string;
  region: string;
}

export interface Specialty {
  id: string;
  slug: string;
  categorySlug: string;
  name: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  pluralName?: string;
  description?: string;
  specialties?: Specialty[];
}

export interface Service {
  id: string;
  professionalId: string;
  title: string;
  description?: string;
  referencePriceClp?: number;
  priceNote?: string;
}

export type GalleryIllustration =
  | "tablero"
  | "iluminacion"
  | "enchufes"
  | "griferia"
  | "calefont"
  | "marca"
  | "catalogo"
  | "carpinteria";

export interface GalleryItem {
  id: string;
  professionalId: string;
  title: string;
  description: string;
  completedAt?: string;
  illustration: GalleryIllustration;
  imageUrl?: string;
  altText?: string;
  isExample?: boolean;
}

export interface Review {
  id: string;
  professionalId: string;
  authorName: string;
  rating: number; // 1 a 5
  comment: string;
  createdAt: string; // ISO YYYY-MM-DD o etiqueta legible
  verifiedByInvitation: boolean;
  professionalReply?: string;
  isExample?: boolean;
}

export interface WorkSample {
  id: string;
  professionalId: string;
  title: string;
}

export type SocialPlatform =
  | "instagram"
  | "facebook"
  | "tiktok"
  | "linkedin"
  | "website";

export interface SocialLink {
  platform: SocialPlatform;
  label: string;
  handle: string;
  url: string;
}

export interface OpeningHoursSlot {
  days: string;
  hours: string;
}

export interface Professional {
  id: string;
  slug: string;
  fullName: string;
  initials: string;
  avatarUrl?: string;
  avatarColorClass: string;
  coverTone?: "brand" | "ocean" | "slate";
  category: Category;
  specialties?: Specialty[];
  commune: Commune;
  city: string;
  headline: string;
  bio: string;
  yearsExperience?: number;
  whatsappPhone: string;
  email?: string;
  openingHours?: OpeningHoursSlot[];
  openingHoursNote?: string;
  socialLinks?: SocialLink[];
  ratingAverage: number;
  reviewsCount: number;
  services: Service[];
  workSamples?: WorkSample[];
  createdAt?: string; // ISO YYYY-MM-DD para ordenar recientes
  isFeatured: boolean;
  /** Modelo de promoción comercial, estrictamente separado de la reputación */
  isSponsored?: boolean;
  isExample?: boolean;
}

export interface ReviewExample {
  review: Review;
  professionalName: string;
  professionalCategory: string;
  communeName: string;
}

export type DirectorySort = "reputacion" | "opiniones" | "recientes" | "nombre";

export interface DirectoryFilters {
  q?: string;
  categoria?: string;
  especialidad?: string;
  region?: string;
  comuna?: string;
  orden: DirectorySort;
  pagina: number;
}

export interface SearchProfessionalsParams {
  q?: string;
  categorySlug?: string;
  specialtySlug?: string;
  regionSlug?: string;
  communeSlug?: string;
  sort?: DirectorySort;
  page?: number;
  pageSize?: number;
}

export interface PaginatedProfessionals {
  items: Professional[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type ReviewInviteStatus = "active" | "used" | "expired" | "revoked";

export interface ReviewInvite {
  token: string;
  status: ReviewInviteStatus;
  expiresAt: string; // ISO YYYY-MM-DD
  maxUses: number;
  usedCount: number;
  professional: Pick<
    Professional,
    "id" | "slug" | "fullName" | "initials" | "avatarColorClass" | "category" | "commune"
  >;
  isExample?: boolean;
}

export type ReviewPublicNameMode = "full" | "initial" | "anonymous";

export interface ReviewSubmission {
  rating: number; // 1 a 5
  comment: string;
  publicNameMode: ReviewPublicNameMode;
  clientName: string;
  consentAccepted: boolean;
}

export interface PlanLimits {
  planName: string;
  maxServices: number;
  maxGalleryImages: number;
  maxImageSizeBytes: number;
  allowedImageTypes: string[];
  allowedImageExtensions: string[];
  maxBioLength: number;
}

export type DayOfWeekKey =
  | "lunes"
  | "martes"
  | "miercoles"
  | "jueves"
  | "viernes"
  | "sabado"
  | "domingo";

export type DayScheduleMode = "open" | "closed" | "unspecified";

export interface WeeklyScheduleDay {
  day: DayOfWeekKey;
  label: string;
  mode: DayScheduleMode;
  openTime: string;
  closeTime: string;
}

export interface PanelGalleryItem {
  id: string;
  professionalId: string;
  title: string;
  description: string;
  altText: string;
  completedAt?: string;
  illustration?: GalleryIllustration;
  previewUrl?: string;
  isExample?: boolean;
}

export interface ProfileCompletenessStep {
  id: "photo" | "bio" | "services" | "gallery" | "whatsapp";
  label: string;
  description: string;
  href: string;
  completed: boolean;
}

export interface ProfileCompletenessResult {
  percentage: number;
  completedCount: number;
  totalCount: number;
  steps: ProfileCompletenessStep[];
}

export interface ProfileFormValues {
  fullName: string;
  avatarUrl: string;
  coverTone: "brand" | "ocean" | "slate";
  coverImageUrl: string;
  headline: string;
  categorySlug: string;
  specialtySlug: string;
  yearsExperience: string;
  regionSlug: string;
  communeSlug: string;
  bio: string;
  whatsappPhone: string;
  email: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  linkedinUrl: string;
  websiteUrl: string;
  schedule: WeeklyScheduleDay[];
  slug: string;
}

export type PanelReviewStatus = "published" | "under_review";

export type ReviewReportReason =
  | "offensive"
  | "not_client"
  | "personal_data"
  | "spam"
  | "other";

export interface PanelReview extends Review {
  status: PanelReviewStatus;
  reportReason?: ReviewReportReason;
  repliedAt?: string;
  reportedByProfessional?: boolean;
}

export interface PanelReviewInvite {
  id: string;
  /** Código visible o prefijo/sufijo seguro */
  demoToken: string;
  /** URL lista para mostrar o copiar */
  demoUrl: string;
  referenceLabel?: string;
  status: ReviewInviteStatus;
  createdAt: string; // ISO YYYY-MM-DD
  expiresAt: string; // ISO YYYY-MM-DD
  isExample?: boolean;
}

export type NfcCardStatus = "pending" | "active" | "blocked" | "replaced";

export interface NfcCard {
  id: string;
  /** Código corto visible (independiente del slug y del UID físico del chip) */
  shortCode: string;
  label: string;
  status: NfcCardStatus;
  linkedAt?: string; // ISO YYYY-MM-DD
  blockedAt?: string;
  replacedByCode?: string;
  isExample?: boolean;
}

export type SubscriptionStatus = "trial" | "active" | "expired" | "canceled";

export interface SubscriptionInfo {
  planId: string;
  planName: string;
  status: SubscriptionStatus;
  renewsOrEndsAt: string; // ISO YYYY-MM-DD
  trialDaysRemaining?: number;
  isExample?: boolean;
}

export interface PlanDefinition {
  id: string;
  name: string;
  tagline: string;
  /** Precio referencial en CLP (hipótesis por validar; puede omitirse si aún no está definido) */
  referenceMonthlyPriceClp?: number;
  available: boolean;
  isCurrent?: boolean;
  limits: {
    maxServices: number;
    maxGalleryImages: number;
  };
  features: string[];
}

export type StatsPeriod = "7d" | "30d" | "90d";

export interface StatsMetricValue {
  current: number;
  previous: number;
}

export interface StatsSeriesPoint {
  label: string;
  profileViews: number;
  whatsappClicks: number;
  cardOrQrScans: number;
}

export interface ProfileStatsSummary {
  period: StatsPeriod;
  periodLabel: string;
  profileViews: StatsMetricValue;
  whatsappClicks: StatsMetricValue;
  cardOrQrScans: StatsMetricValue;
  profileShares: StatsMetricValue;
  series: StatsSeriesPoint[];
  isExample?: boolean;
}

// ============================================================
// ETAPA 6: ADMINISTRACIÓN (/admin)
// ============================================================

export type AdminRole = "super_admin" | "moderator" | "support";

export type AdminPermission =
  | "dashboard:view"
  | "users:view"
  | "users:manage"
  | "professionals:view"
  | "professionals:moderate"
  | "professionals:sponsor"
  | "reviews:view"
  | "reviews:moderate"
  | "categories:view"
  | "categories:manage"
  | "communes:view"
  | "communes:manage"
  | "cards:view"
  | "cards:manage"
  | "cards:batches"
  | "plans:view"
  | "plans:manage"
  | "audit:view";

export interface AdminAccount {
  id: string;
  fullName: string;
  email: string;
  role: AdminRole;
  roleLabel: string;
  permissions: AdminPermission[];
  isExample?: boolean;
}

export type AdminUserStatus = "active" | "suspended" | "pending_confirmation";
export type AdminUserRole = "professional" | "admin";

export interface AdminUserRecord {
  id: string;
  fullName: string;
  email: string;
  role: AdminUserRole;
  status: AdminUserStatus;
  registeredAt: string; // ISO YYYY-MM-DD
  lastActivityAt: string;
  linkedProfileSlug?: string;
  isExample?: boolean;
}

export type AdminProfileStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "hidden"
  | "suspended";

export interface AdminProfessionalRecord {
  id: string;
  slug: string;
  fullName: string;
  categorySlug: string;
  categoryName: string;
  communeSlug: string;
  communeName: string;
  regionName: string;
  status: AdminProfileStatus;
  planName: string;
  completenessPercent: number;
  reviewsCount: number;
  ratingAverage: number;
  isSponsored: boolean;
  createdAt: string;
  bioExcerpt: string;
  isExample?: boolean;
}

export type AdminReviewStatus = "published" | "under_review" | "hidden";

export interface ModerationDecisionEntry {
  id: string;
  decidedAt: string;
  adminName: string;
  action: "keep_published" | "hide" | "restore";
  reason: string;
}

export interface AdminReviewReport {
  id: string;
  reviewId: string;
  professionalId: string;
  professionalName: string;
  professionalSlug: string;
  authorPublicName: string;
  rating: number;
  comment: string;
  reviewCreatedAt: string;
  verifiedByInvitation: boolean;
  professionalReply?: string;
  status: AdminReviewStatus;
  reportReason?: ReviewReportReason;
  reportComment?: string;
  reportedByName?: string;
  reportedAt?: string;
  /** Solo visible en el detalle de una denuncia para moderación */
  maskedInviteToken?: string;
  history: ModerationDecisionEntry[];
  isExample?: boolean;
}

export interface AdminSpecialtyRecord {
  id: string;
  slug: string;
  name: string;
  active: boolean;
  profilesCount: number;
}

export interface AdminCategoryRecord {
  id: string;
  slug: string;
  name: string;
  active: boolean;
  profilesCount: number;
  order: number;
  specialties: AdminSpecialtyRecord[];
  isExample: true;
}

export interface AdminCommuneRecord {
  id: string;
  slug: string;
  name: string;
  regionSlug: string;
  regionName: string;
  active: boolean;
  launchEnabled: boolean;
  profilesCount: number;
  isExample: true;
}

export type AdminCardStatus =
  | "in_inventory"
  | "assigned"
  | "active"
  | "blocked"
  | "replaced";

export interface AdminCardHistoryEntry {
  id: string;
  date: string;
  event: string;
  actor: string;
  note?: string;
}

export interface AdminCardRecord {
  id: string;
  shortCode: string;
  maskedCode: string;
  batchCode: string;
  status: AdminCardStatus;
  professionalName?: string;
  professionalSlug?: string;
  createdAt: string;
  linkedAt?: string;
  blockedAt?: string;
  replacedByCode?: string;
  history: AdminCardHistoryEntry[];
  isExample: true;
}

export type AdminPlanStatus = "draft" | "available" | "archived";

export interface AdminPlanRecord {
  id: string;
  version: number;
  name: string;
  description: string;
  referenceMonthlyPriceClp?: number;
  referenceAnnualPriceClp?: number;
  maxServices: number;
  maxGalleryImages: number;
  maxImageSizeMb: number;
  features: string[];
  status: AdminPlanStatus;
  activeSubscribersCount: number;
  isExample: true;
}

export interface AdminSubscriptionRecord {
  id: string;
  professionalName: string;
  professionalSlug: string;
  planId: string;
  planName: string;
  planVersion: number;
  status: SubscriptionStatus;
  renewsOrEndsAt: string;
  trialDaysRemaining?: number;
  isExample?: boolean;
}

export type AuditActionType =
  | "suspend_user"
  | "reactivate_user"
  | "approve_profile"
  | "hide_profile"
  | "suspend_profile"
  | "restore_profile"
  | "toggle_sponsored"
  | "keep_review"
  | "hide_review"
  | "restore_review"
  | "block_card"
  | "unblock_card"
  | "replace_card"
  | "unlink_card"
  | "register_card_batch"
  | "update_category"
  | "toggle_category"
  | "update_commune"
  | "toggle_commune"
  | "update_plan"
  | "archive_plan";

export interface AuditLogEntry {
  id: string;
  timestamp: string; // ISO YYYY-MM-DD HH:mm
  adminName: string;
  adminRoleLabel: string;
  actionType: AuditActionType;
  actionLabel: string;
  targetType: string;
  targetLabel: string;
  reason: string;
  isDemoSessionEntry?: boolean;
  isExample?: boolean;
}
