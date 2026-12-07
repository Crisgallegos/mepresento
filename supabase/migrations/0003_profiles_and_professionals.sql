-- =============================================================================
-- 0003_profiles_and_professionals.sql
-- Cuentas de usuario (referenciando auth.users), perfiles profesionales,
-- especialidades seleccionadas e historial de redirección de slugs.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. profiles: datos mínimos de cuenta vinculados 1:1 con auth.users
-- No duplica correo ni contraseña (viven exclusivamente en auth.users).
-- Los roles administrativos viven en tabla separada (`user_roles`) para impedir
-- que un usuario escale privilegios al editar su propio perfil (Corrección 11).
-- -----------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 100),
  account_status text NOT NULL DEFAULT 'pending_confirmation'
    CHECK (account_status IN ('active', 'suspended', 'pending_confirmation')),
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.profiles IS
  'Extensión de auth.users con nombre y estado de cuenta. No almacena correo, contraseñas ni roles administrativos.';

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Resguardo adicional: impedir que el rol `authenticated` modifique account_status o deleted_at directamente
CREATE OR REPLACE FUNCTION public.protect_profile_sensitive_columns()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF current_user = 'authenticated' AND (
    NEW.account_status IS DISTINCT FROM OLD.account_status
    OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
  ) THEN
    RAISE EXCEPTION 'No tienes permiso para modificar el estado o baja de la cuenta directamente.'
      USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_profile_sensitive_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_sensitive_columns();

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    EXECUTE 'REVOKE UPDATE (account_status, deleted_at) ON public.profiles FROM authenticated';
  END IF;
END;
$$;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 1b. user_roles: roles administrativos separados de `profiles` (Corrección 11)
-- Quien no tiene fila en esta tabla es un profesional estándar.
-- Nunca tendrá políticas de escritura para `authenticated` en la Etapa 7C.
-- -----------------------------------------------------------------------------
CREATE TABLE public.user_roles (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('super_admin', 'moderator', 'support')),
  granted_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.user_roles IS
  'Roles administrativos diferenciados. Separada de profiles para impedir autoasignación de privilegios.';

CREATE TRIGGER trg_user_roles_updated_at
  BEFORE UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. professional_profiles: perfil público del trabajador independiente
-- -----------------------------------------------------------------------------
CREATE TABLE public.professional_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE
    CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 3 AND 50),
  display_name text NOT NULL CHECK (char_length(trim(display_name)) BETWEEN 3 AND 80),
  avatar_storage_path text,
  cover_tone text NOT NULL DEFAULT 'brand' CHECK (cover_tone IN ('brand', 'ocean', 'slate')),
  cover_storage_path text,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  commune_id uuid NOT NULL REFERENCES public.communes(id) ON DELETE RESTRICT,
  headline text NOT NULL DEFAULT '' CHECK (char_length(headline) <= 140),
  bio text NOT NULL DEFAULT '' CHECK (char_length(bio) <= 1000),
  years_experience smallint CHECK (years_experience IS NULL OR (years_experience BETWEEN 0 AND 70)),
  -- Contacto público comercial (formato chileno normalizado sin espacios o con +569...)
  whatsapp_phone text NOT NULL CHECK (whatsapp_phone ~ '^\+?569[0-9]{8}$'),
  public_email text CHECK (public_email IS NULL OR public_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$'),
  -- Redes sociales y horarios estructurados como JSONB validable en aplicación
  social_links jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(social_links) = 'array'),
  weekly_schedule jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(weekly_schedule) = 'array'),
  opening_hours_note text CHECK (opening_hours_note IS NULL OR char_length(opening_hours_note) <= 160),
  -- Estados de moderación previa (Decisión D - Etapa 6)
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'pending_review', 'published', 'hidden', 'suspended')),
  -- Promoción comercial estrictamente separada de la reputación
  is_sponsored boolean NOT NULL DEFAULT false,
  -- Agregados de reputación actualizados exclusivamente por trigger (Decisión C)
  rating_average numeric(3, 2) NOT NULL DEFAULT 0.00 CHECK (rating_average BETWEEN 0 AND 5),
  reviews_count integer NOT NULL DEFAULT 0 CHECK (reviews_count >= 0),
  reputation_score numeric(6, 4) NOT NULL DEFAULT 0.0000 CHECK (reputation_score BETWEEN 0 AND 5),
  -- Vector de búsqueda en español sin tildes (Decisión J, mantenido en 0010)
  search_vector tsvector,
  deleted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.professional_profiles IS
  'Perfil público del profesional independiente (/p/[slug]).';
