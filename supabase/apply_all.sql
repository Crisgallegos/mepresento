-- mepresento: migraciones 0001-0011 + seed (ejecutar una sola vez en SQL Editor)

-- ===================== 0001_extensions_and_helpers.sql =====================
-- =============================================================================
-- 0001_extensions_and_helpers.sql
-- Esquema `extensions` (estándar Supabase), extensiones y funciones auxiliares.
-- =============================================================================

CREATE SCHEMA IF NOT EXISTS extensions;

-- Instalar extensiones en el esquema `extensions` para que las migraciones
-- funcionen incluso si search_path es únicamente `public`.
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- -----------------------------------------------------------------------------
-- Función trigger genérica para mantener `updated_at` al día en cada UPDATE.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

COMMENT ON FUNCTION public.set_updated_at() IS
  'Actualiza automáticamente la columna updated_at en cada modificación de fila.';

-- -----------------------------------------------------------------------------
-- Fuente única de la fórmula de reputación ponderada (Decisión C / Etapa 3).
-- Fórmula bayesiana: S = (v * R + m * C) / (v + m), con m = 5 y C = 4.2.
-- Cuando v = 0 devuelve 0 para que perfiles sin opiniones aparezcan después
-- de los evaluados al ordenar por reputación DESC.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.compute_reputation_score(
  p_reviews_count integer,
  p_rating_average numeric
)
RETURNS numeric(6, 4)
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN COALESCE(p_reviews_count, 0) <= 0 OR p_rating_average IS NULL THEN 0::numeric(6, 4)
    ELSE ROUND(
      ((p_reviews_count::numeric * p_rating_average) + (5.0 * 4.2))
      / (p_reviews_count::numeric + 5.0),
      4
    )::numeric(6, 4)
  END;
$$;

COMMENT ON FUNCTION public.compute_reputation_score(integer, numeric) IS
  'Calcula el puntaje bayesiano de reputación (m=5, C=4.2). Devuelve 0 si no hay opiniones.';


-- ===================== 0002_geography_and_catalog.sql =====================
-- =============================================================================
-- 0002_geography_and_catalog.sql
-- Geografía de Chile (regiones y comunas), categorías, especialidades y slugs reservados.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Regiones de Chile (códigos oficiales CUT - SUBDERE / INE)
-- -----------------------------------------------------------------------------
CREATE TABLE public.regions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cut_code text NOT NULL UNIQUE CHECK (cut_code ~ '^[0-9]{2}$'),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 2 AND 50),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 3 AND 100),
  short_name text NOT NULL CHECK (char_length(trim(short_name)) BETWEEN 2 AND 50),
  display_order smallint NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.regions IS 'Regiones oficiales de Chile (código CUT SUBDERE/INE).';

CREATE TRIGGER trg_regions_updated_at
  BEFORE UPDATE ON public.regions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.regions ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. Comunas de Chile
-- -----------------------------------------------------------------------------
CREATE TABLE public.communes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id uuid NOT NULL REFERENCES public.regions(id) ON DELETE RESTRICT,
  cut_code text NOT NULL UNIQUE CHECK (cut_code ~ '^[0-9]{5}$'),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 2 AND 60),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 80),
  is_active boolean NOT NULL DEFAULT true,
  -- Permite distinguir comunas habilitadas en el lanzamiento inicial (ej. Los Ángeles)
  launch_enabled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.communes IS 'Comunas de Chile; launch_enabled distingue cobertura habilitada en el lanzamiento.';

CREATE TRIGGER trg_communes_updated_at
  BEFORE UPDATE ON public.communes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.communes ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. Categorías (oficios/rubros principales del directorio)
-- -----------------------------------------------------------------------------
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 2 AND 50),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 60),
  plural_name text CHECK (plural_name IS NULL OR char_length(trim(plural_name)) BETWEEN 2 AND 80),
  description text CHECK (description IS NULL OR char_length(trim(description)) <= 240),
  display_order smallint NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.categories IS 'Rubros principales del directorio (/profesionales/[categoria]).';

CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 4. Especialidades dependientes de una categoría
-- -----------------------------------------------------------------------------
CREATE TABLE public.specialties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  slug text NOT NULL CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 2 AND 60),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 80),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category_id, slug)
);

COMMENT ON TABLE public.specialties IS 'Especialidades asociadas a una categoría principal.';

CREATE TRIGGER trg_specialties_updated_at
  BEFORE UPDATE ON public.specialties
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.specialties ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 5. Palabras reservadas de slug (Decisión E)
-- Impide que un profesional o categoría ocupe rutas del sistema.
-- -----------------------------------------------------------------------------
CREATE TABLE public.reserved_slugs (
  slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  reason text NOT NULL DEFAULT 'Ruta reservada del sistema',
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.reserved_slugs IS 'Lista de slugs prohibidos para perfiles públicos (rutas del sistema).';

ALTER TABLE public.reserved_slugs ENABLE ROW LEVEL SECURITY;



-- ===================== 0003_profiles_and_professionals.sql =====================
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



-- ===================== 0004_services_and_gallery.sql =====================
-- =============================================================================
-- 0004_services_and_gallery.sql
-- Servicios ofrecidos y galería de fotografías de trabajos del profesional.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. services: servicios del profesional (precio referencial opcional en CLP)
-- -----------------------------------------------------------------------------
CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 3 AND 80),
  description text CHECK (description IS NULL OR char_length(trim(description)) <= 260),
  -- Precio referencial entero en pesos chilenos (sin decimales)
  reference_price_clp integer CHECK (
    reference_price_clp IS NULL OR (reference_price_clp >= 1000 AND reference_price_clp <= 99000000)
  ),
  price_note text CHECK (price_note IS NULL OR char_length(trim(price_note)) <= 60),
  display_order smallint NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.services IS
  'Servicios publicados en el perfil profesional. Los límites máximos se validan contra plan_versions.';

CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. gallery: fotografías de trabajos realizados
-- Almacena rutas de Supabase Storage (nunca binarios en BD).
-- -----------------------------------------------------------------------------
CREATE TABLE public.gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  storage_path text NOT NULL CHECK (char_length(trim(storage_path)) > 0),
  title text CHECK (title IS NULL OR char_length(trim(title)) <= 80),
  description text CHECK (description IS NULL OR char_length(trim(description)) <= 220),
  alt_text text NOT NULL CHECK (char_length(trim(alt_text)) BETWEEN 3 AND 160),
  completed_at text CHECK (completed_at IS NULL OR completed_at ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  file_size_bytes integer CHECK (file_size_bytes IS NULL OR file_size_bytes > 0),
  mime_type text CHECK (mime_type IS NULL OR mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
  display_order smallint NOT NULL DEFAULT 0 CHECK (display_order >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.gallery IS
  'Galería de trabajos realizados por el profesional. alt_text es obligatorio para accesibilidad.';

CREATE TRIGGER trg_gallery_updated_at
  BEFORE UPDATE ON public.gallery
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;



-- ===================== 0005_reviews_and_invites.sql =====================
-- =============================================================================
-- 0005_reviews_and_invites.sql
-- Invitaciones de un solo uso (token solo como hash SHA-256), opiniones
-- inmutables con comentario opcional, denuncias únicas por usuario y reputación
-- bayesiana que excluye únicamente opiniones ocultadas por moderación.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. review_invites: enlaces de invitación de UN SOLO USO (Corrección 2)
-- El token en claro se muestra una sola vez al generarlo; en BD vive solo su hash.
-- Coherente 1:1 con `reviews.invite_id UNIQUE`.
-- -----------------------------------------------------------------------------
CREATE TABLE public.review_invites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  created_by_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  -- SHA-256 en hexadecimal (64 caracteres) del token generado en servidor
  token_hash text NOT NULL UNIQUE CHECK (token_hash ~ '^[a-f0-9]{64}$'),
  -- Últimos 4 caracteres para referencia enmascarada (ej. inv-****8a2f)
  token_hint text NOT NULL CHECK (char_length(token_hint) BETWEEN 4 AND 12),
  -- Referencia interna del trabajo visible solo para el profesional
  reference_label text CHECK (reference_label IS NULL OR char_length(trim(reference_label)) <= 120),
  status text NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'used', 'expired', 'revoked')),
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (expires_at > created_at)
);

COMMENT ON TABLE public.review_invites IS
  'Invitaciones de un solo uso para opiniones verificadas. Almacena solo token_hash (SHA-256).';

CREATE TRIGGER trg_review_invites_updated_at
  BEFORE UPDATE ON public.review_invites
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.review_invites ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. reviews: opiniones de clientes (inmutables en calificación y comentario)
-- Minimización: NO guarda correo, teléfono ni IP en claro del cliente.
-- Corrección 3: `comment` es opcional (NULL permitido); si existe, 10..800 chars.
-- Corrección 10: ON DELETE CASCADE aplica tras el período de gracia de 30 días.
-- -----------------------------------------------------------------------------
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  -- Una invitación de un solo uso genera como máximo una opinión
  invite_id uuid UNIQUE REFERENCES public.review_invites(id) ON DELETE SET NULL,
  -- Opcional: si el visitante tenía sesión iniciada, permite bloquear autoevaluaciones
  submitter_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  author_public_name text NOT NULL CHECK (char_length(trim(author_public_name)) BETWEEN 2 AND 80),
  public_name_mode text NOT NULL DEFAULT 'full'
    CHECK (public_name_mode IN ('full', 'initial', 'anonymous')),
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  -- Comentario opcional pero recomendado; si se escribe, exige entre 10 y 800 caracteres
  comment text CHECK (comment IS NULL OR char_length(trim(comment)) BETWEEN 10 AND 800),
  verified_by_invitation boolean NOT NULL DEFAULT false,
  -- Consentimiento de publicación (Decisión D / Ley 21.719)
  consent_accepted_at timestamptz NOT NULL DEFAULT now(),
  consent_text_version text NOT NULL CHECK (char_length(trim(consent_text_version)) BETWEEN 2 AND 30),
  -- Huella efímera con sal rotativa (HMAC-SHA256) para antiabuso sin IP en claro
  abuse_fingerprint_hash text CHECK (abuse_fingerprint_hash IS NULL OR abuse_fingerprint_hash ~ '^[a-f0-9]{64}$'),
  abuse_fingerprint_expires_at timestamptz,
  -- Respuesta única editable por el profesional
  professional_reply text CHECK (professional_reply IS NULL OR char_length(trim(professional_reply)) BETWEEN 5 AND 500),
  professional_replied_at timestamptz,
  -- Moderación solo cambia estado. Denunciar NO cambia este campo:
  -- 'under_review' solo lo establece moderación; 'published' y 'under_review'
  -- siguen contando en el promedio hasta que moderación decida 'hidden'.
  status text NOT NULL DEFAULT 'published'
    CHECK (status IN ('published', 'under_review', 'hidden')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.reviews IS
  'Opiniones de clientes. Calificación y comentario son inmutables; denunciar no altera status ni reputación.';

CREATE TRIGGER trg_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. review_reports: denuncias enviadas para moderación (Corrección 8: UNIQUE)
-- Insertar una denuncia NO cambia reviews.status ni el promedio de reputación.
-- -----------------------------------------------------------------------------
CREATE TABLE public.review_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES public.reviews(id) ON DELETE CASCADE,
  reported_by_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (reason IN ('offensive', 'not_client', 'personal_data', 'spam', 'other')),
  comment text CHECK (comment IS NULL OR char_length(trim(comment)) <= 400),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Un mismo usuario no puede denunciar dos veces la misma opinión
  UNIQUE (review_id, reported_by_user_id)
);

COMMENT ON TABLE public.review_reports IS
  'Denuncias de opiniones (1 por usuario y opinión). No modifica el estado ni reputación hasta revisión de moderación.';

CREATE TRIGGER trg_review_reports_updated_at
  BEFORE UPDATE ON public.review_reports
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.review_reports ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- Triggers de integridad de opiniones e invitaciones
-- -----------------------------------------------------------------------------

