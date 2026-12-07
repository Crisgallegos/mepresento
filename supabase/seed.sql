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
