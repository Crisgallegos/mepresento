-- =============================================================================
-- supabase/tests/integrity_checks.sql
-- Pruebas de integridad SQL ejecutables sobre una base local de prueba
-- (Supabase CLI / psql). Se ejecuta dentro de una transacción con ROLLBACK
-- para no dejar datos residuales.
--
-- Cómo ejecutar en local (requiere Supabase CLI + Docker):
--   supabase db reset
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/integrity_checks.sql
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Verificar fórmula bayesiana de reputación (m=5, C=4.2) — Etapa 3
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  v_one_five numeric;
  v_ten_high numeric;
  v_zero numeric;
BEGIN
  -- Ejemplo 1: 1 opinión de 5.0 -> (1*5.0 + 5*4.2) / 6 = 26 / 6 = 4.3333
  v_one_five := public.compute_reputation_score(1, 5.0);
  IF v_one_five <> 4.3333 THEN
    RAISE EXCEPTION 'Fallo ejemplo bayesiano 1: esperado 4.3333, obtenido %', v_one_five;
  END IF;

  -- Ejemplo 2: 10 opiniones de 4.8 -> (10*4.8 + 5*4.2) / 15 = 69 / 15 = 4.6000
  v_ten_high := public.compute_reputation_score(10, 4.8);
  IF v_ten_high <> 4.6000 THEN
    RAISE EXCEPTION 'Fallo ejemplo bayesiano 2: esperado 4.6000, obtenido %', v_ten_high;
  END IF;

  -- Ejemplo 3: 0 opiniones -> 0.0000 (aparece después de los evaluados)
  v_zero := public.compute_reputation_score(0, 0.0);
  IF v_zero <> 0.0000 THEN
    RAISE EXCEPTION 'Fallo ejemplo bayesiano 3: esperado 0.0000, obtenido %', v_zero;
  END IF;

  IF NOT (v_ten_high > v_one_five) THEN
    RAISE EXCEPTION 'Fallo orden bayesiano: 10x4.8 debe superar a 1x5.0';
  END IF;
END;
$$;

-- -----------------------------------------------------------------------------
-- 2. Verificar que TODAS las tablas del esquema `public` tienen RLS activado
--    y CERO políticas todavía (Etapa 7A).
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  v_without_rls text;
  v_policy_count integer;
BEGIN
  SELECT string_agg(tablename, ', ')
  INTO v_without_rls
  FROM pg_tables
  WHERE schemaname = 'public'
    AND rowsecurity = false;

  IF v_without_rls IS NOT NULL THEN
    RAISE EXCEPTION 'Tablas sin RLS activado: %', v_without_rls;
  END IF;

  SELECT COUNT(*) INTO v_policy_count
  FROM pg_policies
  WHERE schemaname = 'public';

  IF v_policy_count > 0 THEN
    RAISE EXCEPTION 'Se esperaban 0 políticas RLS en Etapa 7A, se encontraron %', v_policy_count;
  END IF;
END;
$$;

-- -----------------------------------------------------------------------------
-- 3. Pruebas funcionales de integridad de triggers y restricciones
-- -----------------------------------------------------------------------------
DO $$
DECLARE
  v_user_1 uuid := gen_random_uuid();
  v_user_2 uuid := gen_random_uuid();
  v_admin_id uuid := gen_random_uuid();
  v_pro_1 uuid;
  v_pro_2 uuid;
  v_cat_id uuid;
  v_com_id uuid;
  v_invite_active uuid;
  v_invite_expired uuid;
  v_review_id uuid;
  v_batch_id uuid;
  v_card_id uuid;
  v_log_id uuid;
  v_failed boolean;