-- A. Validar invitación de un solo uso y bloquear autoevaluación
CREATE OR REPLACE FUNCTION public.validate_review_insert()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_owner_user_id uuid;
  v_invite public.review_invites%ROWTYPE;
BEGIN
  SELECT user_id INTO v_owner_user_id
  FROM public.professional_profiles
  WHERE id = NEW.professional_id;

  IF NEW.submitter_user_id IS NOT NULL AND NEW.submitter_user_id = v_owner_user_id THEN
    RAISE EXCEPTION 'Un profesional no puede calificar su propio perfil.'
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW.invite_id IS NOT NULL THEN
    SELECT * INTO v_invite
    FROM public.review_invites
    WHERE id = NEW.invite_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'La invitación especificada no existe.'
        USING ERRCODE = 'foreign_key_violation';
    END IF;

    IF v_invite.professional_id <> NEW.professional_id THEN
      RAISE EXCEPTION 'La invitación no corresponde a este profesional.'
        USING ERRCODE = 'check_violation';
    END IF;

    IF v_invite.status <> 'active' THEN
      RAISE EXCEPTION 'La invitación no está activa (estado actual: %).', v_invite.status
        USING ERRCODE = 'check_violation';
    END IF;

    IF v_invite.expires_at <= now() THEN
      RAISE EXCEPTION 'La invitación está vencida.'
        USING ERRCODE = 'check_violation';
    END IF;

    NEW.verified_by_invitation = true;

    UPDATE public.review_invites
    SET
      status = 'used',
      used_at = now()
    WHERE id = NEW.invite_id;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_validate_review_insert
  BEFORE INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.validate_review_insert();

-- B. Inmutabilidad del contenido de la opinión (Decisión G / Regla 7)
CREATE OR REPLACE FUNCTION public.protect_review_immutability()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.rating IS DISTINCT FROM OLD.rating
     OR NEW.comment IS DISTINCT FROM OLD.comment
     OR NEW.author_public_name IS DISTINCT FROM OLD.author_public_name
     OR NEW.public_name_mode IS DISTINCT FROM OLD.public_name_mode
     OR NEW.professional_id IS DISTINCT FROM OLD.professional_id
     OR NEW.invite_id IS DISTINCT FROM OLD.invite_id
     OR NEW.verified_by_invitation IS DISTINCT FROM OLD.verified_by_invitation
     OR NEW.consent_accepted_at IS DISTINCT FROM OLD.consent_accepted_at
     OR NEW.consent_text_version IS DISTINCT FROM OLD.consent_text_version THEN
    RAISE EXCEPTION 'No se permite modificar la calificación, el texto ni los datos de origen de una opinión.'
      USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_review_immutability
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.protect_review_immutability();

-- C. Sincronizar agregados de reputación en professional_profiles (Corrección 1 + FOR UPDATE)
-- Cuenta tanto 'published' como 'under_review'; solo 'hidden' (ocultada por moderación) se excluye.
-- Bloquea la fila del profesional (FOR UPDATE) para evitar desfases con inserciones simultáneas.
CREATE OR REPLACE FUNCTION public.sync_professional_reputation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_pro_id uuid;
  v_count integer;
  v_avg numeric(3, 2);
BEGIN
  v_pro_id := COALESCE(NEW.professional_id, OLD.professional_id);

  -- Bloqueo pesimista sobre la fila del profesional para serializar recálculos concurrentes
  PERFORM 1
  FROM public.professional_profiles
  WHERE id = v_pro_id
  FOR UPDATE;

  SELECT
    COUNT(*)::integer,
    COALESCE(ROUND(AVG(rating)::numeric, 2), 0.00)::numeric(3, 2)
  INTO v_count, v_avg
  FROM public.reviews
  WHERE professional_id = v_pro_id
    AND status IN ('published', 'under_review');

  UPDATE public.professional_profiles
  SET
    reviews_count = v_count,
    rating_average = v_avg,
    reputation_score = public.compute_reputation_score(v_count, v_avg)
  WHERE id = v_pro_id;

  RETURN NULL;
END;
$$;

CREATE TRIGGER trg_sync_professional_reputation
  AFTER INSERT OR UPDATE OF status OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.sync_professional_reputation();


-- ===================== 0006_nfc_cards.sql =====================
-- =============================================================================
-- 0006_nfc_cards.sql
-- Lotes de fabricación, tarjetas NFC (/t/[public_code]) e historial de eventos.
-- Decisión F: código público aleatorio independiente del slug y del UID del chip;
-- código de activación almacenado únicamente como hash SHA-256.
-- Corrección 4: nfc_card_events es solo de inserción (bloquea UPDATE/DELETE/TRUNCATE).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. nfc_card_batches: lotes de emisión/fabricación de tarjetas
-- -----------------------------------------------------------------------------
CREATE TABLE public.nfc_card_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_code text NOT NULL UNIQUE CHECK (batch_code ~ '^[A-Z0-9-]{4,24}$'),
  expected_quantity integer NOT NULL CHECK (expected_quantity BETWEEN 1 AND 10000),
  supplier_note text CHECK (supplier_note IS NULL OR char_length(trim(supplier_note)) <= 200),
  created_by_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.nfc_card_batches IS 'Lotes de emisión de tarjetas NFC.';

