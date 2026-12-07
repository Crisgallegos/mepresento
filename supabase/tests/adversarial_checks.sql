-- =============================================================================
-- supabase/tests/adversarial_checks.sql
-- Pruebas adversarias que verifican todas las correcciones de la Etapa 7A:
--   1. Reputación incluye 'published' y 'under_review'; solo 'hidden' se excluye.
--   2. Comentario opcional (NULL válido; < 10 chars rechazado).
--   3. Denuncias únicas por (review_id, reported_by_user_id).
--   4. TRUNCATE bloqueado en admin_audit_logs y nfc_card_events; UPDATE/DELETE
--      bloqueados en nfc_card_events.
--   5. public_code rechaza letra ambigua 'L'; gallery.completed_at rechaza mes 13.
--   6. Planes: una sola versión vigente, inmutabilidad de límites/precios,
--      una sola suscripción 'trial'/'active' por profesional.
--   7. Enforcement en BD de límites de servicios y galería (sin suscripción y tope).
--
-- Cómo ejecutar en local (requiere Supabase CLI + Docker):
--   supabase db reset
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/adversarial_checks.sql
-- =============================================================================

BEGIN;

DO $$
DECLARE
  v_user_1 uuid := gen_random_uuid();
  v_admin_id uuid := gen_random_uuid();
  v_pro_1 uuid;
  v_cat_id uuid;
  v_com_id uuid;
  v_review_1 uuid;
  v_review_2 uuid;
  v_plan_id uuid;
  v_pv_id uuid;
  v_batch_id uuid;
  v_card_id uuid;
  v_event_id uuid;
  v_count integer;
  v_failed boolean;
  i integer;