BEGIN
  INSERT INTO auth.users (id, email) VALUES
    (v_user_1, 'test-pro-1@ejemplo.local'),
    (v_user_2, 'test-pro-2@ejemplo.local'),
    (v_admin_id, 'test-admin@ejemplo.local');

  INSERT INTO public.profiles (id, full_name, account_status) VALUES
    (v_user_1, 'Profesional Prueba Uno', 'active'),
    (v_user_2, 'Profesional Prueba Dos', 'active'),
    (v_admin_id, 'Admin Prueba', 'active');

  INSERT INTO public.user_roles (user_id, role, granted_by) VALUES
    (v_admin_id, 'super_admin', v_admin_id);

  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'electricistas' LIMIT 1;
  SELECT id INTO v_com_id FROM public.communes WHERE slug = 'los-angeles' LIMIT 1;

  -- 3a. Rechazar slug reservado ("admin")
  v_failed := false;
  BEGIN
    INSERT INTO public.professional_profiles (
      user_id, slug, display_name, category_id, commune_id, whatsapp_phone
    ) VALUES (
      v_user_1, 'admin', 'Prueba Reservado', v_cat_id, v_com_id, '+56912345678'
    );
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió insertar el slug reservado "admin".';
  END IF;

  -- Crear dos perfiles válidos
  INSERT INTO public.professional_profiles (
    user_id, slug, display_name, category_id, commune_id, whatsapp_phone, status
  ) VALUES (
    v_user_1, 'juan-perez-prueba', 'Juan Pérez Prueba', v_cat_id, v_com_id, '+56912345678', 'published'
  ) RETURNING id INTO v_pro_1;

  INSERT INTO public.professional_profiles (
    user_id, slug, display_name, category_id, commune_id, whatsapp_phone, status
  ) VALUES (
    v_user_2, 'maria-lopez-prueba', 'María López Prueba', v_cat_id, v_com_id, '+56987654321', 'published'
  ) RETURNING id INTO v_pro_2;

  -- 3b. Rechazar slug duplicado
  v_failed := false;
  BEGIN
    UPDATE public.professional_profiles
    SET slug = 'juan-perez-prueba'
    WHERE id = v_pro_2;
  EXCEPTION WHEN unique_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió duplicar un slug existente.';
  END IF;

  -- 3c. Cambio de slug crea redirección
  UPDATE public.professional_profiles
  SET slug = 'juan-perez-electricista'
  WHERE id = v_pro_1;

  IF NOT EXISTS (
    SELECT 1 FROM public.professional_slug_redirects
    WHERE old_slug = 'juan-perez-prueba' AND professional_id = v_pro_1
  ) THEN
    RAISE EXCEPTION 'Error: no se registró la redirección al cambiar el slug.';
  END IF;

  -- 3d. Calificación fuera de 1..5 rechazada
  v_failed := false;
  BEGIN
    INSERT INTO public.reviews (
      professional_id, author_public_name, rating, comment, consent_text_version
    ) VALUES (
      v_pro_1, 'Cliente Test', 6, 'Comentario válido de prueba con más de diez caracteres.', 'v1-2026'
    );
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió calificación fuera de rango 1..5.';
  END IF;

  -- 3e. Invitación vencida rechazada
  INSERT INTO public.review_invites (
    professional_id, created_by_user_id, token_hash, token_hint, status, expires_at, created_at
  ) VALUES (
    v_pro_1, v_user_1, repeat('a', 64), 'aaaa', 'active', now() - interval '1 hour', now() - interval '15 days'
  ) RETURNING id INTO v_invite_expired;

  v_failed := false;
  BEGIN
    INSERT INTO public.reviews (
      professional_id, invite_id, author_public_name, rating, comment, consent_text_version
    ) VALUES (
      v_pro_1, v_invite_expired, 'Cliente Vencido', 5, 'Intento de usar invitación vencida en pruebas.', 'v1-2026'
    );
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se aceptó una invitación vencida.';
  END IF;

  -- 3f. Invitación de un solo uso se marca usada y rechaza segundo uso
  INSERT INTO public.review_invites (
    professional_id, created_by_user_id, token_hash, token_hint, status, expires_at
  ) VALUES (
    v_pro_1, v_user_1, repeat('b', 64), 'bbbb', 'active', now() + interval '14 days'
  ) RETURNING id INTO v_invite_active;

  INSERT INTO public.reviews (
    professional_id, invite_id, author_public_name, rating, comment, consent_text_version
  ) VALUES (
    v_pro_1, v_invite_active, 'Cliente Real', 5, 'Excelente trabajo eléctrico, puntual y muy ordenado.', 'v1-2026'
  ) RETURNING id INTO v_review_id;

  v_failed := false;
  BEGIN
    INSERT INTO public.reviews (
      professional_id, invite_id, author_public_name, rating, comment, consent_text_version
    ) VALUES (
      v_pro_1, v_invite_active, 'Segundo Intento', 4, 'No debería poder reutilizarse esta invitación.', 'v1-2026'
    );
  EXCEPTION WHEN unique_violation OR check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió reutilizar una invitación ya usada.';
  END IF;

  -- 3g. Inmutabilidad del texto y nota de una opinión
  v_failed := false;
  BEGIN
    UPDATE public.reviews SET comment = 'Texto adulterado' WHERE id = v_review_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió editar el comentario de una opinión.';
  END IF;

  -- 3h. Registro de acciones administrativas no admite UPDATE ni DELETE
  INSERT INTO public.admin_audit_logs (
    actor_user_id, actor_role, action_type, target_type, target_id, target_label, reason
  ) VALUES (
    v_admin_id, 'super_admin', 'approve_profile', 'profile', v_pro_1, 'Juan Pérez Prueba', 'Aprobación de prueba de integridad.'
  ) RETURNING id INTO v_log_id;

  v_failed := false;
  BEGIN
    UPDATE public.admin_audit_logs SET reason = 'Motivo alterado' WHERE id = v_log_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió editar una entrada de admin_audit_logs.';
  END IF;

  v_failed := false;
  BEGIN
    DELETE FROM public.admin_audit_logs WHERE id = v_log_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió eliminar una entrada de admin_audit_logs.';
  END IF;

  -- 3i. Tarjeta NFC: no puede estar activa sin perfil
  INSERT INTO public.nfc_card_batches (batch_code, expected_quantity, created_by_user_id)
  VALUES ('LOTE-TEST-01', 10, v_admin_id)
  RETURNING id INTO v_batch_id;

  v_failed := false;
  BEGIN
    INSERT INTO public.nfc_cards (batch_id, public_code, status, professional_id)
    VALUES (v_batch_id, 'MP-TEST9999', 'active', NULL);
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió tarjeta activa sin perfil asociado.';
  END IF;

  INSERT INTO public.nfc_cards (batch_id, public_code, activation_code_hash, status, professional_id, linked_at)
  VALUES (v_batch_id, 'MP-TEST8888', repeat('c', 64), 'active', v_pro_1, now())
  RETURNING id INTO v_card_id;

  IF v_card_id IS NULL THEN
    RAISE EXCEPTION 'Error al insertar tarjeta NFC válida.';
  END IF;
END;
$$;

ROLLBACK;
