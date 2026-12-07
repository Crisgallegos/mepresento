# Modelo de datos — mepresento (PostgreSQL / Supabase)

Este documento describe el modelo relacional versionado en `supabase/migrations/0001` a `0010`, sus reglas de integridad en base de datos y la trazabilidad completa frente a `src/types/index.ts` y todas las pantallas construidas en las Etapas 0 a 6.

> **Seguridad (Etapa 7A):** Todas las **25 tablas** del esquema `public` tienen `ROW LEVEL SECURITY` activado dentro de la misma migración que las crea, sin políticas todavía (deniega todo acceso externo por defecto hasta la Etapa 7C).

---

## 1. Diagrama entidad-relación

```mermaid
erDiagram
    auth_users ||--|| profiles : "1:1 (ON DELETE CASCADE)"
    profiles ||--o| professional_profiles : "1:1"
    regions ||--o{ communes : "1:N"
    categories ||--o{ specialties : "1:N"
    categories ||--o{ professional_profiles : "1:N"
    communes ||--o{ professional_profiles : "1:N"
    professional_profiles ||--o{ professional_specialties : "N:M"
    specialties ||--o{ professional_specialties : "N:M"
    professional_profiles ||--o{ professional_slug_redirects : "1:N"
    professional_profiles ||--o{ services : "1:N"
    professional_profiles ||--o{ gallery : "1:N"
    professional_profiles ||--o{ review_invites : "1:N"
    professional_profiles ||--o{ reviews : "1:N"
    review_invites ||--o| reviews : "1:0..1"
    reviews ||--o{ review_reports : "1:N"
    nfc_card_batches ||--o{ nfc_cards : "1:N"
    professional_profiles ||--o{ nfc_cards : "1:N"
    nfc_cards ||--o{ nfc_card_events : "1:N"
    plans ||--o{ plan_versions : "1:N"
    plan_versions ||--o{ subscriptions : "1:N"
    professional_profiles ||--o{ subscriptions : "1:N"
    companies ||--o{ company_members : "1:N"
    profiles ||--o{ company_members : "1:N"
    companies ||--o{ professional_profiles : "0..1:N"
    companies ||--o{ nfc_cards : "0..1:N"
    profiles ||--o{ admin_audit_logs : "actor"
    professional_profiles ||--o{ profile_daily_metrics : "1:N"
```

---

## 2. Resumen de tablas y reglas clave

| Migración | Tabla | Propósito y reglas principales |
|---|---|---|
| `0002` | `regions` | 16 regiones de Chile con `cut_code` oficial (SUBDERE/INE) y `slug` único. |
| `0002` | `communes` | Comunas de Chile con `cut_code`, `region_id` (`ON DELETE RESTRICT`) y bandera `launch_enabled` (Los Ángeles habilitada al inicio). |
| `0002` | `categories` | Rubros del directorio (`/profesionales/[categoria]`); `ON DELETE RESTRICT` y trigger que impide cambiar `slug` si hay perfiles en uso. |
| `0002` | `specialties` | Especialidades por categoría (`UNIQUE(category_id, slug)`). |
| `0002` | `reserved_slugs` | Palabras reservadas del sistema verificadas por trigger en `professional_profiles`. |
| `0003` | `profiles` | Extensión 1:1 de `auth.users(id)` con `full_name` y `account_status` (protegido contra edición directa por `authenticated`). No duplica correo, contraseña ni roles. |
| `0003` | `user_roles` | Roles administrativos (`super_admin`, `moderator`, `support`) separados de `profiles` para impedir escalada de privilegios; sin fila = profesional estándar. |
| `0003` | `professional_profiles` | Perfil público (`/p/[slug]`), contacto WhatsApp, `social_links`, `weekly_schedule`, `status` (`draft`, `pending_review`, `published`, `hidden`, `suspended`), `is_sponsored`, agregados de reputación y `search_vector`. |
| `0003` | `professional_specialties` | Relación N:M entre perfil y especialidades. |
| `0003` | `professional_slug_redirects` | Historial de slugs antiguos para responder con redirección 301 sin romper QR ni tarjetas NFC. |
| `0004` | `services` | Servicios publicados con `reference_price_clp` entero opcional y `display_order`. |
| `0004` | `gallery` | Rutas de Storage, título/descripción opcionales, `alt_text` obligatorio y `display_order`. |
| `0005` | `review_invites` | Invitaciones de un solo uso con `token_hash` (SHA-256, nunca en claro), `token_hint`, `expires_at` y `status` (coherente 1:1 con `reviews.invite_id UNIQUE`). |
| `0005` | `reviews` | Opiniones inmutables en calificación/texto (`comment` opcional; si existe, 10–800 chars), consentimiento versionado, respuesta del profesional y sincronización bayesiana con bloqueo `FOR UPDATE` (cuenta `published` y `under_review`; solo `hidden` se excluye). |
| `0005` | `review_reports` | Denuncias de opiniones (`UNIQUE(review_id, reported_by_user_id)`). Denunciar NO cambia `reviews.status` ni el promedio. |
| `0006` | `nfc_card_batches` | Lotes de fabricación de tarjetas NFC. |
| `0006` | `nfc_cards` | Código corto público (`public_code` sin `0/O/1/I/L`), `activation_code_hash` (SHA-256), `chip_uid_internal` (solo interno), `status` y relación 0..N por perfil. |
| `0006` | `nfc_card_events` | Bitácora inmutable (*append-only*) de eventos por tarjeta; bloquea `UPDATE`, `DELETE` y `TRUNCATE`. |
| `0007` | `plans` | Identidad del plan comercial (`draft`, `available`, `archived`). |
| `0007` | `plan_versions` | Versiones inmutables en límites y precios referenciales CLP (máximo 1 `is_current_version = true` por plan), `trial_days` y `features`. |
| `0007` | `subscriptions` | Suscripción asociada a `plan_version_id` (máximo 1 `'trial'` o `'active'` por profesional), triggers en `services` y `gallery` que validan límites en BD, y referencias neutras para Mercado Pago. |
| `0008` | `companies` | Base futuro-segura para organizaciones/empresas. |
| `0008` | `company_members` | Relación N:M entre `companies` y `profiles`. |
| `0009` | `admin_audit_logs` | Registro inmutable (*append-only*) de acciones sensibles con motivo obligatorio; bloquea `UPDATE` y `DELETE` con trigger + `REVOKE`. |
| `0009` | `profile_daily_metrics` | Contadores diarios agregados (`profile_view`, `whatsapp_click`, `card_or_qr_scan`, `profile_share`) sin datos personales de visitantes. |

