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
