-- =============================================================================
-- 0012_auth_hardening_and_roles.sql  (Etapa 7B) — REVISAR Y APLICAR MANUALMENTE
-- 1. Endurece las funciones de trigger de 0011 (search_path vacío, sin EXECUTE público).
-- 2. Funciones de solo lectura para que el servidor conozca estado y roles
--    del usuario autenticado, sin abrir políticas RLS ni usar la clave secreta.
-- No crea políticas RLS (etapa 7C).
-- =============================================================================

-- 1. Perfil al registrarse: solo copia id y nombre visible; nunca roles.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_full_name text;
BEGIN
  v_full_name := COALESCE(
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    split_part(COALESCE(NEW.email, ''), '@', 1)
  );
  -- Quitar caracteres de control y ajustar al CHECK de profiles (2..100)
  v_full_name := regexp_replace(v_full_name, '[[:cntrl:]]', '', 'g');
  IF char_length(v_full_name) < 2 THEN
    v_full_name := 'Usuario';
  ELSIF char_length(v_full_name) > 100 THEN
    v_full_name := left(v_full_name, 100);
  END IF;

  INSERT INTO public.profiles (id, full_name, account_status)
  VALUES (
    NEW.id,
    v_full_name,
    CASE WHEN NEW.email_confirmed_at IS NOT NULL THEN 'active' ELSE 'pending_confirmation' END
  )
  ON CONFLICT (id) DO NOTHING;

  -- No se escribe en public.user_roles: los roles solo los asigna un administrador.
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_auth_user_confirmed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL THEN
    UPDATE public.profiles
    SET account_status = 'active'
    WHERE id = NEW.id
      AND account_status = 'pending_confirmation';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.handle_auth_user_confirmed() FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM anon';
    EXECUTE 'REVOKE ALL ON FUNCTION public.handle_auth_user_confirmed() FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.handle_new_auth_user() FROM authenticated';
    EXECUTE 'REVOKE ALL ON FUNCTION public.handle_auth_user_confirmed() FROM authenticated';
  END IF;
END;
$$;

-- 2a. Roles del usuario autenticado (solo los propios).
CREATE OR REPLACE FUNCTION public.get_my_roles()
RETURNS TABLE (role text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT ur.role
  FROM public.user_roles ur
  WHERE auth.uid() IS NOT NULL
    AND ur.user_id = auth.uid();
$$;

COMMENT ON FUNCTION public.get_my_roles() IS
  'Devuelve solo los roles administrativos de auth.uid(). Lectura; no permite asignar roles.';

-- 2b. Estado de la cuenta propia.
CREATE OR REPLACE FUNCTION public.get_my_account()
RETURNS TABLE (full_name text, account_status text, deleted_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.full_name, p.account_status, p.deleted_at
  FROM public.profiles p
  WHERE auth.uid() IS NOT NULL
    AND p.id = auth.uid();
$$;

COMMENT ON FUNCTION public.get_my_account() IS
  'Devuelve nombre, estado y deleted_at solo del perfil de auth.uid().';

REVOKE ALL ON FUNCTION public.get_my_roles() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_my_account() FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE 'REVOKE ALL ON FUNCTION public.get_my_roles() FROM anon';
    EXECUTE 'REVOKE ALL ON FUNCTION public.get_my_account() FROM anon';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.get_my_roles() TO authenticated';
    EXECUTE 'GRANT EXECUTE ON FUNCTION public.get_my_account() TO authenticated';
  END IF;
END;
$$;