---

## 3. Tabla de trazabilidad: tipos y pantallas vs. modelo de datos

### 3.1 Por tipo de `src/types/index.ts`

| Tipo en `src/types/index.ts` | Tabla(s) y columnas en PostgreSQL |
|---|---|
| `Region` | `regions` (`id`, `slug`, `name`, `short_name`) |
| `Commune` | `communes` (`id`, `slug`, `name`, `region_id` → `regions.slug`, `regions.name`) |
| `Category` / `Specialty` | `categories` (`id`, `slug`, `name`, `plural_name`, `description`) y `specialties` (`id`, `category_id`, `slug`, `name`) |
| `Professional` | `professional_profiles` + joins a `categories`, `communes`, `regions`, `professional_specialties`, `services` |
| `Service` | `services` (`id`, `professional_id`, `title`, `description`, `reference_price_clp`, `price_note`, `display_order`) |
| `GalleryItem` / `PanelGalleryItem` | `gallery` (`id`, `professional_id`, `storage_path`, `title`, `description`, `alt_text`, `completed_at`, `display_order`) |
| `Review` / `PanelReview` | `reviews` (`id`, `professional_id`, `author_public_name`, `rating`, `comment`, `created_at`, `verified_by_invitation`, `professional_reply`, `status`) |
| `ReviewInvite` / `PanelReviewInvite` | `review_invites` (`id`, `token_hash`, `token_hint`, `reference_label`, `status`, `expires_at`, `max_uses`, `used_count`, `created_at`) |
| `ReviewSubmission` | `reviews` (`rating`, `comment`, `public_name_mode`, `author_public_name`, `consent_accepted_at`, `consent_text_version`) |
| `PlanLimits` / `PlanDefinition` / `AdminPlanRecord` | `plans` (`id`, `code`, `status`) + `plan_versions` (`version`, `name`, `description`, `reference_monthly_price_clp`, `reference_annual_price_clp`, `max_services`, `max_gallery_images`, `max_image_size_bytes`, `allowed_image_types`, `max_bio_length`, `trial_days`, `features`) |
| `SubscriptionInfo` / `AdminSubscriptionRecord` | `subscriptions` (`id`, `professional_id`, `plan_version_id`, `status`, `trial_ends_at`, `current_period_ends_at`) |
| `NfcCard` / `AdminCardRecord` | `nfc_cards` + `nfc_card_batches` + `nfc_card_events` |
| `ProfileStatsSummary` | `profile_daily_metrics` (`professional_id`, `metric_date`, `metric_type`, `count`) |
| `AdminAccount` / `AdminUserRecord` | `profiles` (`id`, `full_name`, `account_role`, `account_status`, `created_at`) + `auth.users` (`email`, `last_sign_in_at`) |
| `AdminProfessionalRecord` | `professional_profiles` + `subscriptions` + `categories` + `communes` |
| `AdminReviewReport` | `reviews` + `review_reports` + `review_invites.token_hint` + `admin_audit_logs` |
| `AdminCategoryRecord` / `AdminCommuneRecord` | `categories` / `specialties` / `communes` + conteo agregado de `professional_profiles` |
| `AuditLogEntry` | `admin_audit_logs` (`id`, `created_at`, `actor_user_id`, `actor_role`, `action_type`, `target_type`, `target_id`, `target_label`, `reason`, `metadata`) |

