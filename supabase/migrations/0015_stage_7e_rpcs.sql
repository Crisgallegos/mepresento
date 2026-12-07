-- =============================================================================
-- 0015_stage_7e_rpcs.sql (Etapa 7E-1) — REVISAR Y APLICAR MANUALMENTE
-- Automatizaciones y funciones RPC seguras para la conexión real a Supabase:
--   1. Trigger de suscripción trial automática (90 días desde plan_versions) al
--      crear un perfil en `public.professional_profiles`.
--   2. RPC `resolve_nfc_card(p_public_code)` para `/t/[codigo]` sin abrir `nfc_cards`.
--   3. RPC `record_profile_metric(p_professional_id, p_metric_type)` sin PII.
--   4. RPCs `get_review_invite_by_hash` y `submit_review_by_invite` para `/opinar/[token]`.
--   5. RPC `request_account_deletion()` para baja de cuenta con 30 días de gracia.
--   6. Funciones de mantenimiento para tareas programadas (`pg_cron` / Edge Function):
--      `expire_overdue_trials()` y `purge_expired_privacy_data()`.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Suscripción de prueba automática (90 días) al crear el perfil profesional
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_initial_trial_subscription()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_plan_version_id uuid;
  v_trial_days integer;
  v_ends_at timestamptz;
BEGIN
  -- Si ya tiene suscripción activa o de prueba, no duplicar
  IF EXISTS (
    SELECT 1
    FROM public.subscriptions s
    WHERE s.professional_id = NEW.id
      AND s.status IN ('trial', 'active')
  ) THEN
    RETURN NEW;
  END IF;

  SELECT pv.id, pv.trial_days
  INTO v_plan_version_id, v_trial_days
  FROM public.plan_versions pv
  JOIN public.plans p ON p.id = pv.plan_id
  WHERE p.status = 'available'
    AND pv.is_current_version = true
  ORDER BY p.display_order ASC, pv.version DESC
  LIMIT 1;

  IF v_plan_version_id IS NULL THEN
    RETURN NEW;
  END IF;

  v_trial_days := GREATEST(COALESCE(v_trial_days, 90), 1);
  v_ends_at := now() + make_interval(days => v_trial_days);

  INSERT INTO public.subscriptions (
    professional_id,
    plan_version_id,
    status,
    started_at,
    trial_ends_at,
    current_period_ends_at
  ) VALUES (
    NEW.id,
    v_plan_version_id,
    'trial',
    now(),
    v_ends_at,
    v_ends_at
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_create_initial_trial_subscription ON public.professional_profiles;
CREATE TRIGGER trg_create_initial_trial_subscription
  AFTER INSERT ON public.professional_profiles
  FOR EACH ROW EXECUTE FUNCTION public.create_initial_trial_subscription();

-- -----------------------------------------------------------------------------
-- 1b. Hacer SECURITY DEFINER los triggers internos de professional_profiles
-- para que `authenticated` pueda crear/editar su perfil sin otorgarle
-- INSERT/DELETE directo sobre `professional_slug_redirects` ni acceso directo a `extensions`.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_professional_slug_rules()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.reserved_slugs WHERE slug = NEW.slug) THEN
    RAISE EXCEPTION 'El slug "%" está reservado por el sistema.', NEW.slug
      USING ERRCODE = 'check_violation';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.professional_slug_redirects
    WHERE old_slug = NEW.slug
      AND professional_id <> NEW.id
  ) THEN
    RAISE EXCEPTION 'El slug "%" está reservado por una redirección activa de otro perfil.', NEW.slug
      USING ERRCODE = 'unique_violation';
  END IF;

  DELETE FROM public.professional_slug_redirects
  WHERE old_slug = NEW.slug
    AND professional_id = NEW.id;

  IF TG_OP = 'UPDATE' AND OLD.slug IS DISTINCT FROM NEW.slug THEN
    INSERT INTO public.professional_slug_redirects (old_slug, professional_id)
    VALUES (OLD.slug, NEW.id)
    ON CONFLICT (old_slug) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_professional_search_vector()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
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

REVOKE ALL ON FUNCTION public.enforce_professional_slug_rules() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.update_professional_search_vector() FROM PUBLIC;

