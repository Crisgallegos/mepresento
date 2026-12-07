-- =============================================================================
-- 0013_rls_policies.sql (Etapa 7C) — REVISAR Y APLICAR MANUALMENTE
-- Políticas de Row Level Security (RLS) para las 25 tablas de `public`.
-- Reglas clave:
--   - `anon` nunca tiene permisos de escritura en ninguna tabla.
--   - `user_roles` tiene 0 políticas de escritura: ningún usuario autenticado
--     (ni siquiera un super_admin desde la app) puede escribir en `user_roles`.
--   - `(select auth.uid())` para evaluación única por consulta (rendimiento).
--   - Helpers SECURITY DEFINER con `search_path = ''` para evitar recursión RLS.
--   - `companies` y `company_members` permanecen cerradas (0 políticas) hasta su etapa.
-- =============================================================================

-- =============================================================================
-- 0. Funciones auxiliares de autorización (SECURITY DEFINER, sin recursión RLS)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.has_admin_role(p_roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = (select auth.uid())
      AND ur.role = ANY(p_roles)
  );
$$;

COMMENT ON FUNCTION public.has_admin_role(text[]) IS
  'Verifica en public.user_roles si el usuario autenticado tiene alguno de los roles indicados.';

CREATE OR REPLACE FUNCTION public.is_own_professional(p_professional_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.professional_profiles pp
    WHERE pp.id = p_professional_id
      AND pp.user_id = (select auth.uid())
      AND pp.deleted_at IS NULL
  );
$$;

CREATE OR REPLACE FUNCTION public.is_published_professional(p_professional_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.professional_profiles pp
    WHERE pp.id = p_professional_id
      AND pp.status = 'published'
      AND pp.deleted_at IS NULL
  );
$$;

