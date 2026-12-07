-- =============================================================================
-- supabase/tests/rls_checks.sql (Etapa 7C)
-- Pruebas de seguridad RLS ejecutables sobre PostgreSQL / Supabase (SQL Editor o psql)
-- después de aplicar migraciones 0001..0013 + seed.sql.
-- Se ejecuta dentro de BEGIN ... ROLLBACK para no dejar datos residuales.
-- =============================================================================

BEGIN;

DO $$
DECLARE
  v_pro1_user uuid := gen_random_uuid();
  v_pro2_user uuid := gen_random_uuid();
  v_admin_user uuid := gen_random_uuid();
  v_mod_user uuid := gen_random_uuid();
  v_pro1_id uuid;
  v_pro2_id uuid;
  v_cat_id uuid;
  v_commune_id uuid;
  v_plan_ver_id uuid;
  v_invite_id uuid;
  v_review_pub_id uuid;
  v_review_hidden_id uuid;
  v_count integer;
  v_failed boolean;
  v_table text;
BEGIN
  -- ---------------------------------------------------------------------------
  -- Preparación como propietario de la BD (bypass RLS para montar el escenario)
  -- ---------------------------------------------------------------------------
  SELECT id INTO v_cat_id FROM public.categories WHERE is_active = true LIMIT 1;
  SELECT id INTO v_commune_id FROM public.communes WHERE is_active = true LIMIT 1;
  SELECT pv.id INTO v_plan_ver_id
  FROM public.plan_versions pv
  JOIN public.plans p ON p.id = pv.plan_id
  WHERE p.status = 'available' AND pv.is_current_version = true
  LIMIT 1;

  -- Crear usuarios de prueba en auth.users (el trigger de 0011/0012 crea profiles)
  INSERT INTO auth.users (id, email, email_confirmed_at, raw_user_meta_data)
  VALUES
    (v_pro1_user, 'rls-pro1@example.test', now(), '{"full_name":"Profesional Uno"}'::jsonb),
    (v_pro2_user, 'rls-pro2@example.test', now(), '{"full_name":"Profesional Dos"}'::jsonb),
    (v_admin_user, 'rls-admin@example.test', now(), '{"full_name":"Super Admin"}'::jsonb),
    (v_mod_user, 'rls-mod@example.test', now(), '{"full_name":"Moderador Prueba"}'::jsonb);

  INSERT INTO public.user_roles (user_id, role)
  VALUES
    (v_admin_user, 'super_admin'),
    (v_mod_user, 'moderator');

  -- pro1 = published, pro2 = draft
  INSERT INTO public.professional_profiles (
    user_id, slug, display_name, category_id, commune_id, whatsapp_phone, status
  ) VALUES
    (v_pro1_user, 'rls-pro-uno', 'Profesional Uno', v_cat_id, v_commune_id, '+56911112222', 'published')
  RETURNING id INTO v_pro1_id;

  INSERT INTO public.professional_profiles (
    user_id, slug, display_name, category_id, commune_id, whatsapp_phone, status
  ) VALUES
    (v_pro2_user, 'rls-pro-dos', 'Profesional Dos', v_cat_id, v_commune_id, '+56933334444', 'draft')
  RETURNING id INTO v_pro2_id;

  -- Suscripción trial vigente para pro1 y pro2 (así probamos RLS y no falta de suscripción)
  INSERT INTO public.subscriptions (
    professional_id, plan_version_id, status, trial_ends_at, current_period_ends_at
  ) VALUES
    (v_pro1_id, v_plan_ver_id, 'trial', now() + interval '30 days', now() + interval '30 days'),
    (v_pro2_id, v_plan_ver_id, 'trial', now() + interval '30 days', now() + interval '30 days');

  -- Invitación y opiniones (una published y una hidden) para pro1
  INSERT INTO public.review_invites (professional_id, created_by_user_id, token_hash, token_hint, expires_at)
  VALUES (v_pro1_id, v_pro1_user, repeat('a', 64), 'abcd1234', now() + interval '7 days')
  RETURNING id INTO v_invite_id;

  INSERT INTO public.reviews (
    professional_id, invite_id, author_public_name, rating, comment, verified_by_invitation, consent_text_version, status
  ) VALUES (
    v_pro1_id, v_invite_id, 'Cliente Uno', 5, 'Excelente trabajo y puntualidad.', true, 'v1', 'published'
  ) RETURNING id INTO v_review_pub_id;

  INSERT INTO public.reviews (
    professional_id, author_public_name, rating, comment, verified_by_invitation, consent_text_version, status
  ) VALUES (
    v_pro1_id, 'Cliente Oculto', 1, 'Comentario ocultado por moderación.', false, 'v1', 'hidden'
  ) RETURNING id INTO v_review_hidden_id;

  -- ===========================================================================
  -- 1. PRUEBAS COMO `anon` (visitante sin sesión)
  -- ===========================================================================
  PERFORM set_config('request.jwt.claim.sub', '', true);
  PERFORM set_config('request.jwt.claims', '{}', true);
  SET LOCAL ROLE anon;

  -- Ve catálogo público y perfil published, pero NO perfil draft
  SELECT count(*) INTO v_count FROM public.professional_profiles WHERE id IN (v_pro1_id, v_pro2_id);
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FALLO RLS [anon]: debía ver solo 1 perfil published, vio %', v_count;
  END IF;

  -- Ve opinión published, pero NO opinión hidden
  SELECT count(*) INTO v_count FROM public.reviews WHERE id IN (v_review_pub_id, v_review_hidden_id);
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FALLO RLS [anon]: debía ver solo 1 opinión published, vio %', v_count;
  END IF;

  -- NO ve profiles, user_roles, review_invites, subscriptions (ni por GRANT ni por RLS)
  FOREACH v_table IN ARRAY ARRAY['profiles', 'user_roles', 'review_invites', 'subscriptions', 'admin_audit_logs', 'companies'] LOOP
    v_failed := false;
    v_count := -1;
    BEGIN
      EXECUTE format('SELECT count(*) FROM public.%I', v_table) INTO v_count;
    EXCEPTION WHEN insufficient_privilege THEN
      v_failed := true;
    END;
    IF NOT v_failed AND v_count <> 0 THEN
      RAISE EXCEPTION 'FALLO RLS [anon]: vio % filas en %', v_count, v_table;
    END IF;
  END LOOP;

  -- NO puede insertar opinión directa como anon
  v_failed := false;
  BEGIN
    INSERT INTO public.reviews (professional_id, author_public_name, rating, consent_text_version)
    VALUES (v_pro1_id, 'Anon Malicioso', 5, 'v1');
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FALLO RLS [anon]: permitió INSERT directo en reviews';
  END IF;

  RESET ROLE;

  -- ===========================================================================
  -- 2. PRUEBAS COMO `authenticated` (profesional normal: pro1)
  -- ===========================================================================
  PERFORM set_config('request.jwt.claim.sub', v_pro1_user::text, true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_pro1_user::text, 'role', 'authenticated')::text, true);
  SET LOCAL ROLE authenticated;

  -- PRUEBA OBLIGATORIA 7C: ningún usuario autenticado puede escribir en user_roles
  v_failed := false;
  BEGIN
    INSERT INTO public.user_roles (user_id, role) VALUES (v_pro1_user, 'super_admin');
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FALLO OBLIGATORIO 7C: pro1 pudo insertar en user_roles';
  END IF;

  -- Solo ve su propia fila en profiles
  SELECT count(*) INTO v_count FROM public.profiles WHERE id IN (v_pro1_user, v_pro2_user);
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FALLO RLS [pro1]: vio % filas en profiles (debía ser 1)', v_count;
  END IF;

  -- Puede crear servicio en su propio perfil
  INSERT INTO public.services (professional_id, title) VALUES (v_pro1_id, 'Instalación eléctrica');

  -- NO puede crear servicio en el perfil de pro2 (bloqueado por RLS en subscriptions/services)
  v_failed := false;
  BEGIN
    INSERT INTO public.services (professional_id, title) VALUES (v_pro2_id, 'Servicio ajeno');
  EXCEPTION WHEN insufficient_privilege OR check_violation THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FALLO RLS [pro1]: pudo insertar servicio en perfil ajeno';
  END IF;

  -- NO puede auto-patrocinarse ni falsificar reputación
  v_failed := false;
  BEGIN
    UPDATE public.professional_profiles SET is_sponsored = true WHERE id = v_pro1_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FALLO RLS [pro1]: pudo activar is_sponsored en su perfil';
  END IF;

  -- Puede responder su opinión, pero NO puede ocultarla (status = 'hidden')
  UPDATE public.reviews
  SET professional_reply = 'Muchas gracias por tu confianza.', professional_replied_at = now()
  WHERE id = v_review_pub_id;

  v_failed := false;
  BEGIN
    UPDATE public.reviews SET status = 'hidden' WHERE id = v_review_pub_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FALLO RLS [pro1]: el profesional pudo ocultar su propia opinión';
  END IF;

  -- NO puede crear ni modificar suscripciones directamente
  v_failed := false;
  BEGIN
    UPDATE public.subscriptions SET status = 'active' WHERE professional_id = v_pro1_id;
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  -- UPDATE sin política devuelve 0 filas actualizadas (comprobar que sigue en 'trial')
  SELECT count(*) INTO v_count FROM public.subscriptions WHERE professional_id = v_pro1_id AND status = 'trial';
  IF v_count <> 1 THEN
    RAISE EXCEPTION 'FALLO RLS [pro1]: pudo alterar su suscripción directamente';
  END IF;

  RESET ROLE;

  -- ===========================================================================
  -- 3. PRUEBAS COMO `authenticated` CON ROL `super_admin`
  -- ===========================================================================
  PERFORM set_config('request.jwt.claim.sub', v_admin_user::text, true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_admin_user::text, 'role', 'authenticated')::text, true);
  SET LOCAL ROLE authenticated;

  -- PRUEBA OBLIGATORIA 7C: NI SIQUIERA super_admin puede escribir en user_roles desde authenticated
  v_failed := false;
  BEGIN
    INSERT INTO public.user_roles (user_id, role) VALUES (v_pro2_user, 'super_admin');
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FALLO OBLIGATORIO 7C: super_admin (authenticated) pudo insertar en user_roles';
  END IF;

  -- Puede ver ambos perfiles (published y draft) y aprobar pro2
  SELECT count(*) INTO v_count FROM public.professional_profiles WHERE id IN (v_pro1_id, v_pro2_id);
  IF v_count <> 2 THEN
    RAISE EXCEPTION 'FALLO RLS [super_admin]: debía ver 2 perfiles, vio %', v_count;
  END IF;

  UPDATE public.professional_profiles SET status = 'published' WHERE id = v_pro2_id;

  -- Puede moderar opinión y registrar en admin_audit_logs
  UPDATE public.reviews SET status = 'hidden' WHERE id = v_review_pub_id;
  INSERT INTO public.admin_audit_logs (
    actor_user_id, actor_role, action_type, target_type, target_id, target_label, reason
  ) VALUES (
    v_admin_user, 'super_admin', 'review_hide', 'review', v_review_pub_id, 'Opinión de prueba', 'Prueba de moderación RLS'
  );

  RESET ROLE;

  -- ===========================================================================
  -- 4. PRUEBAS COMO `authenticated` CON ROL `moderator`
  -- ===========================================================================
  PERFORM set_config('request.jwt.claim.sub', v_mod_user::text, true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub', v_mod_user::text, 'role', 'authenticated')::text, true);
  SET LOCAL ROLE authenticated;

  -- NO puede escribir en user_roles ni en plans
  v_failed := false;
  BEGIN
    INSERT INTO public.plans (code, status) VALUES ('plan-ilegal', 'available');
  EXCEPTION WHEN insufficient_privilege THEN
    v_failed := true;
  END;
  IF NOT v_failed THEN
    RAISE EXCEPTION 'FALLO RLS [moderator]: pudo insertar en plans';
  END IF;

  RESET ROLE;

  RAISE NOTICE 'TODAS LAS PRUEBAS DE RLS (ETAPA 7C) PASARON CORRECTAMENTE.';
END;
$$;

ROLLBACK;