CREATE TRIGGER trg_nfc_card_batches_updated_at
  BEFORE UPDATE ON public.nfc_card_batches
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.nfc_card_batches ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. nfc_cards: tarjetas físicas vinculables a un perfil profesional
-- Un perfil puede tener varias tarjetas; una tarjeta pertenece como máximo a 1 perfil.
-- -----------------------------------------------------------------------------
CREATE TABLE public.nfc_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.nfc_card_batches(id) ON DELETE RESTRICT,
  -- Código corto aleatorio para /t/[public_code] (excluye caracteres ambiguos 0, O, 1, I, L)
  public_code text NOT NULL UNIQUE CHECK (public_code ~ '^[A-HJ-KM-NP-Z2-9-]{8,16}$'),
  -- Hash SHA-256 del código de activación impreso en el empaque (nunca en claro)
  activation_code_hash text UNIQUE CHECK (
    activation_code_hash IS NULL OR activation_code_hash ~ '^[a-f0-9]{64}$'
  ),
  -- Dato interno opcional de fabricación; NUNCA identificador público ni autenticación
  chip_uid_internal text CHECK (
    chip_uid_internal IS NULL OR char_length(trim(chip_uid_internal)) <= 64
  ),
  label text CHECK (label IS NULL OR char_length(trim(label)) <= 80),
  professional_id uuid REFERENCES public.professional_profiles(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'in_inventory'
    CHECK (status IN ('in_inventory', 'assigned', 'active', 'blocked', 'replaced')),
  linked_at timestamptz,
  blocked_at timestamptz,
  replaced_by_card_id uuid REFERENCES public.nfc_cards(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Reglas de consistencia de estado
  CHECK (status <> 'active' OR professional_id IS NOT NULL),
  CHECK (status <> 'in_inventory' OR professional_id IS NULL),
  CHECK (replaced_by_card_id IS NULL OR replaced_by_card_id <> id)
);

COMMENT ON TABLE public.nfc_cards IS
  'Inventario y ciclo de vida de tarjetas NFC. El código público es independiente del slug y del UID.';
COMMENT ON COLUMN public.nfc_cards.chip_uid_internal IS
  'Dato interno de fabricación; nunca se expone ni se usa como autenticación o identificador público.';

CREATE TRIGGER trg_nfc_cards_updated_at
  BEFORE UPDATE ON public.nfc_cards
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.nfc_cards ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. nfc_card_events: historial cronológico de solo inserción (Corrección 4)
-- -----------------------------------------------------------------------------
CREATE TABLE public.nfc_card_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id uuid NOT NULL REFERENCES public.nfc_cards(id) ON DELETE CASCADE,
  event_type text NOT NULL
    CHECK (event_type IN ('created', 'assigned', 'activated', 'blocked', 'unblocked', 'replaced', 'unlinked')),
  actor_user_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  note text CHECK (note IS NULL OR char_length(trim(note)) <= 300),
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.nfc_card_events IS
  'Bitácora inmutable (append-only) de eventos por tarjeta NFC. No admite UPDATE, DELETE ni TRUNCATE.';

CREATE OR REPLACE FUNCTION public.prevent_nfc_card_events_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'El historial de eventos de tarjetas NFC es de solo lectura y no admite modificaciones, eliminaciones ni truncado.'
    USING ERRCODE = 'insufficient_privilege';
END;
$$;

CREATE TRIGGER trg_prevent_nfc_card_events_row_mutation
  BEFORE UPDATE OR DELETE ON public.nfc_card_events
  FOR EACH ROW EXECUTE FUNCTION public.prevent_nfc_card_events_mutation();

CREATE TRIGGER trg_prevent_nfc_card_events_truncate
  BEFORE TRUNCATE ON public.nfc_card_events
  FOR EACH STATEMENT EXECUTE FUNCTION public.prevent_nfc_card_events_mutation();

REVOKE UPDATE, DELETE, TRUNCATE ON public.nfc_card_events FROM PUBLIC;

DO $$
DECLARE
  v_role text;
BEGIN
  FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated', 'service_role'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = v_role) THEN
      EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE ON public.nfc_card_events FROM %I', v_role);
    END IF;
  END LOOP;
END;
$$;

ALTER TABLE public.nfc_card_events ENABLE ROW LEVEL SECURITY;


-- ===================== 0007_plans_and_subscriptions.sql =====================
-- =============================================================================
-- 0007_plans_and_subscriptions.sql
-- Planes, versiones inmutables en condiciones, suscripciones y enforcement de
-- límites del plan en base de datos (Correcciones 6 y 7).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. plans: identidad estable de cada plan comercial
-- Un plan con suscriptores nunca se elimina; se archiva (`archived`).
-- -----------------------------------------------------------------------------
CREATE TABLE public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (code ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(code) BETWEEN 2 AND 40),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'available', 'archived')),
  display_order smallint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.plans IS 'Catálogo de planes comerciales; el archivo reemplaza al borrado físico.';

CREATE TRIGGER trg_plans_updated_at
  BEFORE UPDATE ON public.plans
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. plan_versions: snapshot versionado de límites y precios referenciales (CLP)
-- -----------------------------------------------------------------------------
CREATE TABLE public.plan_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES public.plans(id) ON DELETE RESTRICT,
  version integer NOT NULL CHECK (version >= 1),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 60),
  description text NOT NULL CHECK (char_length(trim(description)) BETWEEN 5 AND 240),
  -- Precios referenciales en CLP (hipótesis comerciales; pueden ser NULL si aún no se definen)
  reference_monthly_price_clp integer CHECK (
    reference_monthly_price_clp IS NULL OR reference_monthly_price_clp >= 0
  ),
  reference_annual_price_clp integer CHECK (
    reference_annual_price_clp IS NULL OR reference_annual_price_clp >= 0
  ),
  -- Límites funcionales leídos dinámicamente por la app (nunca fijos en código)
  max_services smallint NOT NULL CHECK (max_services BETWEEN 1 AND 100),
  max_gallery_images smallint NOT NULL CHECK (max_gallery_images BETWEEN 1 AND 100),
  max_image_size_bytes integer NOT NULL CHECK (max_image_size_bytes BETWEEN 524288 AND 26214400),
  allowed_image_types text[] NOT NULL DEFAULT ARRAY['image/jpeg', 'image/png', 'image/webp'],
  max_bio_length smallint NOT NULL DEFAULT 500 CHECK (max_bio_length BETWEEN 100 AND 2000),
  -- Días de prueba gratuita configurables por versión (0 si no aplica)
  trial_days smallint NOT NULL DEFAULT 0 CHECK (trial_days BETWEEN 0 AND 365),
  features jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(features) = 'array'),
  is_current_version boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (plan_id, version)
);

