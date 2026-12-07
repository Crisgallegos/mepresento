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

