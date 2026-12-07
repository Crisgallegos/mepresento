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
