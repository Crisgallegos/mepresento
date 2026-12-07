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

