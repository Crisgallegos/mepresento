-- =============================================================================
-- 0016_expand_categories_and_specialties.sql
-- Amplía el catálogo de rubros/categorías y especialidades para cubrir la
-- mayoría de profesiones y oficios independientes en Chile.
-- Idempotente: seguro de ejecutar múltiples veces en Supabase SQL Editor.
-- =============================================================================

-- Mueve "Otros profesionales independientes" al final del listado
UPDATE public.categories
SET display_order = 99
WHERE slug = 'otros-profesionales-independientes';

-- Nuevas categorías (mantiene intactas las 6 iniciales de seed.sql)
INSERT INTO public.categories (slug, name, plural_name, description, display_order) VALUES
  ('carpinteria-y-muebleria', 'Carpintería y mueblería', 'Carpinteros y mueblistas', 'Muebles a medida, closets, cocinas, puertas, pisos y reparaciones en madera.', 6),
  ('pintura-y-terminaciones', 'Pintura y terminaciones', 'Pintores y terminaciones', 'Pintura interior y exterior, papel mural, empaste, yeso y terminaciones finas.', 7),
  ('climatizacion-y-refrigeracion', 'Climatización y refrigeración', 'Técnicos en climatización', 'Instalación y mantención de aire acondicionado, estufas a pellet y refrigeración.', 8),
  ('jardineria-y-paisajismo', 'Jardinería y paisajismo', 'Jardineros y paisajistas', 'Mantención de jardines, poda, riego automático, pasto y diseño de áreas verdes.', 9),
  ('limpieza-y-mantencion', 'Limpieza y mantención', 'Servicios de limpieza', 'Aseo profundo de hogares y oficinas, lavado de tapices, alfombras y vidrios.', 10),
  ('fletes-y-mudanzas', 'Fletes y mudanzas', 'Fletes y mudanzas', 'Traslado de muebles, mudanzas domiciliarias, despachos locales y retiro de escombros.', 11),
  ('cerrajeria-y-seguridad', 'Cerrajería y seguridad', 'Cerrajeros y seguridad', 'Apertura y cambio de chapas, portones automáticos, alarmas y cámaras CCTV.', 12),
  ('tecnologia-y-soporte-ti', 'Tecnología y soporte TI', 'Técnicos TI y desarrolladores', 'Reparación de computadores y celulares, redes Wi-Fi, desarrollo web y soporte técnico.', 13),
  ('fotografia-y-video', 'Fotografía y video', 'Fotógrafos y realizadores', 'Fotografía de eventos, retratos, productos, edición audiovisual y drones.', 14),
  ('belleza-y-estetica', 'Belleza y estética', 'Profesionales de belleza', 'Peluquería, barbería, manicure, maquillaje profesional y tratamientos estéticos.', 15),
  ('salud-y-bienestar', 'Salud y bienestar', 'Profesionales de la salud', 'Kinesiología, nutrición, psicología, enfermería a domicilio, podología y masoterapia.', 16),
  ('clases-y-educacion', 'Clases y educación', 'Profesores y tutores', 'Clases particulares escolares y universitarias, idiomas, música y preparación PAES.', 17),
  ('legal-y-contabilidad', 'Legal y contabilidad', 'Abogados y contadores', 'Asesoría jurídica, contabilidad para pymes, impuestos, boletas y trámites.', 18),
  ('eventos-y-gastronomia', 'Eventos y gastronomía', 'Eventos y gastronomía', 'Banquetería, repostería artesanal, chef a domicilio, DJ, animación y decoración.', 19),
  ('mascotas-y-veterinaria', 'Mascotas y veterinaria', 'Servicios para mascotas', 'Veterinaria a domicilio, peluquería canina, adiestramiento y paseo de mascotas.', 20)
ON CONFLICT (slug) DO NOTHING;