-- -----------------------------------------------------------------------------
-- 2. Resolver tarjeta NFC pública (/t/[codigo]) sin abrir `nfc_cards` a `anon`
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.resolve_nfc_card(p_public_code text)
RETURNS TABLE (
  card_status text,
  professional_slug text,
  professional_id uuid
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    c.status AS card_status,
    CASE
      WHEN c.status = 'active' AND pp.status = 'published' AND pp.deleted_at IS NULL
        THEN pp.slug
      ELSE NULL
    END AS professional_slug,
    CASE
      WHEN c.status = 'active' AND pp.status = 'published' AND pp.deleted_at IS NULL
        THEN pp.id
      ELSE NULL
    END AS professional_id
  FROM public.nfc_cards c
  LEFT JOIN public.professional_profiles pp ON pp.id = c.professional_id
  WHERE c.public_code = upper(btrim(COALESCE(p_public_code, '')))
  LIMIT 1;
$$;

-- -----------------------------------------------------------------------------
-- 3. Registrar métrica agregada diaria (sin IPs, cookies ni datos personales)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.record_profile_metric(
  p_professional_id uuid,
  p_metric_type text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_metric_type NOT IN ('profile_view', 'whatsapp_click', 'card_or_qr_scan', 'profile_share') THEN
    RETURN;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.professional_profiles pp
    WHERE pp.id = p_professional_id
      AND pp.status = 'published'
      AND pp.deleted_at IS NULL
  ) THEN
    RETURN;
  END IF;

  INSERT INTO public.profile_daily_metrics (
    professional_id, metric_date, metric_type, count
  ) VALUES (
    p_professional_id, CURRENT_DATE, p_metric_type, 1
  )
  ON CONFLICT (professional_id, metric_date, metric_type)
  DO UPDATE SET count = public.profile_daily_metrics.count + 1;
END;
$$;

-- -----------------------------------------------------------------------------
-- 4. Validar invitación y publicar opinión por token hash (/opinar/[token])
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_review_invite_by_hash(p_token_hash text)
RETURNS TABLE (
  invite_id uuid,
  invite_status text,
  expires_at timestamptz,
  professional_id uuid,
  professional_slug text,
  professional_name text,
  category_name text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    ri.id AS invite_id,
    CASE
      WHEN ri.status = 'active' AND ri.expires_at <= now() THEN 'expired'
      ELSE ri.status
    END AS invite_status,
    ri.expires_at,
    pp.id AS professional_id,
    pp.slug AS professional_slug,
    pp.display_name AS professional_name,
    c.name AS category_name
  FROM public.review_invites ri
  JOIN public.professional_profiles pp ON pp.id = ri.professional_id
  JOIN public.categories c ON c.id = pp.category_id
  WHERE ri.token_hash = lower(btrim(COALESCE(p_token_hash, '')))
    AND pp.status = 'published'
    AND pp.deleted_at IS NULL
  LIMIT 1;
$$;

CREATE OR REPLACE FUNCTION public.submit_review_by_invite(
  p_token_hash text,
  p_author_public_name text,
  p_public_name_mode text,
  p_rating smallint,
  p_comment text,
  p_consent_text_version text,
  p_abuse_fingerprint_hash text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_invite RECORD;
  v_review_id uuid;
  v_clean_comment text;
BEGIN
  SELECT ri.id, ri.professional_id, ri.status, ri.expires_at
  INTO v_invite
  FROM public.review_invites ri
  JOIN public.professional_profiles pp ON pp.id = ri.professional_id
  WHERE ri.token_hash = lower(btrim(COALESCE(p_token_hash, '')))
    AND pp.status = 'published'
    AND pp.deleted_at IS NULL
  FOR UPDATE OF ri;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invitación no encontrada o perfil no disponible.'
      USING ERRCODE = 'no_data_found';
  END IF;

  IF v_invite.status <> 'active' OR v_invite.expires_at <= now() THEN
    RAISE EXCEPTION 'Esta invitación ya fue utilizada o venció.'
      USING ERRCODE = 'check_violation';
  END IF;

  v_clean_comment := NULLIF(btrim(COALESCE(p_comment, '')), '');

  INSERT INTO public.reviews (
    professional_id,
    invite_id,
    submitter_user_id,
    author_public_name,
    public_name_mode,
    rating,
    comment,
    verified_by_invitation,
    consent_accepted_at,
    consent_text_version,
    abuse_fingerprint_hash,
    abuse_fingerprint_expires_at,
    status
  ) VALUES (
    v_invite.professional_id,
    v_invite.id,
    auth.uid(),
    btrim(p_author_public_name),
    p_public_name_mode,
    p_rating,
    v_clean_comment,
    true,
    now(),
    btrim(p_consent_text_version),
    p_abuse_fingerprint_hash,
    CASE WHEN p_abuse_fingerprint_hash IS NOT NULL THEN now() + interval '30 days' ELSE NULL END,
    'published'
  )
  RETURNING id INTO v_review_id;

  RETURN v_review_id;
END;
$$;

-- -----------------------------------------------------------------------------
-- 5. Baja de cuenta solicitada por el usuario (marca deleted_at; 30 días gracia)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.request_account_deletion()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid uuid := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Debes iniciar sesión para solicitar la baja de tu cuenta.'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  UPDATE public.professional_profiles
  SET deleted_at = now(), status = 'hidden'
  WHERE user_id = v_uid
    AND deleted_at IS NULL;

  UPDATE public.profiles
  SET deleted_at = now()
  WHERE id = v_uid
    AND deleted_at IS NULL;
END;
$$;

-- -----------------------------------------------------------------------------
-- 6. Funciones de mantenimiento para tareas programadas (pg_cron / Edge Function)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.expire_overdue_trials()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_updated integer;
BEGIN
  UPDATE public.subscriptions
  SET status = 'expired'
  WHERE status = 'trial'
    AND (
      (trial_ends_at IS NOT NULL AND trial_ends_at <= now())
      OR (current_period_ends_at IS NOT NULL AND current_period_ends_at <= now())
    );

  GET DIAGNOSTICS v_updated = ROW_COUNT;
  RETURN v_updated;
END;
$$;

CREATE OR REPLACE FUNCTION public.purge_expired_privacy_data()
RETURNS TABLE (cleared_fingerprints integer, purged_profiles integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_cleared integer;
  v_purged integer;
BEGIN
  UPDATE public.reviews
  SET abuse_fingerprint_hash = NULL,
      abuse_fingerprint_expires_at = NULL
  WHERE abuse_fingerprint_hash IS NOT NULL
    AND abuse_fingerprint_expires_at IS NOT NULL
    AND abuse_fingerprint_expires_at <= now();
  GET DIAGNOSTICS v_cleared = ROW_COUNT;

  -- Elimina perfiles con más de 30 días de gracia (excepto actores de auditoría)
  DELETE FROM public.profiles p
  WHERE p.deleted_at IS NOT NULL
    AND p.deleted_at <= now() - interval '30 days'
    AND NOT EXISTS (
      SELECT 1 FROM public.admin_audit_logs a WHERE a.actor_user_id = p.id
    );
  GET DIAGNOSTICS v_purged = ROW_COUNT;

  RETURN QUERY SELECT v_cleared, v_purged;
END;
$$;

-- -----------------------------------------------------------------------------
-- 7. Permisos estrictos de ejecución sobre funciones
-- -----------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.create_initial_trial_subscription() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.resolve_nfc_card(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.record_profile_metric(uuid, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_review_invite_by_hash(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_review_by_invite(text, text, text, smallint, text, text, text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.request_account_deletion() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.expire_overdue_trials() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.purge_expired_privacy_data() FROM PUBLIC;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.create_initial_trial_subscription() FROM anon';
    EXECUTE 'REVOKE ALL ON FUNCTION public.request_account_deletion() FROM anon';
    EXECUTE 'REVOKE ALL ON FUNCTION public.expire_overdue_trials() FROM anon';
    EXECUTE 'REVOKE ALL ON FUNCTION public.purge_expired_privacy_data() FROM anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.resolve_nfc_card(text) TO anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.record_profile_metric(uuid, text) TO anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.get_review_invite_by_hash(text) TO anon';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.submit_review_by_invite(text, text, text, smallint, text, text, text) TO anon';
  END IF;

  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.create_initial_trial_subscription() FROM authenticated';
    EXECUTE 'REVOKE ALL ON FUNCTION public.expire_overdue_trials() FROM authenticated';
    EXECUTE 'REVOKE ALL ON FUNCTION public.purge_expired_privacy_data() FROM authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.resolve_nfc_card(text) TO authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.record_profile_metric(uuid, text) TO authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.get_review_invite_by_hash(text) TO authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.submit_review_by_invite(text, text, text, smallint, text, text, text) TO authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.request_account_deletion() TO authenticated';
  END IF;
END;
$$;