COMMENT ON COLUMN public.professional_profiles.is_sponsored IS
  'Visibilidad comercial pagada; nunca altera rating_average ni reputation_score.';

CREATE TRIGGER trg_professional_profiles_updated_at
  BEFORE UPDATE ON public.professional_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.professional_profiles ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. Relación N:M entre perfil profesional y especialidades
-- -----------------------------------------------------------------------------
CREATE TABLE public.professional_specialties (
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  specialty_id uuid NOT NULL REFERENCES public.specialties(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (professional_id, specialty_id)
);

COMMENT ON TABLE public.professional_specialties IS
  'Especialidades seleccionadas por cada profesional.';

ALTER TABLE public.professional_specialties ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 4. Historial de redirección de slugs (Decisión E)
-- Permite cambiar el slug sin romper códigos QR ni tarjetas NFC compartidas.
-- -----------------------------------------------------------------------------
CREATE TABLE public.professional_slug_redirects (
  old_slug text PRIMARY KEY
    CHECK (old_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(old_slug) BETWEEN 3 AND 50),
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.professional_slug_redirects IS
  'Mapea slugs anteriores al perfil vigente para responder con redirección permanente 301.';

ALTER TABLE public.professional_slug_redirects ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Triggers de integridad de slugs (Decisión E y Decisión I)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_professional_slug_rules()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  -- 1. Prohibir slugs reservados del sistema
  IF EXISTS (SELECT 1 FROM public.reserved_slugs WHERE slug = NEW.slug) THEN
    RAISE EXCEPTION 'El slug "%" está reservado por el sistema.', NEW.slug
      USING ERRCODE = 'check_violation';
  END IF;

  -- 2. Prohibir reclamar un slug antiguo perteneciente a otro profesional
  IF EXISTS (
    SELECT 1
    FROM public.professional_slug_redirects
    WHERE old_slug = NEW.slug
      AND professional_id <> NEW.id
  ) THEN
    RAISE EXCEPTION 'El slug "%" está reservado por una redirección activa de otro perfil.', NEW.slug
      USING ERRCODE = 'unique_violation';
  END IF;

  -- 3. Si el profesional vuelve a un slug que antes fue suyo, retirar la redirección circular
  DELETE FROM public.professional_slug_redirects
  WHERE old_slug = NEW.slug
    AND professional_id = NEW.id;

  -- 4. Al cambiar el slug, registrar el anterior para redirección 301
  IF TG_OP = 'UPDATE' AND OLD.slug IS DISTINCT FROM NEW.slug THEN
    INSERT INTO public.professional_slug_redirects (old_slug, professional_id)
    VALUES (OLD.slug, NEW.id)
    ON CONFLICT (old_slug) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_professional_slug_rules
  BEFORE INSERT OR UPDATE OF slug ON public.professional_profiles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_professional_slug_rules();

-- Impedir cambiar el slug de una categoría o comuna que ya tiene perfiles asociados (Decisión I)
CREATE OR REPLACE FUNCTION public.prevent_category_slug_change_in_use()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.slug IS DISTINCT FROM NEW.slug AND EXISTS (
    SELECT 1 FROM public.professional_profiles WHERE category_id = OLD.id
  ) THEN
    RAISE EXCEPTION 'No se puede cambiar el slug de una categoría con perfiles asociados.'
      USING ERRCODE = 'restrict_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prevent_category_slug_change
  BEFORE UPDATE OF slug ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.prevent_category_slug_change_in_use();

CREATE OR REPLACE FUNCTION public.prevent_commune_slug_change_in_use()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF OLD.slug IS DISTINCT FROM NEW.slug AND EXISTS (
    SELECT 1 FROM public.professional_profiles WHERE commune_id = OLD.id
  ) THEN
    RAISE EXCEPTION 'No se puede cambiar el slug de una comuna con perfiles asociados.'
      USING ERRCODE = 'restrict_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prevent_commune_slug_change
  BEFORE UPDATE OF slug ON public.communes
  FOR EACH ROW EXECUTE FUNCTION public.prevent_commune_slug_change_in_use();