COMMENT ON TABLE public.plan_versions IS
  'Versiones inmutables en límites y precios. Para cambiar condiciones se crea una nueva versión.';

-- Corrección 6(a): como máximo una versión vigente por plan
CREATE UNIQUE INDEX uq_plan_versions_one_current
  ON public.plan_versions (plan_id)
  WHERE is_current_version = true;

-- Corrección 6(b): impedir modificar límites o precios en una versión ya creada
CREATE OR REPLACE FUNCTION public.prevent_plan_version_terms_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.plan_id IS DISTINCT FROM OLD.plan_id
     OR NEW.version IS DISTINCT FROM OLD.version
     OR NEW.reference_monthly_price_clp IS DISTINCT FROM OLD.reference_monthly_price_clp
     OR NEW.reference_annual_price_clp IS DISTINCT FROM OLD.reference_annual_price_clp
     OR NEW.max_services IS DISTINCT FROM OLD.max_services
     OR NEW.max_gallery_images IS DISTINCT FROM OLD.max_gallery_images
     OR NEW.max_image_size_bytes IS DISTINCT FROM OLD.max_image_size_bytes
     OR NEW.allowed_image_types IS DISTINCT FROM OLD.allowed_image_types
     OR NEW.max_bio_length IS DISTINCT FROM OLD.max_bio_length
     OR NEW.trial_days IS DISTINCT FROM OLD.trial_days
     OR NEW.features IS DISTINCT FROM OLD.features THEN
    RAISE EXCEPTION 'No se pueden modificar precios ni límites de una versión existente de plan. Crea una nueva versión.'
      USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_prevent_plan_version_terms_mutation
  BEFORE UPDATE ON public.plan_versions
  FOR EACH ROW EXECUTE FUNCTION public.prevent_plan_version_terms_mutation();

CREATE TRIGGER trg_plan_versions_updated_at
  BEFORE UPDATE ON public.plan_versions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.plan_versions ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. subscriptions: suscripción del profesional a una versión específica de plan
-- -----------------------------------------------------------------------------
CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  plan_version_id uuid NOT NULL REFERENCES public.plan_versions(id) ON DELETE RESTRICT,
  status text NOT NULL DEFAULT 'trial'
    CHECK (status IN ('trial', 'active', 'expired', 'canceled')),
  started_at timestamptz NOT NULL DEFAULT now(),
  trial_ends_at timestamptz,
  current_period_ends_at timestamptz NOT NULL,
  canceled_at timestamptz,
  -- Preparación neutra para pasarela futura (ej. Mercado Pago); nunca guarda tarjetas
  external_provider text CHECK (external_provider IS NULL OR external_provider IN ('mercadopago', 'manual')),
  external_subscription_id text,
  external_customer_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (current_period_ends_at >= started_at)
);

COMMENT ON TABLE public.subscriptions IS
  'Suscripciones de profesionales. Conservan la plan_version_id contratada hasta la renovación.';

-- Corrección 6(c): como máximo una suscripción vigente ('trial' o 'active') por profesional
CREATE UNIQUE INDEX uq_subscriptions_one_active_per_pro
  ON public.subscriptions (professional_id)
  WHERE status IN ('trial', 'active');

CREATE TRIGGER trg_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 4. Enforcement de límites del plan en BD (Corrección 7)
-- Si el profesional no tiene suscripción vigente ('trial' o 'active'), se bloquea
-- insertar nuevos servicios o fotografías (sin eliminar los ya existentes).
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.enforce_services_plan_limit()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_max_services integer;
  v_current_count integer;
BEGIN
  -- Serializar inserciones concurrentes para este profesional
  PERFORM 1
  FROM public.professional_profiles
  WHERE id = NEW.professional_id
  FOR UPDATE;

  SELECT pv.max_services
  INTO v_max_services
  FROM public.subscriptions s
  JOIN public.plan_versions pv ON pv.id = s.plan_version_id
  WHERE s.professional_id = NEW.professional_id
    AND s.status IN ('trial', 'active')
    AND (s.current_period_ends_at IS NULL OR s.current_period_ends_at > now())
    AND (
      s.status <> 'trial'
      OR s.trial_ends_at IS NULL
      OR s.trial_ends_at > now()
    )
  LIMIT 1;

  IF v_max_services IS NULL THEN
    RAISE EXCEPTION 'No existe una suscripción vigente (prueba o activa) para agregar nuevos servicios.'
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT COUNT(*)::integer INTO v_current_count
  FROM public.services
  WHERE professional_id = NEW.professional_id;

  IF v_current_count >= v_max_services THEN
    RAISE EXCEPTION 'Se alcanzó el límite de % servicios permitido por el plan vigente.', v_max_services
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_services_plan_limit
  BEFORE INSERT ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.enforce_services_plan_limit();

CREATE OR REPLACE FUNCTION public.enforce_gallery_plan_limit()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  v_max_images integer;
  v_max_bytes integer;
  v_allowed_types text[];
  v_current_count integer;