REVOKE ALL ON FUNCTION public.has_admin_role(text[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_own_professional(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_published_professional(uuid) FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.has_admin_role(text[]) TO anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.is_own_professional(uuid) TO anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.is_published_professional(uuid) TO anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.has_admin_role(text[]) TO authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.is_own_professional(uuid) TO authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.is_published_professional(uuid) TO authenticated';
  END IF;
END;
$$;

-- =============================================================================
-- 0b. Resguardos de columnas administrativas (complemento a RLS)
-- =============================================================================

-- Impide que un profesional (no admin) manipule campos internos de su perfil
-- SECURITY INVOKER para que `current_user` refleje el rol real del llamador ('authenticated')
CREATE OR REPLACE FUNCTION public.protect_professional_profile_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user = 'authenticated'
     AND pg_trigger_depth() = 1
     AND NOT public.has_admin_role(ARRAY['super_admin', 'moderator']) THEN
    IF NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.is_sponsored IS DISTINCT FROM OLD.is_sponsored
       OR NEW.rating_average IS DISTINCT FROM OLD.rating_average
       OR NEW.reviews_count IS DISTINCT FROM OLD.reviews_count
       OR NEW.reputation_score IS DISTINCT FROM OLD.reputation_score
       OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at THEN
      RAISE EXCEPTION 'No tienes permisos para modificar campos administrativos o de reputación del perfil.'
        USING ERRCODE = 'insufficient_privilege';
    END IF;

    -- El profesional no puede autopublicarse ni quitarse una suspensión
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      IF OLD.status = 'suspended' OR NEW.status IN ('published', 'suspended') THEN
        RAISE EXCEPTION 'El cambio de estado del perfil requiere revisión administrativa.'
          USING ERRCODE = 'insufficient_privilege';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_professional_profile_admin_fields ON public.professional_profiles;
CREATE TRIGGER trg_protect_professional_profile_admin_fields
  BEFORE UPDATE ON public.professional_profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_professional_profile_admin_fields();

-- Impide que el profesional dueño oculte una opinión o altere metadatos al responder
-- SECURITY INVOKER para que `current_user` refleje el rol real del llamador ('authenticated')
CREATE OR REPLACE FUNCTION public.protect_review_owner_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user = 'authenticated'
     AND pg_trigger_depth() = 1
     AND NOT public.has_admin_role(ARRAY['super_admin', 'moderator']) THEN
    IF NEW.status IS DISTINCT FROM OLD.status
       OR NEW.submitter_user_id IS DISTINCT FROM OLD.submitter_user_id
       OR NEW.abuse_fingerprint_hash IS DISTINCT FROM OLD.abuse_fingerprint_hash
       OR NEW.abuse_fingerprint_expires_at IS DISTINCT FROM OLD.abuse_fingerprint_expires_at THEN
      RAISE EXCEPTION 'Solo moderación puede cambiar el estado o los metadatos de una opinión.'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_review_owner_update ON public.reviews;
CREATE TRIGGER trg_protect_review_owner_update
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.protect_review_owner_update();

REVOKE ALL ON FUNCTION public.protect_professional_profile_admin_fields() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.protect_review_owner_update() FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.protect_professional_profile_admin_fields() FROM anon';
    EXECUTE 'REVOKE ALL ON FUNCTION public.protect_review_owner_update() FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.protect_professional_profile_admin_fields() FROM authenticated';
    EXECUTE 'REVOKE ALL ON FUNCTION public.protect_review_owner_update() FROM authenticated';
  END IF;
END;
$$;

-- =============================================================================
-- 1. Geografía y catálogo (0002): regions, communes, categories, specialties, reserved_slugs
-- =============================================================================

-- regions
CREATE POLICY regions_select_public ON public.regions
  FOR SELECT TO anon, authenticated
  USING (is_active = true OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support']));

CREATE POLICY regions_admin_write ON public.regions
  FOR ALL TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- communes
CREATE POLICY communes_select_public ON public.communes
  FOR SELECT TO anon, authenticated
  USING (is_active = true OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support']));

CREATE POLICY communes_admin_write ON public.communes
  FOR ALL TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- categories
CREATE POLICY categories_select_public ON public.categories
  FOR SELECT TO anon, authenticated
  USING (is_active = true OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support']));

CREATE POLICY categories_admin_write ON public.categories
  FOR ALL TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- specialties
CREATE POLICY specialties_select_public ON public.specialties
  FOR SELECT TO anon, authenticated
  USING (is_active = true OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support']));

CREATE POLICY specialties_admin_write ON public.specialties
  FOR ALL TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- reserved_slugs (lectura pública para validar disponibilidad de slug)
CREATE POLICY reserved_slugs_select_public ON public.reserved_slugs
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY reserved_slugs_admin_write ON public.reserved_slugs
  FOR ALL TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- =============================================================================
-- 2. Cuentas, roles y perfiles profesionales (0003)
-- =============================================================================

-- profiles
CREATE POLICY profiles_select_own_or_admin ON public.profiles
  FOR SELECT TO authenticated
  USING (
    id = (select auth.uid())
    OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support'])
  );

-- El usuario solo puede editar su propio full_name (0003 ya bloquea account_status y deleted_at)
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (select auth.uid()) AND deleted_at IS NULL)
  WITH CHECK (id = (select auth.uid()) AND deleted_at IS NULL);

-- super_admin puede gestionar cuentas desde panel (p. ej. suspender vía servidor)
CREATE POLICY profiles_update_super_admin ON public.profiles
  FOR UPDATE TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- user_roles: SOLO LECTURA. 0 políticas de INSERT/UPDATE/DELETE para anon/authenticated.
CREATE POLICY user_roles_select_own_or_super_admin ON public.user_roles
  FOR SELECT TO authenticated
  USING (
    user_id = (select auth.uid())
    OR public.has_admin_role(ARRAY['super_admin'])
  );

-- professional_profiles
CREATE POLICY professional_profiles_select_public ON public.professional_profiles
  FOR SELECT TO anon, authenticated
  USING (
    (status = 'published' AND deleted_at IS NULL)
    OR user_id = (select auth.uid())
    OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support'])
  );

CREATE POLICY professional_profiles_insert_own ON public.professional_profiles
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND status IN ('draft', 'pending_review')
    AND is_sponsored = false
    AND rating_average = 0.00
    AND reviews_count = 0
    AND reputation_score = 0.0000
    AND deleted_at IS NULL
  );

CREATE POLICY professional_profiles_update_own_or_admin ON public.professional_profiles
  FOR UPDATE TO authenticated
  USING (
    (user_id = (select auth.uid()) AND deleted_at IS NULL)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator'])
  )
  WITH CHECK (
    (user_id = (select auth.uid()) AND deleted_at IS NULL)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator'])
  );

-- professional_specialties
CREATE POLICY professional_specialties_select ON public.professional_specialties
  FOR SELECT TO anon, authenticated
  USING (
    public.is_published_professional(professional_id)
    OR public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support'])
  );

CREATE POLICY professional_specialties_manage_own ON public.professional_specialties
  FOR ALL TO authenticated
  USING (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin'])
  )
  WITH CHECK (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin'])
  );

-- professional_slug_redirects (solo lectura pública para redirección 301; lo escribe el trigger de 0003)
CREATE POLICY professional_slug_redirects_select ON public.professional_slug_redirects
  FOR SELECT TO anon, authenticated
  USING (
    public.is_published_professional(professional_id)
    OR public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support'])
  );

-- =============================================================================
-- 3. Servicios y galería (0004)
-- =============================================================================

-- services
CREATE POLICY services_select ON public.services
  FOR SELECT TO anon, authenticated
  USING (
    public.is_published_professional(professional_id)
    OR public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support'])
  );

CREATE POLICY services_manage_own ON public.services
  FOR ALL TO authenticated
  USING (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin'])
  )
  WITH CHECK (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin'])
  );

-- gallery
CREATE POLICY gallery_select ON public.gallery
  FOR SELECT TO anon, authenticated
  USING (
    public.is_published_professional(professional_id)
    OR public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support'])
  );

CREATE POLICY gallery_manage_own ON public.gallery
  FOR ALL TO authenticated
  USING (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin'])
  )
  WITH CHECK (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin'])
  );

-- =============================================================================
-- 4. Invitaciones, opiniones y denuncias (0005)
-- =============================================================================

-- review_invites: nunca accesible a anon (protege token_hash y client_reference)
CREATE POLICY review_invites_select_own_or_admin ON public.review_invites
  FOR SELECT TO authenticated
  USING (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator'])
  );

CREATE POLICY review_invites_insert_own ON public.review_invites
  FOR INSERT TO authenticated
  WITH CHECK (
    public.is_own_professional(professional_id)
    AND created_by_user_id = (select auth.uid())
    AND status = 'active'
  );

CREATE POLICY review_invites_update_own_or_admin ON public.review_invites
  FOR UPDATE TO authenticated
  USING (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator'])
  )
  WITH CHECK (
    (public.is_own_professional(professional_id) AND status = 'revoked')
    OR public.has_admin_role(ARRAY['super_admin', 'moderator'])
  );

-- reviews: lectura pública solo de 'published'/'under_review' de perfiles publicados.
-- Sin política INSERT para anon/authenticated (las opiniones se insertan solo vía servidor/RPC en 7E).
CREATE POLICY reviews_select_public_or_authorized ON public.reviews
  FOR SELECT TO anon, authenticated
  USING (
    (status IN ('published', 'under_review') AND public.is_published_professional(professional_id))
    OR public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator'])
  );

-- El dueño solo puede responder (trigger protect_review_owner_update impide tocar status);
-- super_admin/moderator pueden cambiar status.
CREATE POLICY reviews_update_owner_or_moderator ON public.reviews
  FOR UPDATE TO authenticated
  USING (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator'])
  )
  WITH CHECK (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'moderator'])
  );

-- review_reports
CREATE POLICY review_reports_select_own_or_moderator ON public.review_reports
  FOR SELECT TO authenticated
  USING (
    reported_by_user_id = (select auth.uid())
    OR public.has_admin_role(ARRAY['super_admin', 'moderator'])
  );

CREATE POLICY review_reports_insert_owner ON public.review_reports
  FOR INSERT TO authenticated
  WITH CHECK (
    reported_by_user_id = (select auth.uid())
    AND status = 'open'
    AND EXISTS (
      SELECT 1
      FROM public.reviews r
      WHERE r.id = review_id
        AND public.is_own_professional(r.professional_id)
    )
  );

CREATE POLICY review_reports_update_moderator ON public.review_reports
  FOR UPDATE TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'moderator']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'moderator']));

