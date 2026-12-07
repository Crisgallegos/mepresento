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