BEGIN
  PERFORM 1
  FROM public.professional_profiles
  WHERE id = NEW.professional_id
  FOR UPDATE;

  SELECT pv.max_gallery_images, pv.max_image_size_bytes, pv.allowed_image_types
  INTO v_max_images, v_max_bytes, v_allowed_types
  FROM public.subscriptions s
  JOIN public.plan_versions pv ON pv.id = s.plan_version_id
  WHERE s.professional_id = NEW.professional_id
    AND s.status IN ('trial', 'active')
    AND (s.current_period_ends_at IS NULL OR s.current_period_ends_at > now())
    AND (
      s.status <> 'trial'
      OR s.trial_ends_at IS NULL
      OR s.trial_ends_at > now()
    )
  LIMIT 1;

  IF v_max_images IS NULL THEN
    RAISE EXCEPTION 'No existe una suscripción vigente (prueba o activa) para agregar nuevas fotografías.'
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT COUNT(*)::integer INTO v_current_count
  FROM public.gallery
  WHERE professional_id = NEW.professional_id;

  IF v_current_count >= v_max_images THEN
    RAISE EXCEPTION 'Se alcanzó el límite de % fotografías permitido por el plan vigente.', v_max_images
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW.file_size_bytes IS NOT NULL AND NEW.file_size_bytes > v_max_bytes THEN
    RAISE EXCEPTION 'El tamaño de la imagen (% bytes) supera el máximo del plan (% bytes).',
      NEW.file_size_bytes, v_max_bytes
      USING ERRCODE = 'check_violation';
  END IF;

  IF NEW.mime_type IS NOT NULL AND NOT (NEW.mime_type = ANY(v_allowed_types)) THEN
    RAISE EXCEPTION 'El tipo de imagen "%" no está permitido por el plan vigente.', NEW.mime_type
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_gallery_plan_limit
  BEFORE INSERT ON public.gallery
  FOR EACH ROW EXECUTE FUNCTION public.enforce_gallery_plan_limit();


-- ===================== 0008_companies_future.sql =====================
-- =============================================================================
-- 0008_companies_future.sql
-- Estructura mínima futuro-segura para empresas y sus miembros (Decisión K).
-- No construye el módulo; solo evita rehacer tablas existentes más adelante.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. companies: organizaciones que agrupan perfiles y tarjetas corporativas
-- -----------------------------------------------------------------------------
CREATE TABLE public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE
    CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 3 AND 60),
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 100),
  -- RUT u otro identificador tributario interno (opcional, no público por defecto)
  tax_id_internal text CHECK (tax_id_internal IS NULL OR char_length(trim(tax_id_internal)) <= 30),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.companies IS
  'Entidad base para cuentas de empresas futuras (sin interfaz en MVP).';

CREATE TRIGGER trg_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. company_members: pertenencia de cuentas a una empresa
-- -----------------------------------------------------------------------------
CREATE TABLE public.company_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'admin', 'member')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (company_id, profile_id)
);

COMMENT ON TABLE public.company_members IS
  'Relación N:M entre empresas y cuentas de usuario con rol interno.';

CREATE TRIGGER trg_company_members_updated_at
  BEFORE UPDATE ON public.company_members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.company_members ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 3. Vinculación opcional desde perfiles profesionales y tarjetas NFC
-- -----------------------------------------------------------------------------
ALTER TABLE public.professional_profiles
  ADD COLUMN company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL;

ALTER TABLE public.nfc_cards
  ADD COLUMN company_id uuid REFERENCES public.companies(id) ON DELETE SET NULL;



-- ===================== 0009_audit_log_and_metrics.sql =====================
-- =============================================================================
-- 0009_audit_log_and_metrics.sql
-- Registro inmutable de acciones administrativas (solo inserción, bloqueando
-- UPDATE, DELETE y TRUNCATE — Corrección 4) y contadores agregados diarios.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. admin_audit_logs: registro inmutable de acciones sensibles (Decisión G)
-- No admite UPDATE, DELETE ni TRUNCATE (trigger por fila + sentencia + REVOKE).
-- -----------------------------------------------------------------------------
CREATE TABLE public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  actor_role text NOT NULL CHECK (actor_role IN ('super_admin', 'moderator', 'support')),
  action_type text NOT NULL CHECK (char_length(trim(action_type)) BETWEEN 3 AND 60),
  target_type text NOT NULL CHECK (char_length(trim(target_type)) BETWEEN 2 AND 40),
  target_id uuid,
  target_label text NOT NULL CHECK (char_length(trim(target_label)) BETWEEN 2 AND 160),
  reason text NOT NULL CHECK (char_length(trim(reason)) BETWEEN 8 AND 300),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.admin_audit_logs IS
  'Bitácora inmutable (append-only) de acciones administrativas. Nunca admite UPDATE, DELETE ni TRUNCATE.';

CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  RAISE EXCEPTION 'El registro de acciones administrativas es de solo lectura y no admite modificaciones, eliminaciones ni truncado.'
    USING ERRCODE = 'insufficient_privilege';
END;
$$;

CREATE TRIGGER trg_prevent_audit_log_mutation
  BEFORE UPDATE OR DELETE ON public.admin_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_log_mutation();

CREATE TRIGGER trg_prevent_audit_log_truncate
  BEFORE TRUNCATE ON public.admin_audit_logs
  FOR EACH STATEMENT EXECUTE FUNCTION public.prevent_audit_log_mutation();

-- Revocación explícita para PUBLIC y roles estándar de Supabase (Corrección 4)
REVOKE UPDATE, DELETE, TRUNCATE ON public.admin_audit_logs FROM PUBLIC;

DO $$
DECLARE
  v_role text;
BEGIN
  FOREACH v_role IN ARRAY ARRAY['anon', 'authenticated', 'service_role'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = v_role) THEN
      EXECUTE format('REVOKE UPDATE, DELETE, TRUNCATE ON public.admin_audit_logs FROM %I', v_role);
    END IF;
  END LOOP;