-- =============================================================================
-- 5. Tarjetas NFC (0006): cerradas a anon (la ruta /t/[code] usará RPC en 7E)
-- =============================================================================

-- nfc_card_batches
CREATE POLICY nfc_card_batches_admin_all ON public.nfc_card_batches
  FOR ALL TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'support']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'support']));

-- nfc_cards
CREATE POLICY nfc_cards_select_own_or_admin ON public.nfc_cards
  FOR SELECT TO authenticated
  USING (
    (professional_id IS NOT NULL AND public.is_own_professional(professional_id))
    OR public.has_admin_role(ARRAY['super_admin', 'support'])
  );

CREATE POLICY nfc_cards_admin_write ON public.nfc_cards
  FOR ALL TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'support']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'support']));

-- nfc_card_events (solo lectura/inserción para admin; UPDATE/DELETE/TRUNCATE bloqueados en 0006)
CREATE POLICY nfc_card_events_select_own_or_admin ON public.nfc_card_events
  FOR SELECT TO authenticated
  USING (
    public.has_admin_role(ARRAY['super_admin', 'support'])
    OR EXISTS (
      SELECT 1
      FROM public.nfc_cards c
      WHERE c.id = card_id
        AND c.professional_id IS NOT NULL
        AND public.is_own_professional(c.professional_id)
    )
  );

CREATE POLICY nfc_card_events_insert_admin ON public.nfc_card_events
  FOR INSERT TO authenticated
  WITH CHECK (public.has_admin_role(ARRAY['super_admin', 'support']));

-- =============================================================================
-- 6. Planes y suscripciones (0007)
-- =============================================================================

