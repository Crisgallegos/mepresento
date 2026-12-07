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

