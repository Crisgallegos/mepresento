-- =============================================================================
-- 0010_indexes_and_search.sql
-- Índices justificados en claves foráneas y consultas frecuentes, más búsqueda
-- combinada de texto completo en español sin tildes + pg_trgm (Decisión J).
-- Corrección 5: califica `extensions.unaccent` y `extensions.gin_trgm_ops`
-- para que aplique incluso cuando search_path sea solo `public`.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Función y trigger para mantener search_vector en professional_profiles
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_professional_search_vector()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, extensions
AS $$
DECLARE
  v_category_name text := '';
  v_commune_name text := '';
BEGIN
  SELECT name INTO v_category_name FROM public.categories WHERE id = NEW.category_id;
  SELECT name INTO v_commune_name FROM public.communes WHERE id = NEW.commune_id;

  NEW.search_vector :=
    setweight(to_tsvector('spanish', extensions.unaccent(COALESCE(NEW.display_name, ''))), 'A') ||
    setweight(to_tsvector('spanish', extensions.unaccent(COALESCE(v_category_name, '') || ' ' || COALESCE(NEW.headline, ''))), 'B') ||
    setweight(to_tsvector('spanish', extensions.unaccent(COALESCE(v_commune_name, '') || ' ' || COALESCE(NEW.bio, ''))), 'C');

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_professional_search_vector
  BEFORE INSERT OR UPDATE OF display_name, headline, bio, category_id, commune_id
  ON public.professional_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_professional_search_vector();

-- -----------------------------------------------------------------------------
-- 2. Índices de búsqueda del directorio (Decisión J)
-- -----------------------------------------------------------------------------
CREATE INDEX idx_pro_search_vector
  ON public.professional_profiles USING GIN (search_vector);

CREATE INDEX idx_pro_display_name_trgm
  ON public.professional_profiles USING GIN (display_name extensions.gin_trgm_ops);

-- -----------------------------------------------------------------------------
-- 3. Índices del directorio público (filtros + orden por reputación / recientes)
-- -----------------------------------------------------------------------------
CREATE INDEX idx_pro_directory_reputation
  ON public.professional_profiles (reputation_score DESC, reviews_count DESC, created_at DESC)
  WHERE status = 'published' AND deleted_at IS NULL;

CREATE INDEX idx_pro_directory_sponsored
  ON public.professional_profiles (category_id, commune_id)
  WHERE status = 'published' AND is_sponsored = true AND deleted_at IS NULL;

CREATE INDEX idx_pro_category_id ON public.professional_profiles (category_id);
CREATE INDEX idx_pro_commune_id ON public.professional_profiles (commune_id);
CREATE INDEX idx_pro_status ON public.professional_profiles (status);
CREATE INDEX idx_pro_company_id ON public.professional_profiles (company_id) WHERE company_id IS NOT NULL;

-- -----------------------------------------------------------------------------
-- 4. Índices de claves foráneas en tablas hijas y operativas
-- -----------------------------------------------------------------------------
CREATE INDEX idx_communes_region_id ON public.communes (region_id);
CREATE INDEX idx_specialties_category_id ON public.specialties (category_id);
CREATE INDEX idx_pro_specialties_specialty_id ON public.professional_specialties (specialty_id);
CREATE INDEX idx_slug_redirects_professional_id ON public.professional_slug_redirects (professional_id);
CREATE INDEX idx_user_roles_granted_by ON public.user_roles (granted_by) WHERE granted_by IS NOT NULL;

CREATE INDEX idx_services_professional_order
  ON public.services (professional_id, display_order);

CREATE INDEX idx_gallery_professional_order
  ON public.gallery (professional_id, display_order);

-- Invitaciones y opiniones
CREATE INDEX idx_review_invites_professional_status
  ON public.review_invites (professional_id, status, created_at DESC);

CREATE INDEX idx_reviews_professional_visible
  ON public.reviews (professional_id, created_at DESC)
  WHERE status IN ('published', 'under_review');

CREATE INDEX idx_reviews_status_created
  ON public.reviews (status, created_at ASC);

CREATE INDEX idx_review_reports_status_created
  ON public.review_reports (status, created_at ASC);

CREATE INDEX idx_review_reports_review_id
  ON public.review_reports (review_id);

-- Tarjetas NFC
CREATE INDEX idx_nfc_cards_batch_status ON public.nfc_cards (batch_id, status);
CREATE INDEX idx_nfc_cards_professional_id ON public.nfc_cards (professional_id) WHERE professional_id IS NOT NULL;
CREATE INDEX idx_nfc_cards_company_id ON public.nfc_cards (company_id) WHERE company_id IS NOT NULL;
CREATE INDEX idx_nfc_card_events_card_created ON public.nfc_card_events (card_id, created_at DESC);

-- Suscripciones (uq_plan_versions_one_current y uq_subscriptions_one_active_per_pro ya viven en 0007)
CREATE INDEX idx_subscriptions_professional_status
  ON public.subscriptions (professional_id, status);

CREATE INDEX idx_subscriptions_plan_version_id
  ON public.subscriptions (plan_version_id);

-- Empresas
CREATE INDEX idx_company_members_profile_id ON public.company_members (profile_id);

-- Registro de acciones administrativas
CREATE INDEX idx_audit_logs_created_at ON public.admin_audit_logs (created_at DESC);
CREATE INDEX idx_audit_logs_actor_created ON public.admin_audit_logs (actor_user_id, created_at DESC);
CREATE INDEX idx_audit_logs_target ON public.admin_audit_logs (target_type, target_id);

-- Índices en claves foráneas secundarias (evitan escaneos en ON DELETE CASCADE / SET NULL)
CREATE INDEX idx_review_invites_created_by ON public.review_invites (created_by_user_id);
CREATE INDEX idx_reviews_submitter_user_id ON public.reviews (submitter_user_id) WHERE submitter_user_id IS NOT NULL;
CREATE INDEX idx_review_reports_reported_by ON public.review_reports (reported_by_user_id);
CREATE INDEX idx_nfc_batches_created_by ON public.nfc_card_batches (created_by_user_id) WHERE created_by_user_id IS NOT NULL;
CREATE INDEX idx_nfc_cards_replaced_by ON public.nfc_cards (replaced_by_card_id) WHERE replaced_by_card_id IS NOT NULL;
CREATE INDEX idx_nfc_card_events_actor ON public.nfc_card_events (actor_user_id) WHERE actor_user_id IS NOT NULL;