-- plans
CREATE POLICY plans_select_public ON public.plans
  FOR SELECT TO anon, authenticated
  USING (
    status = 'available'
    OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support'])
  );

CREATE POLICY plans_admin_write ON public.plans
  FOR ALL TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- plan_versions
CREATE POLICY plan_versions_select_public ON public.plan_versions
  FOR SELECT TO anon, authenticated
  USING (
    (
      is_current_version = true
      AND EXISTS (
        SELECT 1 FROM public.plans p
        WHERE p.id = plan_id AND p.status = 'available'
      )
    )
    OR public.has_admin_role(ARRAY['super_admin', 'moderator', 'support'])
    OR EXISTS (
      SELECT 1 FROM public.subscriptions s
      WHERE s.plan_version_id = plan_versions.id
        AND public.is_own_professional(s.professional_id)
    )
  );

CREATE POLICY plan_versions_admin_write ON public.plan_versions
  FOR ALL TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin']))
  WITH CHECK (public.has_admin_role(ARRAY['super_admin']));

-- subscriptions: solo lectura para dueño y admins; escritura solo vía servidor/webhook (7E)
CREATE POLICY subscriptions_select_own_or_admin ON public.subscriptions
  FOR SELECT TO authenticated
  USING (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'support'])
  );

-- =============================================================================
-- 7. Empresas futuras (0008): companies y company_members
-- 0 políticas intencionalmente (denegado por defecto hasta construir el módulo).
-- =============================================================================

-- =============================================================================
-- 8. Auditoría y métricas agregadas (0009)
-- =============================================================================

-- admin_audit_logs (UPDATE/DELETE/TRUNCATE ya bloqueados en 0009)
CREATE POLICY admin_audit_logs_select_admin ON public.admin_audit_logs
  FOR SELECT TO authenticated
  USING (public.has_admin_role(ARRAY['super_admin', 'moderator']));

CREATE POLICY admin_audit_logs_insert_admin ON public.admin_audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (
    actor_user_id = (select auth.uid())
    AND public.has_admin_role(ARRAY['super_admin', 'moderator', 'support'])
  );

-- profile_daily_metrics: solo lectura para dueño y admins; incrementos vía servidor/RPC (7E)
CREATE POLICY profile_daily_metrics_select_own_or_admin ON public.profile_daily_metrics
  FOR SELECT TO authenticated
  USING (
    public.is_own_professional(professional_id)
    OR public.has_admin_role(ARRAY['super_admin', 'support'])
  );

-- =============================================================================
-- 9. Privilegios mínimos a nivel de tabla (GRANT) para `anon` y `authenticated`
-- PostgreSQL evalúa GRANT antes que las políticas RLS. Se otorgan únicamente
-- los privilegios mínimos necesarios (principio de menor privilegio).
-- =============================================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'GRANT USAGE ON SCHEMA public TO anon';
    EXECUTE 'GRANT SELECT ON
      public.regions,
      public.communes,
      public.categories,
      public.specialties,
      public.reserved_slugs,
      public.plans,
      public.plan_versions,
      public.professional_profiles,
      public.professional_specialties,
      public.professional_slug_redirects,
      public.services,
      public.gallery,
      public.reviews
      TO anon';
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'GRANT USAGE ON SCHEMA public TO authenticated';

    -- Solo lectura (0 escritura incluso a nivel de GRANT: doble blindaje en user_roles)
    EXECUTE 'GRANT SELECT ON
      public.user_roles,
      public.professional_slug_redirects,
      public.subscriptions,
      public.profile_daily_metrics
      TO authenticated';

    -- Solo lectura + inserción (tablas inmutables)
    EXECUTE 'GRANT SELECT, INSERT ON
      public.admin_audit_logs,
      public.nfc_card_events
      TO authenticated';

    -- profiles: lectura y solo UPDATE sobre full_name (0003 revoca account_status y deleted_at)
    EXECUTE 'GRANT SELECT, UPDATE (full_name) ON public.profiles TO authenticated';

    -- reviews: lectura y actualización (respuesta del dueño / estado por moderador; sin INSERT directo)
    EXECUTE 'GRANT SELECT, UPDATE ON public.reviews TO authenticated';

    -- Entidades con creación y actualización controladas por RLS
    EXECUTE 'GRANT SELECT, INSERT, UPDATE ON
      public.professional_profiles,
      public.review_invites,
      public.review_reports
      TO authenticated';

    -- Entidades con CRUD controlado por RLS (dueño o super_admin/support)
    EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON
      public.regions,
      public.communes,
      public.categories,
      public.specialties,
      public.reserved_slugs,
      public.professional_specialties,
      public.services,
      public.gallery,
      public.nfc_card_batches,
      public.nfc_cards,
      public.plans,
      public.plan_versions
      TO authenticated';
  END IF;
END;
$$;
