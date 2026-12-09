-- =============================================================================
-- 0017_auto_publish_profiles.sql
-- Permite la publicación automática inmediata de perfiles profesionales que
-- cumplen los requisitos mínimos (auto-publicación con filtros + moderación
-- posterior desde /admin), manteniendo bloqueados:
--   - reactivarse si el perfil fue suspendido por administración (`suspended`)
--   - modificar `is_sponsored`, `rating_average`, `reviews_count`, `reputation_score`
-- =============================================================================

-- 1. Actualizar política INSERT en professional_profiles para permitir 'published'
--    cuando cumple requisitos mínimos reales (nombre, bio >= 20 chars y WhatsApp).
DROP POLICY IF EXISTS professional_profiles_insert_own ON public.professional_profiles;

CREATE POLICY professional_profiles_insert_own ON public.professional_profiles
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (select auth.uid())
    AND (
      status IN ('draft', 'pending_review')
      OR (
        status = 'published'
        AND char_length(trim(display_name)) >= 3
        AND char_length(trim(bio)) >= 20
        AND char_length(trim(whatsapp_phone)) >= 11
      )
    )
    AND is_sponsored = false
    AND rating_average = 0.00
    AND reviews_count = 0
    AND reputation_score = 0.0000
    AND deleted_at IS NULL
  );

-- 2. Actualizar trigger de resguardo en UPDATE:
--    - Mantiene 100% protegidos los campos administrativos y de reputación.
--    - Impide quitarse una suspensión o autosuspenderse.
--    - Permite pasar de 'draft'/'pending_review' a 'published' si cumple requisitos mínimos.
CREATE OR REPLACE FUNCTION public.protect_professional_profile_admin_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF current_user = 'authenticated'
     AND pg_trigger_depth() = 1
     AND NOT public.has_admin_role(ARRAY['super_admin', 'moderator']) THEN
    IF NEW.user_id IS DISTINCT FROM OLD.user_id
       OR NEW.is_sponsored IS DISTINCT FROM OLD.is_sponsored
       OR NEW.rating_average IS DISTINCT FROM OLD.rating_average
       OR NEW.reviews_count IS DISTINCT FROM OLD.reviews_count
       OR NEW.reputation_score IS DISTINCT FROM OLD.reputation_score
       OR NEW.deleted_at IS DISTINCT FROM OLD.deleted_at THEN
      RAISE EXCEPTION 'No tienes permisos para modificar campos administrativos o de reputación del perfil.'
        USING ERRCODE = 'insufficient_privilege';
    END IF;

    IF NEW.status IS DISTINCT FROM OLD.status THEN
      -- Nunca puede quitarse una suspensión ni autosuspenderse
      IF OLD.status = 'suspended' OR NEW.status = 'suspended' THEN
        RAISE EXCEPTION 'El cambio de estado del perfil requiere revisión administrativa.'
          USING ERRCODE = 'insufficient_privilege';
      END IF;

      -- Si pasa a 'published', exigir mínimos de completitud también en BD
      IF NEW.status = 'published' AND (
        char_length(trim(NEW.display_name)) < 3
        OR char_length(trim(NEW.bio)) < 20
        OR char_length(trim(NEW.whatsapp_phone)) < 11
      ) THEN
        RAISE EXCEPTION 'Completa los datos mínimos de tu perfil antes de publicarlo.'
          USING ERRCODE = 'check_violation';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
