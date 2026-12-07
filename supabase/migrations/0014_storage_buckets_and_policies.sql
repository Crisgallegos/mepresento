-- =============================================================================
-- 0014_storage_buckets_and_policies.sql (Etapa 7D) — REVISAR Y APLICAR MANUALMENTE
-- Bucket público `professional-media` para avatares, portadas y galería de trabajos,
-- con límites de tamaño/MIME a nivel de bucket y políticas RLS estrictas por carpeta.
-- Estructura obligatoria de rutas:
--   {user_id}/avatar/{archivo}
--   {user_id}/cover/{archivo}
--   {user_id}/gallery/{archivo}
-- =============================================================================

INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
) VALUES (
  'professional-media',
  'professional-media',
  true,
  5242880, -- 5 MB (coherente con plan_versions.max_image_size_bytes)
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Limpieza idempotente por si se re-ejecuta en entorno de desarrollo
DROP POLICY IF EXISTS professional_media_select_public ON storage.objects;
DROP POLICY IF EXISTS professional_media_insert_own ON storage.objects;
DROP POLICY IF EXISTS professional_media_update_own ON storage.objects;
DROP POLICY IF EXISTS professional_media_delete_own_or_mod ON storage.objects;

-- 1. Lectura pública de imágenes del bucket (perfiles /p/[slug] y directorio)
CREATE POLICY professional_media_select_public
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'professional-media');

-- 2. Subida: solo usuario autenticado dentro de su propia carpeta y subcarpetas válidas
CREATE POLICY professional_media_insert_own
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'professional-media'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
    AND (storage.foldername(name))[2] IN ('avatar', 'cover', 'gallery')
  );

-- 3. Actualización (reemplazo): solo dueño de su carpeta
CREATE POLICY professional_media_update_own
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'professional-media'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
    AND (storage.foldername(name))[2] IN ('avatar', 'cover', 'gallery')
  )
  WITH CHECK (
    bucket_id = 'professional-media'
    AND (storage.foldername(name))[1] = (select auth.uid())::text
    AND (storage.foldername(name))[2] IN ('avatar', 'cover', 'gallery')
  );

-- 4. Eliminación: dueño de su carpeta o moderación (super_admin / moderator)
CREATE POLICY professional_media_delete_own_or_mod
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'professional-media'
    AND (
      (
        (storage.foldername(name))[1] = (select auth.uid())::text
        AND (storage.foldername(name))[2] IN ('avatar', 'cover', 'gallery')
      )
      OR public.has_admin_role(ARRAY['super_admin', 'moderator'])
    )
  );
