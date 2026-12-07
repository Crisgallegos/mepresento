-- =============================================================================
-- 0011_auth_profile_trigger.sql
-- Sincronización automática entre `auth.users` (Supabase Auth) y `public.profiles`.
-- - Al registrarse un usuario en Auth, crea su fila en `public.profiles`.
-- - Al confirmarse el correo (`email_confirmed_at`), actualiza `account_status` a 'active'.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_full_name text;
  v_status text;
BEGIN
  v_full_name := COALESCE(
    NULLIF(trim(NEW.raw_user_meta_data ->> 'full_name'), ''),
    split_part(COALESCE(NEW.email, 'Usuario'), '@', 1)
  );

  -- Garantizar largo válido según CHECK (2..100 caracteres)
  IF char_length(v_full_name) < 2 THEN
    v_full_name := 'Usuario';
  ELSIF char_length(v_full_name) > 100 THEN
    v_full_name := left(v_full_name, 100);
  END IF;

  v_status := CASE
    WHEN NEW.email_confirmed_at IS NOT NULL THEN 'active'
    ELSE 'pending_confirmation'
  END;

  INSERT INTO public.profiles (id, full_name, account_status)
  VALUES (NEW.id, v_full_name, v_status)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.handle_new_auth_user() IS
  'Crea automáticamente la fila en public.profiles cuando se registra un usuario en auth.users.';

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Activar cuenta en public.profiles cuando el usuario confirma su correo
CREATE OR REPLACE FUNCTION public.handle_auth_user_confirmed()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user_confirmed();