END;
$$;

ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- -----------------------------------------------------------------------------
-- 2. profile_daily_metrics: estadísticas agregadas diarias sin datos personales
-- Respalda /panel/estadisticas (Etapa 5B) cumpliendo minimización (Ley 21.719).
-- -----------------------------------------------------------------------------
CREATE TABLE public.profile_daily_metrics (
  professional_id uuid NOT NULL REFERENCES public.professional_profiles(id) ON DELETE CASCADE,
  metric_date date NOT NULL,
  metric_type text NOT NULL
    CHECK (metric_type IN ('profile_view', 'whatsapp_click', 'card_or_qr_scan', 'profile_share')),
  count integer NOT NULL DEFAULT 0 CHECK (count >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (professional_id, metric_date, metric_type)
);

COMMENT ON TABLE public.profile_daily_metrics IS
  'Totales diarios agregados por perfil. No almacena IPs, cookies ni datos de visitantes.';

CREATE TRIGGER trg_profile_daily_metrics_updated_at
  BEFORE UPDATE ON public.profile_daily_metrics
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.profile_daily_metrics ENABLE ROW LEVEL SECURITY;


-- ===================== 0010_indexes_and_search.sql =====================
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


-- ===================== 0011_auth_profile_trigger.sql =====================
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



-- ===================== seed.sql =====================
-- =============================================================================
-- supabase/seed.sql
-- Datos iniciales reales de catálogo y geografía de Chile (SIN personas reales).
-- Idempotente: seguro de ejecutar sobre una base recién migrada.
-- Fuente geográfica: Código Único Territorial (CUT) oficial SUBDERE / INE Chile.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Las 16 regiones oficiales de Chile
-- -----------------------------------------------------------------------------
INSERT INTO public.regions (cut_code, slug, name, short_name, display_order) VALUES
  ('15', 'arica-y-parinacota', 'Región de Arica y Parinacota', 'Arica y Parinacota', 1),
  ('01', 'tarapaca', 'Región de Tarapacá', 'Tarapacá', 2),
  ('02', 'antofagasta', 'Región de Antofagasta', 'Antofagasta', 3),
  ('03', 'atacama', 'Región de Atacama', 'Atacama', 4),
  ('04', 'coquimbo', 'Región de Coquimbo', 'Coquimbo', 5),
  ('05', 'valparaiso', 'Región de Valparaíso', 'Valparaíso', 6),
  ('13', 'metropolitana', 'Región Metropolitana de Santiago', 'Metropolitana', 7),
  ('06', 'ohiggins', 'Región del Libertador General Bernardo O''Higgins', 'O''Higgins', 8),
  ('07', 'maule', 'Región del Maule', 'Maule', 9),
  ('16', 'nuble', 'Región de Ñuble', 'Ñuble', 10),
  ('08', 'biobio', 'Región del Biobío', 'Biobío', 11),
  ('09', 'araucania', 'Región de La Araucanía', 'La Araucanía', 12),
  ('14', 'los-rios', 'Región de Los Ríos', 'Los Ríos', 13),
  ('10', 'los-lagos', 'Región de Los Lagos', 'Los Lagos', 14),
  ('11', 'aysen', 'Región de Aysén del General Carlos Ibáñez del Campo', 'Aysén', 15),
  ('12', 'magallanes', 'Región de Magallanes y de la Antártica Chilena', 'Magallanes', 16)
ON CONFLICT (cut_code) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 2. Comunas iniciales (Provincia del Biobío completa + capitales regionales)
-- Lanzamiento inicial: Los Ángeles habilitada (`launch_enabled = true`).
-- -----------------------------------------------------------------------------
INSERT INTO public.communes (region_id, cut_code, slug, name, is_active, launch_enabled)
SELECT r.id, v.cut_code, v.slug, v.name, v.is_active, v.launch_enabled
FROM (VALUES
  -- Provincia del Biobío (14 comunas)
  ('08', '08301', 'los-angeles', 'Los Ángeles', true, true),
  ('08', '08302', 'antuco', 'Antuco', true, false),
  ('08', '08303', 'cabrero', 'Cabrero', true, false),
  ('08', '08304', 'laja', 'Laja', true, false),
  ('08', '08305', 'mulchen', 'Mulchén', true, false),
  ('08', '08306', 'nacimiento', 'Nacimiento', true, false),
  ('08', '08307', 'negrete', 'Negrete', true, false),
  ('08', '08308', 'quilaco', 'Quilaco', true, false),
  ('08', '08309', 'quilleco', 'Quilleco', true, false),
  ('08', '08310', 'san-rosendo', 'San Rosendo', true, false),
  ('08', '08311', 'santa-barbara', 'Santa Bárbara', true, false),
  ('08', '08312', 'tucapel', 'Tucapel', true, false),
  ('08', '08313', 'yumbel', 'Yumbel', true, false),
  ('08', '08314', 'alto-biobio', 'Alto Biobío', true, false),
  -- Gran Concepción (Biobío)
  ('08', '08101', 'concepcion', 'Concepción', true, false),
  ('08', '08110', 'talcahuano', 'Talcahuano', true, false),
  ('08', '08108', 'san-pedro-de-la-paz', 'San Pedro de la Paz', true, false),
  ('08', '08103', 'chiguayante', 'Chiguayante', true, false),
  -- Otras capitales y comunas de referencia
  ('16', '16101', 'chillan', 'Chillán', true, false),
  ('09', '09101', 'temuco', 'Temuco', true, false),
  ('13', '13101', 'santiago', 'Santiago', true, false),
  ('13', '13120', 'nunoa', 'Ñuñoa', true, false),
  ('13', '13123', 'providencia', 'Providencia', true, false),
  ('05', '05101', 'valparaiso', 'Valparaíso', true, false),
  ('05', '05109', 'vina-del-mar', 'Viña del Mar', true, false)
) AS v(region_cut, cut_code, slug, name, is_active, launch_enabled)
JOIN public.regions r ON r.cut_code = v.region_cut
ON CONFLICT (cut_code) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 3. Categorías acordadas en Etapa 3 (Corrección 9a) y especialidades iniciales
-- Slugs estrictamente coherentes con el nombre de cada categoría.
-- -----------------------------------------------------------------------------
INSERT INTO public.categories (slug, name, plural_name, description, display_order) VALUES
  ('electricistas', 'Electricistas', 'Electricistas', 'Instalaciones domiciliarias, tableros, iluminación y diagnóstico de fallas.', 1),
  ('gasfiteres', 'Gasfíteres', 'Gasfíteres', 'Reparación de filtraciones, grifería, artefactos y mantención de calefont.', 2),
  ('maestros-de-construccion', 'Maestros de construcción', 'Maestros de construcción', 'Obras menores, carpintería, pintura, cerámica, ampliaciones y reparaciones del hogar.', 3),
  ('tecnicos-y-mecanicos', 'Técnicos y mecánicos', 'Técnicos y mecánicos', 'Climatización, electrodomésticos, mantenimiento técnico y mecánica general.', 4),
  ('disenadores', 'Diseñadores', 'Diseñadores', 'Identidad visual, diseño gráfico, catálogos y piezas digitales para negocios locales.', 5),
  ('otros-profesionales-independientes', 'Otros profesionales independientes', 'Otros profesionales independientes', 'Otros oficios y servicios independientes prestados por cuenta propia.', 6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.specialties (category_id, slug, name)
SELECT c.id, v.slug, v.name
FROM (VALUES
  ('electricistas', 'tableros-electricos', 'Tableros eléctricos'),
  ('electricistas', 'iluminacion-domiciliaria', 'Iluminación domiciliaria'),
  ('electricistas', 'fallas-y-cortes', 'Fallas y cortes'),
  ('gasfiteres', 'filtraciones', 'Detección de filtraciones'),
  ('gasfiteres', 'calefont', 'Mantención de calefont'),
  ('gasfiteres', 'griferia', 'Grifería y artefactos'),
  ('maestros-de-construccion', 'pintura-y-terminaciones', 'Pintura y terminaciones'),
  ('maestros-de-construccion', 'carpinteria-y-muebles', 'Carpintería y muebles a medida'),
  ('maestros-de-construccion', 'remodelaciones-y-ampliaciones', 'Remodelaciones y ampliaciones'),
  ('tecnicos-y-mecanicos', 'climatizacion-y-aire', 'Climatización y aire acondicionado'),
  ('tecnicos-y-mecanicos', 'electrodomesticos', 'Reparación de electrodomésticos'),
  ('tecnicos-y-mecanicos', 'mecanica-automotriz', 'Mecánica automotriz'),
  ('disenadores', 'identidad-visual', 'Identidad visual'),
  ('disenadores', 'redes-y-catalogos', 'Piezas digitales y catálogos'),
  ('otros-profesionales-independientes', 'asesorias-y-servicios-generales', 'Asesorías y servicios generales')
) AS v(category_slug, slug, name)
JOIN public.categories c ON c.slug = v.category_slug
ON CONFLICT (category_id, slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 4. Palabras reservadas de slug — FUENTE ÚNICA DE VERDAD en BD
-- Nota: `src/lib/utils/slug.ts` mantiene un espejo liviano para feedback inmediato
-- en el navegador; la autoridad definitiva reside en esta tabla + trigger en BD.
-- -----------------------------------------------------------------------------
INSERT INTO public.reserved_slugs (slug) VALUES
  ('admin'), ('administracion'), ('panel'), ('dashboard'),
  ('login'), ('iniciar-sesion'), ('registro'), ('recuperar'),
  ('api'), ('opinar'), ('profesionales'), ('planes'), ('precios'),
  ('tarjetas'), ('nfc'), ('qr'), ('ayuda'), ('soporte'), ('contacto'),
  ('terminos'), ('privacidad'), ('legal'), ('sobre'), ('nosotros'),
  ('blog'), ('dev'), ('p'), ('t'), ('u'), ('app'), ('www'),
  ('mepresento'), ('static'), ('assets'), ('public'), ('auth'),
  ('callback'), ('logout'), ('salir'), ('cuenta'), ('perfil'),
  ('servicios'), ('galeria'), ('opiniones'), ('estadisticas'),
  ('suscripcion'), ('configuracion')
ON CONFLICT (slug) DO NOTHING;

-- -----------------------------------------------------------------------------
-- 5. Planes y versiones iniciales (Correcciones 9b y 9c)
-- - Precios referenciales según especificación original (hipótesis comerciales):
--   Básico: $3.990 mensual / $39.990 anual + 90 días de prueba gratuita.
--   Plus:   $6.990 mensual / $69.990 anual (borrador / próximamente).
-- - NOTA IMPORTANTE: Los límites actuales (6 servicios, 6 fotografías en Básico;
--   20 servicios, 24 fotografías en Plus) son VALORES PROVISIONALES y pueden
--   ajustarse creando una nueva versión en `plan_versions` sin tocar código.
-- -----------------------------------------------------------------------------
INSERT INTO public.plans (code, status, display_order) VALUES
  ('basico', 'available', 1),
  ('plus', 'draft', 2)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.plan_versions (
  plan_id,
  version,
  name,
  description,
  reference_monthly_price_clp,
  reference_annual_price_clp,
  max_services,
  max_gallery_images,
  max_image_size_bytes,
  allowed_image_types,
  max_bio_length,
  trial_days,
  features,
  is_current_version
)
SELECT
  p.id,
  1,
  v.name,
  v.description,
  v.monthly,
  v.annual,
  v.max_services,
  v.max_gallery,
  v.max_bytes,
  ARRAY['image/jpeg', 'image/png', 'image/webp'],
  500,
  v.trial_days,
  v.features::jsonb,
  true
FROM (VALUES
  (
    'basico',
    'Plan Básico',
    'Todo lo esencial para mostrar tu oficio, compartir tu QR y recibir contactos por WhatsApp.',
    3990,
    39990,
    6, -- Valor provisional
    6, -- Valor provisional
    5242880,
    90, -- Prueba gratuita inicial de 90 días
    '["Perfil público con enlace propio y código QR descargable","Hasta 6 servicios publicados","Hasta 6 fotografías de trabajos","Opiniones verificadas por invitación","Botón directo a tu WhatsApp"]'
  ),
  (
    'plus',
    'Plan Plus',
    'Mayor capacidad de portafolio, múltiples tarjetas NFC y estadísticas ampliadas.',
    6990,
    69990,
    20, -- Valor provisional
    24, -- Valor provisional
    8388608,
    0,
    '["Todo lo incluido en el Plan Básico","Hasta 20 servicios publicados","Hasta 24 fotografías de trabajos","Soporte para múltiples tarjetas NFC","Estadísticas ampliadas por período"]'
  )
) AS v(code, name, description, monthly, annual, max_services, max_gallery, max_bytes, trial_days, features)
JOIN public.plans p ON p.code = v.code
ON CONFLICT (plan_id, version) DO NOTHING;


