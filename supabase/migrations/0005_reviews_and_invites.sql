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