-- Especialidades iniciales para cada nueva categoría
INSERT INTO public.specialties (category_id, slug, name)
SELECT c.id, v.slug, v.name
FROM (VALUES
  ('carpinteria-y-muebleria', 'muebles-a-medida', 'Muebles a medida y closets'),
  ('carpinteria-y-muebleria', 'cocinas-y-cubiertas', 'Muebles de cocina'),
  ('carpinteria-y-muebleria', 'puertas-y-pisos', 'Instalación de puertas y pisos'),

  ('pintura-y-terminaciones', 'pintura-interior-exterior', 'Pintura interior y exterior'),
  ('pintura-y-terminaciones', 'empaste-y-yeso', 'Empaste, tabiquería y yeso'),
  ('pintura-y-terminaciones', 'ceramica-y-porcelanato', 'Cerámica y porcelanato'),

  ('climatizacion-y-refrigeracion', 'aire-acondicionado', 'Instalación y mantención de aire acondicionado'),
  ('climatizacion-y-refrigeracion', 'estufas-y-calefaccion', 'Estufas a pellet y calefacción'),
  ('climatizacion-y-refrigeracion', 'refrigeracion-comercial', 'Refrigeración comercial'),

  ('jardineria-y-paisajismo', 'mantencion-jardines', 'Mantención de jardines y corte de pasto'),
  ('jardineria-y-paisajismo', 'riego-automatico', 'Riego automático'),
  ('jardineria-y-paisajismo', 'poda-y-paisajismo', 'Poda y diseño de áreas verdes'),

  ('limpieza-y-mantencion', 'aseo-profundo', 'Aseo profundo de casas y departamentos'),
  ('limpieza-y-mantencion', 'lavado-tapices', 'Lavado de sillones, tapices y alfombras'),
  ('limpieza-y-mantencion', 'limpieza-oficinas', 'Limpieza de oficinas y locales'),

  ('fletes-y-mudanzas', 'mudanzas-hogar', 'Mudanzas domiciliarias'),
  ('fletes-y-mudanzas', 'fletes-locales', 'Fletes y traslados locales'),
  ('fletes-y-mudanzas', 'retiro-escombros', 'Retiro de escombros y cachureos'),

  ('cerrajeria-y-seguridad', 'cerrajeria-domicilio', 'Cerrajería y cambio de chapas'),
  ('cerrajeria-y-seguridad', 'camaras-y-alarmas', 'Cámaras de seguridad y alarmas'),
  ('cerrajeria-y-seguridad', 'portones-automaticos', 'Portones automáticos y citofonía'),

  ('tecnologia-y-soporte-ti', 'reparacion-pc-celulares', 'Reparación de computadores y celulares'),
  ('tecnologia-y-soporte-ti', 'redes-y-wifi', 'Instalación de redes y Wi-Fi'),
  ('tecnologia-y-soporte-ti', 'desarrollo-web', 'Sitios web y soporte digital'),

  ('fotografia-y-video', 'eventos-y-matrimonios', 'Fotografía de eventos y matrimonios'),
  ('fotografia-y-video', 'retratos-y-productos', 'Retratos y fotografía de productos'),
  ('fotografia-y-video', 'video-y-drones', 'Video comercial y drones'),

  ('belleza-y-estetica', 'peluqueria-y-barberia', 'Peluquería y barbería'),
  ('belleza-y-estetica', 'manicure-y-pestanas', 'Manicure, pedicure y pestañas'),
  ('belleza-y-estetica', 'maquillaje-profesional', 'Maquillaje y peinado para eventos'),

  ('salud-y-bienestar', 'kinesiologia-domicilio', 'Kinesiología a domicilio'),
  ('salud-y-bienestar', 'psicologia-y-nutricion', 'Psicología y nutrición'),
  ('salud-y-bienestar', 'podologia-y-masoterapia', 'Podología y masoterapia'),

  ('clases-y-educacion', 'clases-escolares-paes', 'Reforzamiento escolar y PAES'),
  ('clases-y-educacion', 'idiomas', 'Clases de inglés y otros idiomas'),
  ('clases-y-educacion', 'musica-y-arte', 'Clases de música y arte'),

  ('legal-y-contabilidad', 'asesoria-legal', 'Abogados y asesoría legal'),
  ('legal-y-contabilidad', 'contabilidad-pymes', 'Contabilidad, SII y pymes'),

  ('eventos-y-gastronomia', 'banqueteria-y-catering', 'Banquetería y catering'),
  ('eventos-y-gastronomia', 'reposteria-artesanal', 'Tortas y repostería artesanal'),
  ('eventos-y-gastronomia', 'dj-y-animacion', 'DJ, música y animación'),

  ('mascotas-y-veterinaria', 'veterinaria-domicilio', 'Veterinaria a domicilio'),
  ('mascotas-y-veterinaria', 'peluqueria-canina', 'Peluquería canina y felina'),
  ('mascotas-y-veterinaria', 'adiestramiento-paseo', 'Adiestramiento y paseo de perros')
) AS v(category_slug, slug, name)
JOIN public.categories c ON c.slug = v.category_slug
ON CONFLICT (category_id, slug) DO NOTHING;