### 3.2 Por pantalla de la aplicación

| Pantalla / Ruta | Tablas que la alimentan |
|---|---|
| Landing (`/`) | `professional_profiles` (destacados publicados), `categories`, `communes`, `reviews` |
| Perfil público (`/p/[slug]`) | `professional_profiles`, `professional_slug_redirects` (301 si slug antiguo), `categories`, `communes`, `regions`, `services`, `gallery`, `reviews` (`status = 'published'`) |
| Directorio (`/profesionales`, `/profesionales/[categoria]`) | `professional_profiles` (`search_vector`, `reputation_score`, `is_sponsored`), `categories`, `specialties`, `professional_specialties`, `regions`, `communes` |
| Opinión por invitación (`/opinar/[token]`) | `review_invites` (búsqueda por `token_hash`), `professional_profiles`, `reviews` (inserción) |
| Auth (`/login`, `/registro`, `/recuperar`) | `auth.users` (Supabase Auth) + `profiles` |
| Panel Inicio (`/panel`) | `professional_profiles`, `services` (conteo), `gallery` (conteo), `plan_versions` |
| Panel Perfil (`/panel/perfil`) | `professional_profiles`, `professional_specialties`, `professional_slug_redirects`, `reserved_slugs`, `categories`, `specialties`, `regions`, `communes` |
| Panel Servicios y Galería (`/panel/servicios`, `/panel/galeria`) | `services`, `gallery`, `plan_versions` (límites) |
| Panel Opiniones (`/panel/opiniones`) | `reviews`, `review_invites`, `review_reports` |
| Panel Tarjetas (`/panel/tarjetas`) | `nfc_cards`, `nfc_card_events`, `professional_profiles.slug` (para QR) |
| Panel Estadísticas (`/panel/estadisticas`) | `profile_daily_metrics` |
| Panel Suscripción (`/panel/suscripcion`) | `subscriptions`, `plans`, `plan_versions`, `services`/`gallery` (uso) |
| Panel Configuración (`/panel/configuracion`) | `auth.users`, `profiles`, `professional_profiles` |
| Admin (`/admin/*`) | Todas las tablas según módulo + `admin_audit_logs` |

---

## 4. Discrepancias identificadas y recomendaciones

### Campos presentes en la interfaz (`src/types/`) sin columna directa en BD (y por qué)
1. **`isExample` / `isDemoSessionEntry` / `demoToken` / `demoUrl`:** exclusivos de la fase de demostración. *Recomendación:* se eliminan al conectar Supabase en la Etapa 7B/8.
2. **`initials` y `avatarColorClass`:** puramente visuales/derivados de `display_name` (o de un hash determinístico del `id`). *Recomendación:* calcularlos en frontend sin guardarlos en BD.
3. **`GalleryItem.illustration` y `Professional.workSamples`:** placeholders SVG de la fase mock. *Recomendación:* reemplazados por `gallery.storage_path` (Supabase Storage).
4. **`Professional.city`:** en Chile la unidad administrativa real del directorio es la comuna (`communes.name`); el campo `city` fue útil en mock pero redundante. *Recomendación:* mostrar `communes.name` y `regions.short_name`.
5. **`AdminAccount.permissions`:** la matriz de permisos por rol (`super_admin`, `moderator`, `support`) se deriva de `profiles.account_role` en código de servidor y políticas RLS (no necesita tabla propia en MVP).

### Columnas/tablas del modelo aún sin pantalla (y por qué existen)
1. **`companies` y `company_members` (+ `company_id`):** requeridas por Decisión K para soportar empresas en el futuro sin migrar ni rehacer tablas existentes.
2. **`nfc_cards.chip_uid_internal`:** dato interno opcional de fabricación/soporte; nunca se expone en pantallas públicas.
3. **`subscriptions.external_provider`, `external_subscription_id`, `external_customer_id`:** preparación neutra para Mercado Pago (Decisión H) sin integrar pagos todavía.
4. **`reviews.abuse_fingerprint_hash` y `abuse_fingerprint_expires_at`:** control antiabuso sin IP en claro (Decisión D).
5. **`regions.cut_code` y `communes.cut_code`:** códigos oficiales SUBDERE/INE para interoperabilidad y consistencia geográfica en Chile.
6. **`profiles.deleted_at` y `professional_profiles.deleted_at`:** soporte de borrado lógico con ventana de gracia (30 días) antes de purga definitiva.