BEGIN
  -- Preparación base
  INSERT INTO auth.users (id, email) VALUES
    (v_user_1, 'adv-pro@ejemplo.local'),
    (v_admin_id, 'adv-admin@ejemplo.local');

  INSERT INTO public.profiles (id, full_name, account_status) VALUES
    (v_user_1, 'Profesional Adversario', 'active'),
    (v_admin_id, 'Admin Adversario', 'active');

  INSERT INTO public.user_roles (user_id, role, granted_by)
  VALUES (v_admin_id, 'super_admin', v_admin_id);

  SELECT id INTO v_cat_id FROM public.categories WHERE slug = 'electricistas' LIMIT 1;
  SELECT id INTO v_com_id FROM public.communes WHERE slug = 'los-angeles' LIMIT 1;

  INSERT INTO public.professional_profiles (
    user_id, slug, display_name, category_id, commune_id, whatsapp_phone, status
  ) VALUES (
    v_user_1, 'adv-pro-prueba', 'Profesional Adversario', v_cat_id, v_com_id, '+56911112222', 'published'
  ) RETURNING id INTO v_pro_1;

  -- ---------------------------------------------------------------------------
  -- 1. Comentario NULL permitido; comentario corto (<10 chars) rechazado
  -- ---------------------------------------------------------------------------
  INSERT INTO public.reviews (
    professional_id, author_public_name, rating, comment, consent_text_version
  ) VALUES (
    v_pro_1, 'Sin Comentario', 5, NULL, 'v1-2026'
  ) RETURNING id INTO v_review_1;

  v_failed := false;
  BEGIN
    INSERT INTO public.reviews (
      professional_id, author_public_name, rating, comment, consent_text_version
    ) VALUES (
      v_pro_1, 'Muy Corto', 4, 'Bien', 'v1-2026'
    );
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se aceptó un comentario no nulo de menos de 10 caracteres.';
  END IF;

  -- ---------------------------------------------------------------------------
  -- 2. Reputación incluye 'published' y 'under_review'; excluye 'hidden'
  -- ---------------------------------------------------------------------------
  INSERT INTO public.reviews (
    professional_id, author_public_name, rating, comment, consent_text_version
  ) VALUES (
    v_pro_1, 'Cliente Dos', 3, 'Trabajo aceptable pero con retraso en la entrega.', 'v1-2026'
  ) RETURNING id INTO v_review_2;

  -- Pasar a 'under_review' NO debe restar del conteo
  UPDATE public.reviews SET status = 'under_review' WHERE id = v_review_2;
  SELECT reviews_count INTO v_count FROM public.professional_profiles WHERE id = v_pro_1;
  IF v_count <> 2 THEN
    RAISE EXCEPTION 'Error: under_review no debe excluirse del conteo (esperado 2, obtenido %).', v_count;
  END IF;

  -- Pasar a 'hidden' SÍ debe excluir del conteo
  UPDATE public.reviews SET status = 'hidden' WHERE id = v_review_2;
  SELECT reviews_count INTO v_count FROM public.professional_profiles WHERE id = v_pro_1;
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'Error: hidden debe excluirse del conteo (esperado 1, obtenido %).', v_count;
  END IF;

  -- ---------------------------------------------------------------------------
  -- 3. Denuncias duplicadas por (review_id, reported_by_user_id) rechazadas
  -- ---------------------------------------------------------------------------
  INSERT INTO public.review_reports (review_id, reported_by_user_id, reason)
  VALUES (v_review_1, v_user_1, 'spam');

  v_failed := false;
  BEGIN
    INSERT INTO public.review_reports (review_id, reported_by_user_id, reason)
    VALUES (v_review_1, v_user_1, 'offensive');
  EXCEPTION WHEN unique_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió denunciar dos veces la misma opinión por el mismo usuario.';
  END IF;

  -- ---------------------------------------------------------------------------
  -- 4. TRUNCATE bloqueado en admin_audit_logs y nfc_card_events
  -- ---------------------------------------------------------------------------
  v_failed := false;
  BEGIN
    TRUNCATE TABLE public.admin_audit_logs;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió TRUNCATE en admin_audit_logs.';
  END IF;

  INSERT INTO public.nfc_card_batches (batch_code, expected_quantity, created_by_user_id)
  VALUES ('LOTE-ADV-01', 5, v_admin_id)
  RETURNING id INTO v_batch_id;

  -- public_code con 'L' debe rechazarse
  v_failed := false;
  BEGIN
    INSERT INTO public.nfc_cards (batch_id, public_code, status)
    VALUES (v_batch_id, 'MP-7K4L9Q88', 'in_inventory');
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: public_code aceptó la letra ambigua L.';
  END IF;

  INSERT INTO public.nfc_cards (batch_id, public_code, status)
  VALUES (v_batch_id, 'MP-7K4X9Q88', 'in_inventory')
  RETURNING id INTO v_card_id;

  INSERT INTO public.nfc_card_events (card_id, event_type, actor_user_id, note)
  VALUES (v_card_id, 'created', v_admin_id, 'Evento inicial de prueba')
  RETURNING id INTO v_event_id;

  v_failed := false;
  BEGIN
    UPDATE public.nfc_card_events SET note = 'Alterado' WHERE id = v_event_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió UPDATE en nfc_card_events.';
  END IF;

  v_failed := false;
  BEGIN
    DELETE FROM public.nfc_card_events WHERE id = v_event_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió DELETE en nfc_card_events.';
  END IF;

  v_failed := false;
  BEGIN
    TRUNCATE TABLE public.nfc_card_events;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió TRUNCATE en nfc_card_events.';
  END IF;

  -- ---------------------------------------------------------------------------
  -- 5. Planes: versión única vigente, inmutabilidad y suscripción única activa
  -- ---------------------------------------------------------------------------
  SELECT id INTO v_plan_id FROM public.plans WHERE code = 'basico' LIMIT 1;
  SELECT id INTO v_pv_id FROM public.plan_versions WHERE plan_id = v_plan_id AND is_current_version = true LIMIT 1;

  -- No se puede crear otra versión vigente simultánea
  v_failed := false;
  BEGIN
    INSERT INTO public.plan_versions (
      plan_id, version, name, description, reference_monthly_price_clp,
      max_services, max_gallery_images, max_image_size_bytes, is_current_version
    ) VALUES (
      v_plan_id, 99, 'Duplicada', 'Versión vigente duplicada', 3990, 6, 6, 5242880, true
    );
  EXCEPTION WHEN unique_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitieron dos plan_versions vigentes para el mismo plan.';
  END IF;

  -- No se puede alterar precio o límite de una versión existente
  v_failed := false;
  BEGIN
    UPDATE public.plan_versions SET max_services = 99 WHERE id = v_pv_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió modificar max_services en una plan_version existente.';
  END IF;

  -- ---------------------------------------------------------------------------
  -- 6. Límites de servicios y galería en BD (sin suscripción, vencida por fecha y al tope)
  -- ---------------------------------------------------------------------------
  -- Sin suscripción vigente debe rechazar insertar servicio
  v_failed := false;
  BEGIN
    INSERT INTO public.services (professional_id, title)
    VALUES (v_pro_1, 'Servicio sin suscripción');
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió insertar un servicio sin suscripción vigente.';
  END IF;

  -- Prueba vencida por fecha (trial_ends_at < now()) con status = 'trial' debe rechazarse
  INSERT INTO public.subscriptions (
    professional_id, plan_version_id, status, started_at, trial_ends_at, current_period_ends_at
  ) VALUES (
    v_pro_1,
    v_pv_id,
    'trial',
    now() - interval '95 days',
    now() - interval '5 days',
    now() + interval '5 days'
  );

  v_failed := false;
  BEGIN
    INSERT INTO public.services (professional_id, title)
    VALUES (v_pro_1, 'Servicio con prueba vencida');
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió insertar un servicio con trial_ends_at vencido y status=trial.';
  END IF;

  v_failed := false;
  BEGIN
    INSERT INTO public.gallery (professional_id, storage_path, alt_text)
    VALUES (v_pro_1, 'gallery/trial-vencida.webp', 'Foto con prueba vencida');
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió insertar en galería con trial_ends_at vencido y status=trial.';
  END IF;

  -- Suscripción 'active' vencida por current_period_ends_at debe rechazarse
  UPDATE public.subscriptions
  SET status = 'active', current_period_ends_at = now() - interval '1 day'
  WHERE professional_id = v_pro_1;

  v_failed := false;
  BEGIN
    INSERT INTO public.services (professional_id, title)
    VALUES (v_pro_1, 'Servicio con período vencido');
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió insertar un servicio con current_period_ends_at vencido.';
  END IF;

  -- Reactivar como prueba vigente para continuar las pruebas de tope y unicidad
  UPDATE public.subscriptions
  SET
    status = 'trial',
    trial_ends_at = now() + interval '90 days',
    current_period_ends_at = now() + interval '90 days'
  WHERE professional_id = v_pro_1;

  -- Segunda suscripción activa/trial simultánea debe fallar
  v_failed := false;
  BEGIN
    INSERT INTO public.subscriptions (
      professional_id, plan_version_id, status, current_period_ends_at
    ) VALUES (
      v_pro_1, v_pv_id, 'active', now() + interval '30 days'
    );
  EXCEPTION WHEN unique_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitieron dos suscripciones vigentes para el mismo profesional.';
  END IF;

  -- Insertar hasta el tope (6 servicios en Plan Básico) y verificar que el 7° falle
  FOR i IN 1..6 LOOP
    INSERT INTO public.services (professional_id, title)
    VALUES (v_pro_1, 'Servicio prueba ' || i);
  END LOOP;

  v_failed := false;
  BEGIN
    INSERT INTO public.services (professional_id, title)
    VALUES (v_pro_1, 'Servicio excedente 7');
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió superar el límite max_services del plan.';
  END IF;

  -- gallery.completed_at con mes inválido (13) debe rechazarse
  v_failed := false;
  BEGIN
    INSERT INTO public.gallery (professional_id, storage_path, alt_text, completed_at)
    VALUES (v_pro_1, 'gallery/test.webp', 'Trabajo de prueba', '2026-13');
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: gallery.completed_at aceptó un mes inválido (2026-13).';
  END IF;

  -- Imagen que supera max_image_size_bytes (5 MB en Plan Básico) debe rechazarse
  v_failed := false;
  BEGIN
    INSERT INTO public.gallery (professional_id, storage_path, alt_text, file_size_bytes, mime_type)
    VALUES (v_pro_1, 'gallery/heavy.webp', 'Imagen muy pesada', 9999999, 'image/webp');
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió superar max_image_size_bytes del plan.';
  END IF;

  -- Insertar hasta el tope (6 fotografías en Plan Básico) y verificar que la 7ª falle
  FOR i IN 1..6 LOOP
    INSERT INTO public.gallery (professional_id, storage_path, alt_text, file_size_bytes, mime_type)
    VALUES (v_pro_1, 'gallery/foto-' || i || '.webp', 'Fotografía prueba ' || i, 120000, 'image/webp');
  END LOOP;

  v_failed := false;
  BEGIN
    INSERT INTO public.gallery (professional_id, storage_path, alt_text, file_size_bytes, mime_type)
    VALUES (v_pro_1, 'gallery/foto-7.webp', 'Fotografía excedente 7', 120000, 'image/webp');
  EXCEPTION WHEN check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'Error: se permitió superar el límite max_gallery_images del plan.';
  END IF;
END;
$$;

ROLLBACK;

