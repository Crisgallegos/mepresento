# Registro de decisiones técnicas

## 001: Fase de interfaces antes de Supabase
Se diseñan las pantallas con datos de ejemplo antes de crear tablas.
Motivo: cambiar un diseño es barato, cambiar una BD con datos no.
Regla: los datos falsos viven solo en `src/lib/mock/` y se acceden
mediante funciones en `src/lib/data/`.

## 002: Tailwind con tokens en CSS
La paleta se define en `globals.css` con `@theme` (Tailwind v4).
`brand-600` = #2563EB, `brand-950` = #172554, `surface` = #F8FAFC.

## 003: Sin backend independiente
Next.js (Server Components, Server Actions, Route Handlers) + Supabase.

## Versiones instaladas (Etapa 0)
- Node usado para verificar: 22.x
- next: 16.4.6
- react: 19.3.0
- tailwindcss: 4.3.3

## 004: Grupo de rutas `(public)` para layout comercial
Las rutas públicas se agrupan en `src/app/(public)/` con su propio `layout.tsx` que incluye `Navbar` y `Footer`.
Motivo: mantener `/dev/componentes` (y futuras áreas como el panel profesional) aislados sin arrastrar la navegación comercial pública.

## 005: Separación estricta entre `mock/`, `data/` y `types/`
Los tipos base (`Professional`, `Service`, `Review`, `Category`, `Commune`) viven en `src/types/index.ts` reflejando la estructura de tablas futura. Todo contenido de ejemplo reside en `src/lib/mock/` y solo se accede mediante funciones en `src/lib/data/`.
Motivo: cuando se integre Supabase, los componentes de interfaz no se modifican y solo se reemplaza la implementación en `src/lib/data/`.

## 006: `ProfessionalCard` reutilizable
`src/components/profile/ProfessionalCard.tsx` encapsula la tarjeta de perfil profesional reutilizando `Card`, `Badge`, `Stars` y `ButtonLink` de `src/components/ui/`.
Motivo: se usa tanto en la vista previa de la landing como en el futuro directorio público de profesionales.

## 007: Compatibilidad con `cacheComponents` y Client Components mínimos
Con `cacheComponents: true` en Next.js 16, el año dinámico del `Footer` se resuelve mediante un subcomponente `CurrentYear` con `"use cache"` y `cacheLife("days")` para no bloquear el prerender estático. Además, `"use client"` se limita exclusivamente a componentes con estado interactivo imprescindible.

## 008: Configuración centralizada de contacto (`src/lib/config/site.ts`)
Los canales públicos de contacto de mepresento (`email` y `whatsappNumber`) viven en `src/lib/config/site.ts` en `null` mientras estén pendientes de definir.
Motivo: evitar datos hardcodeados en componentes y asegurar que `WhatsAppFloat` no se renderice hasta contar con un número real.

## 009: Grupo de rutas `(profile)` para `/p/[slug]` y pendientes de Etapa 2
El perfil público usa el route group `src/app/(profile)/` con cabecera ligera sin menú comercial, optimizada para quien llega al escanear un QR o acercar una tarjeta NFC. El visor de galería usa `<dialog>` HTML nativo sin dependencias externas.
Pendientes diferidos a etapas con backend/panel:
- Generación de código QR real del perfil (se decidirá la librería en la etapa del panel).
- Acción "Reportar perfil" (omitida en la interfaz hasta tener persistencia real en Supabase).
- Datos estructurados JSON-LD de calificaciones (omitidos mientras los datos sean de ejemplo para no presentarlos como reales ante buscadores).

## 010: Orden por reputación mediante promedio bayesiano (Etapa 3)
En `searchProfessionals`, el orden por defecto (`reputacion`) calcula internamente un puntaje ponderado $S = (v \cdot R + m \cdot C) / (v + m)$ con $m = 5$ opiniones y $C = 4{,}2$, manteniendo intactos en pantalla el promedio real $R$ y la cantidad $v$. Los perfiles sin opiniones ($v = 0$) nunca se excluyen, pero siempre se listan después de los perfiles con $v \ge 1$.
Motivo: impedir que una sola opinión de 5,0 supere a profesionales con trayectoria respaldada por múltiples trabajos evaluados.

## 011: Estado del directorio en URL (`searchParams`) y paginación por enlaces
`/profesionales` y `/profesionales/[categoria]` comparten `DirectoryView` y leen `q`, `categoria`, `especialidad`, `region`, `comuna`, `orden` y `pagina` en servidor (`PAGE_SIZE = 12`), construyendo enlaces canónicos con `buildDirectoryHref` que omiten valores por defecto (`orden=reputacion`, `pagina=1`).
Motivo: URLs compartibles, indexables y compatibles con `<Suspense>` bajo `cacheComponents` + `partialPrefetching` en Next.js 16.

## 012: Separación estricta de perfiles patrocinados
El campo `isSponsored` se modela separado de la reputación. `SponsoredStrip` se muestra únicamente en un bloque diferenciado con `Badge` tono `sponsored` ("Patrocinado") en la primera página y jamás intercala, resta cupos ni altera el orden del listado orgánico (`ResultsList`).


---

## Etapa 5A — Panel profesional (estructura, perfil, servicios y galería)

### 1. Reglas del slug (`src/lib/utils/slug.ts`)
- **Formato permitido:** minúsculas ASCII (`a-z`), dígitos (`0-9`) y guiones simples (`-`), entre 3 y 50 caracteres (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`).
- **Normalización (`normalizeSlug`):** descomposición `NFD`, eliminación de diacríticos (`á` → `a`, `ñ` → `n`), conversión a minúsculas, reemplazo de caracteres no alfanuméricos por `-` y recorte de guiones en extremos.
- **Palabras reservadas (`RESERVED_SLUGS`):** rutas del sistema (`admin`, `panel`, `login`, `registro`, `recuperar`, `api`, `opinar`, `profesionales`, `planes`, `tarjetas`, `nfc`, `qr`, `perfil`, `servicios`, `galeria`, etc.).
- **Duplicados (`resolveUniqueSlug`):** sufijo incremental `-2`, `-3`, … respetando el tope de 50 caracteres.
- **Cambio de slug sin romper NFC ni QR:** en backend se creará `professional_slug_redirects (old_slug PK, professional_id FK, created_at)` para responder con redirección permanente (`301`) desde el slug antiguo al actual y reservar el slug previo mientras la redirección exista. En esta fase la disponibilidad es demostrativa contra los slugs de ejemplo vía `getDemoTakenSlugs()`.

### 2. Manejo de formularios largos (`/panel/perfil`)
- **Sin librerías externas:** un único `<form>` dividido en 8 tarjetas temáticas, estado tipado (`ProfileFormValues`) y validadores puros en `src/lib/validation/panel.ts` (misma estrategia aprobada en Etapa 4).
- **Guardado general y cambios pendientes:** detección de `isDirty` contra los valores iniciales, barra fija de "Tienes cambios sin guardar" con opción de descartar y evento `beforeunload` para proteger contra cierre/recarga accidental.
- **Accesibilidad:** errores en línea en español, región `aria-live="polite"` y foco automático al primer campo con error.

### 3. Límites del plan centralizados (`getPlanLimits()`)
- Ningún componente escribe límites fijos de plan. `getPlanLimits()` en `src/lib/data/panel.ts` expone `maxServices`, `maxGalleryImages`, `maxImageSizeBytes`, `allowedImageTypes`, `allowedImageExtensions` y `maxBioLength`.
- Variantes de prueba configurables mediante `DEMO_PANEL_PRESET` (`"complete" | "minimal" | "at_limit"`) en `src/lib/config/demo.ts`.

### 4. Pendientes para conexión real (backend / Supabase)
- **Protección de rutas y sesión real:** middleware de Next.js + Supabase Auth reemplazando `getCurrentProfessional()` y retirando `DemoNotice` (`IS_DEMO_MODE = false`).
- **Subida real a Storage y compresión de imágenes:** reemplazar `URL.createObjectURL` por subida firmada a Supabase Storage con redimensionamiento/compresión a WebP en servidor o Edge Function.
- **Unicidad real y redirecciones de slug:** índice único en BD + tabla `professional_slug_redirects` y verificación server-side.
- **Persistencia de perfil, servicios y galería:** Server Actions / Route Handlers con validación compartida desde `src/lib/validation/panel.ts`.


---

## Etapa 5B — Panel profesional (opiniones, tarjetas, estadísticas, suscripción y configuración)

### 1. Decisión A — Código QR (`qrcode`)
- **Dependencia aprobada:** `qrcode` (+ `@types/qrcode`).
- **Generación y descarga:** el SVG se genera en servidor en `/panel/tarjetas` (`QRCode.toString(..., { type: "svg", margin: 4, errorCorrectionLevel: "M", color: { dark: "#172554", light: "#FFFFFF" } })`) para rendimiento y contraste > 14:1; en cliente `ProfileQrCard` permite descargar tanto **SVG** (vectorial para imprenta) como **PNG** a `1024×1024 px` (`QRCode.toDataURL`).
- **URL codificada:**
  - QR general del perfil: `https://mepresento.cl/p/[slug]?src=qr` (permite medir escaneos de QR manteniendo `canonical` en `/p/[slug]`).
  - QR impreso en tarjetas NFC físicas: apuntará a `/t/[codigo]`.

### 2. Decisión B — Enlace de la tarjeta NFC (`/t/[codigo]`) y estados
- **Ruta futura:** `/t/[codigo]` con código corto aleatorio (8–10 caracteres alfanuméricos sin caracteres ambiguos), independiente del `slug` y **nunca** basado en el UID físico del chip.
- **Múltiples tarjetas y cambio de slug:** tabla futura `nfc_cards (id, short_code UNIQUE, professional_id FK, status, linked_at, blocked_at, replaced_by_card_id)`. Al escanear, resuelve `professional_id` → `slug` actual, por lo que cambiar el slug nunca rompe tarjetas entregadas.
- **Redirección y SEO:**
  - `active`: incrementa contador agregado y responde con **redirección temporal `302`** (no `301`, para que un bloqueo futuro surta efecto inmediato sin caché del navegador).
  - `pending`, `blocked`, `replaced`: muestra pantalla neutra indicando que la tarjeta no está activa, sin exponer datos del profesional.
  - `/t/[codigo]` siempre llevará `robots: noindex, nofollow`.

### 3. Decisión C — Estadísticas y privacidad (Ley 19.628 / Ley 21.719)
- **Métricas:** visitas al perfil, toques en WhatsApp, escaneos NFC/QR y veces compartido, comparables a 7, 30 y 90 días frente al período anterior.
- **Privacidad por diseño:** solo se almacenarán **contadores diarios agregados** (`profile_daily_metrics`: `professional_id`, `date`, `metric_type`, `count`). Cero cookies de rastreo, cero almacenamiento de IP en texto plano, cero fingerprinting y cero identificación de visitantes.
- **Visualización accesible:** gráfico de barras en CSS puro sin librerías externas + tabla HTML accesible con todos los datos del período.

### 4. Estados de invitación a opinar
- `active` (vigencia configurable `REVIEW_INVITE_EXPIRY_DAYS = 14`), `used`, `expired`, `revoked`.
- Los tokens reales nunca se generan en el navegador; en esta fase solo se muestra un enlace de ejemplo proveniente de `src/lib/data/panel.ts`.
- El profesional nunca puede editar ni eliminar opiniones de clientes: solo responder (o editar su propia respuesta) y denunciar para revisión por moderación.

### 5. Pendientes para conexión real (backend / Supabase)
- **Generación segura de tokens de invitación:** generación criptográfica en servidor, vencimiento automático (`expires_at`) y control estricto de uso único (`max_uses`).
- **Prevención de duplicados y autoevaluaciones:** reglas server-side para evitar autocalificaciones y abuso de invitaciones.
- **Flujo de moderación de denuncias:** cola en `/admin`, estados `published` / `under_review` / `hidden` y auditoría de decisiones.
- **Ruta pública `/t/[codigo]` y bloqueo real de tarjetas:** validación de códigos de activación en BD, bloqueo inmediato y registro de reemplazos.
- **Registro agregado de eventos:** endpoint sin cookies + rate-limit efímero para incrementar `profile_daily_metrics`.
- **Pasarela de pago y suscripciones:** integración futura (ej. Mercado Pago / Webpay), gestión real de período de prueba, cambios de plan e historial de comprobantes.
- **Cuenta y seguridad:** cambio de correo con confirmación, cambio de contraseña en Supabase Auth, cierre de sesión real y flujo de eliminación de cuenta con retención conforme a política de privacidad.


---

## Etapa 6 — Administración interna (`/admin`)

### 1. Decisión A — Registro de acciones administrativas (`/admin/registro`)
- **Ubicación:** ruta dedicada `/admin/registro` (con filtros por administrador, tipo de acción, búsqueda y paginación por `searchParams`) + resumen con las 5 últimas acciones en `/admin`.
- **Inmutabilidad:** solo lectura; nadie puede editar ni borrar entradas. En backend (Supabase) será una tabla *append-only* protegida por RLS/triggers.
- **Acciones sensibles:** suspender/reactivar usuario, aprobar/ocultar/suspender/restaurar perfil, marcar patrocinado, mantener/ocultar/restaurar opinión, bloquear/desbloquear/reemplazar/desvincular tarjeta, registrar lote, desactivar categoría o comuna, editar o archivar plan. Todas exigen motivo escrito (`ReasonDialog`).

### 2. Decisión B — Matriz de permisos diferenciados (3 perfiles MVP)
- **Administrador general (`super_admin`):** acceso completo a los 9 módulos.
- **Moderador (`moderator`):** moderación de opiniones y perfiles, lectura de usuarios, categorías, comunas y registro; sin acceso a tarjetas ni planes.
- **Soporte (`support`):** gestión de tarjetas NFC (bloqueo, reemplazo, desvinculación), consulta de usuarios, perfiles, opiniones, suscripciones y registro.
- **Advertencia de seguridad:** `PermissionGate` y `hasAdminPermission` en la interfaz **no son seguridad**; la autorización real se aplicará obligatoriamente en servidor y políticas RLS de Supabase.

### 3. Decisión C — Cambios en planes con suscriptores existentes
- Los cambios de precio o límites aplican solo a **nuevas suscripciones** y **renovaciones futuras con aviso previo**; los suscriptores actuales conservan su versión contratada (`version`) hasta renovar.
- Un plan con suscriptores **nunca se elimina**, solo se **archiva** (`archived`).
- Si un nuevo límite es menor al uso actual, jamás se borran servicios ni fotografías existentes; solo se bloquea agregar nuevos hasta quedar bajo el límite.

### 4. Decisión D — Moderación previa de perfiles (lanzamiento Los Ángeles)
- Se adopta **revisión previa antes de aparecer en el directorio** para asegurar calidad y confianza en el lanzamiento inicial (~20 profesionales).
- **Estados de perfil:** `draft`, `pending_review`, `published`, `hidden`, `suspended`.
- El administrador nunca edita el texto del profesional; si algo es inadecuado, oculta o suspende el perfil indicando el motivo.

### 5. Decisión E — Slugs de categorías y comunas en URLs públicas
- El `slug` de una categoría (`/profesionales/[categoria]`) **no cambia al renombrar** para no romper enlaces ni indexación.
- Desactivar exige motivo y advierte cuántos perfiles activos están asociados. Categorías y comunas en uso (`profilesCount > 0`) nunca se eliminan.

### 6. Reglas de moderación de opiniones y estados de tarjeta
- **Opiniones:** nunca se editan ni se borran definitivamente; solo transitan entre `published`, `under_review` y `hidden` con historial de decisiones.
- **Tarjetas NFC:** estados `in_inventory`, `assigned`, `active`, `blocked`, `replaced`. Códigos enmascarados en listados y tokens de invitación enmascarados en detalle de denuncia. El UID físico del chip jamás se usa como identificador público ni autenticación.

### 7. Pendientes de backend (Supabase)
- **Autorización real y RLS:** middleware + verificación server-side de roles/permisos + políticas RLS estrictas por tabla.
- **Registro de acciones inmutable:** tabla `admin_audit_logs` *append-only* escrita exclusivamente desde el servidor.
- **Notificaciones a usuarios afectados:** correos/avisos al aprobar, ocultar o suspender un perfil o cuenta, y al resolver una denuncia.
- **Bloqueo real de tarjetas y emisión de lotes:** generación segura de códigos cortos en servidor y ruta pública `/t/[codigo]` con `302` y `noindex`.
- **Cobros y versionado de planes:** pasarela de pago y snapshots de suscripción por versión de plan.


---

## Etapa 7A — Modelo de datos en PostgreSQL (Supabase)

### Decisiones A a K
- **A. Identificadores y convenciones:** PKs `uuid` (`gen_random_uuid()`), estados con `text + CHECK` (en lugar de `ENUM` rígidos), montos CLP en `integer`, fechas en `timestamptz` con trigger compartido `set_updated_at()`, y borrado lógico/estado en entidades con historial.
- **B. Tokens de invitación (`review_invites`):** token de 32 bytes generado en servidor y mostrado una sola vez; en BD se almacena únicamente `token_hash` (SHA-256 hex) + `token_hint` (4 caracteres). Duplicados bloqueados por `UNIQUE(invite_id)` y autoevaluaciones bloqueadas por trigger (`validate_review_insert`).
- **C. Reputación bayesiana:** columnas agregadas (`rating_average`, `reviews_count`, `reputation_score`) en `professional_profiles` mantenidas por trigger mediante la función única `public.compute_reputation_score(v, R)` con $m=5, C=4{,}2$ (devuelve `0` cuando $v=0$).
- **D. Datos personales, retención y antiabuso:** ver [docs/privacidad-datos.md](privacidad-datos.md). Cero correo/teléfono/IP en claro de clientes que opinan; consentimiento versionado (`consent_text_version`, `consent_accepted_at`); huella antiabuso `HMAC-SHA256` con vencimiento de 30 días; nota de transferencia internacional a São Paulo (`sa-east-1`).
- **E. Slugs:** formato `^[a-z0-9]+(?:-[a-z0-9]+)*$` (3–50 chars), tabla `reserved_slugs` + trigger y tabla `professional_slug_redirects` para redirección 301 sin romper QR ni tarjetas NFC.
- **F. Tarjetas NFC:** `nfc_card_batches`, `nfc_cards` (`public_code` independiente de slug y UID, `activation_code_hash` SHA-256, `chip_uid_internal` solo interno) y `nfc_card_events`. Soporta N tarjetas por perfil pero nunca 1 tarjeta activa en 2 perfiles.
- **G. Auditoría y moderación:** `admin_audit_logs` inmutable (trigger `BEFORE UPDATE OR DELETE` + `REVOKE UPDATE, DELETE`); `reviews` inmutable en texto/nota (trigger `protect_review_immutability`); denuncias en `review_reports`.
- **H. Planes y suscripciones:** `plans` + `plan_versions` (límites y precios referenciales en datos) + `subscriptions` apuntando a `plan_version_id` (`ON DELETE RESTRICT`) para preservar condiciones contratadas, más campos neutros para futura integración de Mercado Pago.
- **I. Geografía y categorías:** códigos oficiales CUT (SUBDERE/INE Chile), 16 regiones y comunas con `launch_enabled` (Los Ángeles habilitada al inicio); `ON DELETE RESTRICT` y triggers que impiden cambiar `slug` en uso.
- **J. Búsqueda del directorio:** combinación de FTS en español + `unaccent` (`search_vector` mantenido por trigger + índice GIN) y `pg_trgm` (`gin_trgm_ops` en `display_name`) para tolerancia a errores tipográficos.
- **K. Empresas (futuro):** tablas base `companies` y `company_members` + FK nullable `company_id` (`ON DELETE SET NULL`) en `professional_profiles` y `nfc_cards`.

### Seguridad base (7A)
- Todas las 24 tablas del esquema `public` tienen `ENABLE ROW LEVEL SECURITY` dentro de la migración que las crea, con 0 políticas todavía (deniega todo por defecto hasta Etapa 7C).
- Variables de entorno documentadas en `.env.example` sin secretos; `.gitignore` actualizado con `!.env.example`.


### Correcciones aplicadas a la Etapa 7A
- **Reputación y denuncias:** denunciar una opinión (`review_reports`, con `UNIQUE(review_id, reported_by_user_id)`) NO altera `reviews.status` ni el promedio. `sync_professional_reputation()` bloquea la fila del profesional (`FOR UPDATE`) y contabiliza `status IN ('published', 'under_review')`; solo `'hidden'` (decisión de moderación) se excluye.
- **Invitaciones de un solo uso:** eliminadas `max_uses` y `used_count` de `review_invites`, alineando 1:1 con `reviews.invite_id UNIQUE`.
- **Comentario opcional:** `reviews.comment` es nullable; si existe, exige entre 10 y 800 caracteres.
- **Tablas *append-only* (`admin_audit_logs` y `nfc_card_events`):** bloquean `UPDATE`, `DELETE` y `TRUNCATE` (trigger por fila + `BEFORE TRUNCATE` por sentencia) y revocan privilegios explícitamente a `PUBLIC`, `anon`, `authenticated` y `service_role`.
- **Esquema `extensions`:** `pgcrypto`, `unaccent` y `pg_trgm` se instalan `WITH SCHEMA extensions` y se califican explícitamente (`extensions.unaccent`, `extensions.gin_trgm_ops`) para funcionar incluso con `search_path = public`.
- **Planes y límites en BD:** índice único parcial (máximo 1 `is_current_version = true` por plan), trigger de inmutabilidad en precios/límites de `plan_versions`, índice único parcial (máximo 1 suscripción `'trial'` o `'active'` por profesional) y triggers en `services` y `gallery` que bloquean inserciones sin suscripción vigente o sobre el límite del plan.
- **Eliminación de cuenta y opiniones:** tras 30 días de gracia con baja lógica (`deleted_at`), la purga definitiva elimina perfil y opiniones en cascada (`ON DELETE CASCADE`) para cumplir el derecho de supresión (Ley 21.719), manteniendo solo trazabilidad anónima en `admin_audit_logs`.
- **Protección de roles:** tabla separada `public.user_roles` (sin acceso de escritura para `authenticated`) + `REVOKE UPDATE (account_status, deleted_at)` y trigger en `profiles`.
- **Slugs reservados (fuente única):** la lista existe en dos sitios (`supabase/seed.sql` → `public.reserved_slugs` y `src/lib/utils/slug.ts`); la **fuente única de verdad** es `public.reserved_slugs` en BD (aplicada por trigger), mientras que `src/lib/utils/slug.ts` actúa solo como espejo liviano para validación instantánea en navegador.
- **Seed inicial:** 6 categorías exactas de la Etapa 3 (`electricistas`, `gasfiteres`, `maestros-de-construccion`, `tecnicos-y-mecanicos`, `disenadores`, `otros-profesionales-independientes`), precios referenciales `$3.990/$39.990` (Básico, 90 días de prueba) y `$6.990/$69.990` (Plus), y límites (6 servicios, 6 fotos) documentados como valores provisionales.
- **Correcciones menores:** `public_code` excluye también `L`; `gallery.completed_at` valida mes `01`–`12`; agregadas pruebas en `supabase/tests/adversarial_checks.sql`.
- **Cobertura RLS actualizada:** 25 de 25 tablas del esquema `public` con RLS activado y 0 políticas todavía.


### Pendientes registrados para Etapas 7C y 7E
- **(7E — a) Suscripción inicial automática:** al completar el perfil profesional, crear automáticamente la suscripción de prueba gratuita de 90 días vinculada a la `plan_version` vigente del Plan Básico.
- **(7E — b) Expiración automática de pruebas:** tarea programada (`pg_cron` o Edge Function) que pase a `'expired'` las suscripciones en `'trial'` cuya fecha `trial_ends_at` haya vencido (sin perjuicio del resguardo por fecha que ya aplican los triggers en BD).
- **(7E — c) Flujo de baja de cuenta:** al solicitar eliminación, marcar `deleted_at` y despublicar de inmediato; luego, una tarea programada elimina definitivamente datos de contacto, archivos en Storage, perfil y cuenta tras 30 días de gracia.
- **(7C — d) Prueba obligatoria de RLS sobre `user_roles`:** verificar con pruebas automatizadas que ningún usuario con rol `authenticated` puede ejecutar `INSERT`, `UPDATE` ni `DELETE` sobre `public.user_roles`.


---

## Etapa 7B — Conexión de Supabase y Autenticación (Next.js 16)

- **Dependencias aprobadas:** `@supabase/supabase-js` y `@supabase/ssr`.
- **Convención Next.js 16 (`src/proxy.ts`):** reemplaza al obsoleto `middleware.ts`. Refresca cookies de sesión usando `supabase.auth.getUser()` (nunca `getSession()` en servidor) y protege `/panel/*` y `/admin/*` redirigiendo a `/login?next=...` cuando Supabase está configurado en `.env.local`.
- **Degradación controlada sin credenciales:** mientras `.env.local` no tenga `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `isSupabaseConfigured()` devuelve `false` para mantener operativo el modo demostración y no romper `npm run build`.
- **Flujos de Auth reales (`src/lib/actions/auth.ts`):** `signUpAction`, `signInAction` (con sanitización contra *open redirect* en `?next=`), `recoverPasswordAction` (respuesta neutra anti-enumeración), `updatePasswordAction` (`/actualizar-contrasena`) y `signOutAction` (conectado en `/panel/configuracion`), más Route Handler PKCE en `/auth/callback`.
- **Alta automática de `public.profiles` (`0011_auth_profile_trigger.sql`):** triggers `SECURITY DEFINER` sobre `auth.users` que crean la fila en `public.profiles` al registrarse y cambian `account_status` a `'active'` al confirmarse el correo.
- **Pendiente de Etapa 7C:** políticas RLS sobre las 25 tablas, verificación de roles en `public.user_roles` para `/admin/*` y buckets de Supabase Storage.

---

## Etapa 7B — Autenticación real (Supabase Auth + Next.js 16)

**A. Perfil al registrarse.** Trigger `on_auth_user_created` (0011) → `handle_new_auth_user()` `SECURITY DEFINER`. 0012 lo endurece: `search_path = ''`, nombres calificados, `REVOKE ALL` a `PUBLIC/anon/authenticated`. Copia solo `id` y `full_name` (o la parte local del correo, 2..100 caracteres, sin caracteres de control); estado según `email_confirmed_at`. Nunca lee ni escribe roles. Si falla, el `INSERT` en `auth.users` se revierte (registro atómico) y el usuario ve un mensaje genérico; un usuario sin perfil se trata como cuenta no disponible.

**B. Lectura del rol.** RPC `get_my_roles()` y `get_my_account()` (`SECURITY DEFINER`, `search_path=''`, filtran por `auth.uid()`, `EXECUTE` solo para `authenticated`). Se descartó el cliente con clave secreta: salta RLS completo y amplía el impacto de cualquier error. Por eso no existe `src/lib/supabase/admin.ts`.

**C. Protección en capas.** `src/proxy.ts` (convención Next 16) → `updateSession()`: renueva cookies con `getClaims()` (valida firma del JWT) y redirige rápido `/panel`/`/admin` sin sesión → `/login?next=`. Layouts: `requireUser()` (panel) y `requireRole()` (admin) validan con `getUser()` y leen estado/roles desde la BD. Server Actions sensibles vuelven a llamar `requireUser()`. `safeNextPath()` rechaza URLs externas, `//`, `\`, esquemas y caracteres de control.

**D. Correo.** `/auth/confirm` usa `verifyOtp({ token_hash, type })`. Confirmación → `/panel?aviso=cuenta_confirmada`; recuperación → `/restablecer` (exige sesión; tras cambiar la clave cierra las otras sesiones). Enlace vencido/usado/incompleto → `/login?aviso=enlace_invalido`. `/actualizar-contrasena` redirige a `/restablecer`; se eliminó `/auth/callback` (PKCE falla si el correo se abre en otro navegador). Mensajes neutros en login, registro y recuperación; no se registran contraseñas ni tokens.

**E. Estados de cuenta.** `active` → acceso. `pending_confirmation` → `/cuenta/estado?motivo=pendiente`. `suspended`, `deleted_at` o sin perfil → `/cuenta/estado?motivo=no_disponible`. Admin sin rol → `/cuenta/estado?motivo=sin_permiso`. Ninguno muestra el motivo interno.

### Configuración pendiente en Supabase (manual)
1. Aplicar `supabase/migrations/0012_auth_hardening_and_roles.sql` en el SQL Editor.
2. Authentication → URL Configuration: Site URL `http://localhost:3000`; Redirect URLs `http://localhost:3000/**` (y el dominio de producción).
3. Authentication → Providers → Email: "Confirm email" activado.
4. Plantillas de correo:
   - Confirm signup: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/panel`
   - Reset password: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery`
5. `.env.local`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `..._ANON_KEY`), `NEXT_PUBLIC_SITE_URL`.
6. Para probar /admin: `insert into public.user_roles (user_id, role) values ('<uuid>', 'super_admin');` desde el SQL Editor.

### Pruebas manuales 7B
| # | Caso | Esperado |
|---|---|---|
| 1 | Registro + clic en el correo | Mensaje neutro; enlace → `/panel`; `profiles.account_status = 'active'` |
| 2 | Login correcto / incorrecto | Entra a `/panel` / "Correo o contraseña incorrectos, o tu cuenta aún no está confirmada." |
| 3 | Login sin confirmar | Mismo mensaje genérico |
| 4 | Registro con correo ya existente | Mismo mensaje neutro que un registro nuevo |
| 5 | Recuperar + restablecer | Mensaje neutro; enlace → `/restablecer`; nueva clave → `/panel` |
| 6 | Reabrir enlace ya usado o vencido | `/login` con aviso "El enlace ya no es válido o venció" |
| 7 | `/panel` sin sesión | `/login?next=%2Fpanel` |
| 8 | `/admin` con usuario sin rol | `/cuenta/estado?motivo=sin_permiso` |
| 9 | `/login?next=https://evil.com` y `//evil.com` | Tras login va a `/panel` |
| 10 | Cerrar sesión y volver a `/panel` | Redirige a `/login` |
| 11 | `profiles.account_status='suspended'` | `/cuenta/estado?motivo=no_disponible` |

Prueba automática: `node --test scripts/test-auth-redirect.mjs`.


---

## Etapa 7C — Políticas de Seguridad RLS (`0013_rls_policies.sql`)

### 1. Principios aplicados
- **Helpers anti-recursión (`SECURITY DEFINER`, `SET search_path = ''`):** `public.has_admin_role(text[])`, `public.is_own_professional(uuid)` y `public.is_published_professional(uuid)` con `EXECUTE` restringido.
- **Evaluación única por consulta:** todas las políticas usan `(select auth.uid())`.
- **`anon` solo lectura:** 0 políticas de escritura (`INSERT`/`UPDATE`/`DELETE`/`ALL`) para `anon` en todo el esquema.
- **Blindaje de `user_roles`:** únicamente `SELECT` propio o `super_admin`; **0 políticas de escritura** para `anon` y `authenticated` (verificado por prueba obligatoria en `supabase/tests/rls_checks.sql`).
- **Triggers de resguardo de columnas:**
  - `protect_professional_profile_admin_fields()`: impide que un profesional manipule `is_sponsored`, `rating_average`, `reviews_count`, `reputation_score`, `deleted_at`, se autopublique (`status = 'published'`) o levante una suspensión.
  - `protect_review_owner_update()`: impide que un profesional oculte opiniones (`status = 'hidden'`) o altere metadatos al responder; solo `moderator`/`super_admin` cambian `status`.

### 2. Cobertura de las 25 tablas
- **Catálogo público (`regions`, `communes`, `categories`, `specialties`, `reserved_slugs`, `plans`, `plan_versions`):** lectura pública solo de registros activos/disponibles; escritura solo `super_admin`.
- **Perfiles públicos (`professional_profiles`, `professional_specialties`, `professional_slug_redirects`, `services`, `gallery`):** lectura pública solo si el perfil está `published` y `deleted_at IS NULL`; gestión del dueño + admins.
- **Opiniones y denuncias (`reviews`, `review_invites`, `review_reports`):** `reviews` visible públicamente solo en `published`/`under_review` (sin `INSERT` directo desde cliente; se hará vía servidor/RPC en 7E); `review_invites` cerrado a `anon`; `review_reports` creación por dueño de la opinión y resolución por `moderator`/`super_admin`.
- **Tarjetas NFC (`nfc_card_batches`, `nfc_cards`, `nfc_card_events`):** cerradas a `anon` (`/t/[code]` usará RPC dedicada en 7E); lectura de tarjetas propias para el profesional y gestión por `super_admin`/`support`.
- **Suscripciones y métricas (`subscriptions`, `profile_daily_metrics`):** solo lectura para dueño y admins; 0 políticas de escritura para `authenticated` (escritura solo desde servidor en 7E).
- **Auditoría (`admin_audit_logs`):** lectura `super_admin`/`moderator`, inserción admins, inmutable (`0009`).
- **Empresas futuras (`companies`, `company_members`):** 0 políticas (denegado por defecto hasta su etapa).

### 3. Pruebas
- `supabase/tests/rls_checks.sql`: ejecuta casos reales como `anon`, `authenticated` (dueño y ajeno), `super_admin` y `moderator` dentro de `BEGIN ... ROLLBACK`, incluyendo la prueba obligatoria de bloqueo de escritura en `user_roles`.


---

## Etapa 7D — Storage (`0014_storage_buckets_and_policies.sql`)

- **Bucket público `professional-media`:** único bucket para avatares (`{user_id}/avatar/{archivo}`), portadas (`{user_id}/cover/{archivo}`) y galería (`{user_id}/gallery/{archivo}`).
- **Límites en bucket:** máximo **5 MB** (`5242880` bytes) y tipos permitidos estrictos `image/jpeg`, `image/png`, `image/webp` (sin SVG para prevenir XSS).
- **Políticas RLS sobre `storage.objects`:**
  - `SELECT`: público (`anon` y `authenticated`) en `professional-media`.
  - `INSERT` y `UPDATE`: solo `authenticated` dentro de su propia carpeta `(storage.foldername(name))[1] = (select auth.uid())::text` y subcarpetas `avatar`/`cover`/`gallery`.
  - `DELETE`: dueño de su carpeta o moderación (`super_admin`, `moderator`).
- **Helper y `next/image`:** `src/lib/storage/media.ts` (probado en `scripts/test-storage-media.mjs`) + `images.remotePatterns` en `next.config.ts` para `*.supabase.co/storage/v1/object/public/professional-media/**`.


---

## Etapa 7E-1 — RPCs, automatizaciones y panel profesional conectado a Supabase

- **`supabase/migrations/0015_stage_7e_rpcs.sql`:**
  - Trigger `trg_create_initial_trial_subscription` (`AFTER INSERT ON professional_profiles`): crea automáticamente la suscripción `trial` usando `plan_versions.trial_days` (90 días).
  - RPCs `SECURITY DEFINER` (`SET search_path = ''`): `resolve_nfc_card`, `record_profile_metric`, `get_review_invite_by_hash`, `submit_review_by_invite` y `request_account_deletion`.
  - Mantenimiento programado (solo `postgres`/`service_role`/`pg_cron`): `expire_overdue_trials()` y `purge_expired_privacy_data()`.
- **Panel profesional real (`/panel`, `/panel/perfil`, `/panel/servicios`, `/panel/galeria`):**
  - Lectura real desde PostgreSQL en `src/lib/data/catalog.ts` y `src/lib/data/panel-real.ts` (incluyendo límites dinámicos de `plan_versions` y flujo guiado cuando el usuario aún no crea su perfil).
  - Persistencia real en `src/lib/actions/panel.ts`: guardar perfil (con subida de avatar y portada a `professional-media` y limpieza de archivos reemplazados), CRUD/reordenamiento de servicios y subida/edición/borrado/reordenamiento de galería.


---

## Etapa 7E-2 — Directorio público, `/p/[slug]`, `/opinar/[token]`, `/panel/opiniones` y `/t/[codigo]`

- **Cliente público sin cookies (`src/lib/supabase/public.ts`):** rol estricto `anon` para páginas públicas sin filtrar sesiones de usuario y compatible con Next.js 16 Cache Components.
- **Datos públicos reales (`src/lib/data/public-real.ts`):**
  - `/p/[slug]` consulta `professional_profiles` (`published`), `services`, `gallery` (imágenes reales desde `professional-media`), `reviews` (`published`/`under_review`), aplica redirección permanente (`301`) desde `professional_slug_redirects` y registra `profile_view` mediante `record_profile_metric()`.
  - `/profesionales` y `/profesionales/[categoria]` muestran automáticamente perfiles reales en cuanto existen perfiles publicados en Supabase.
  - `/t/[codigo]` resuelve tarjetas NFC mediante `resolve_nfc_card()`, registra `card_or_qr_scan` y redirige con `307` (o muestra estado neutro `noindex` si está inactiva/bloqueada).
- **Opiniones e invitaciones reales (`src/lib/actions/reviews.ts`, `src/lib/data/panel-reviews-real.ts`):**
  - Generación de invitaciones de un solo uso con token criptográfico en servidor (solo se guarda SHA-256 en BD), revocación, respuesta del profesional y envío de denuncias a moderación desde `/panel/opiniones`.
  - Validación por hash SHA-256 y publicación atómica vía `submit_review_by_invite()` en `/opinar/[token]`.


---

## Etapa 7E-3 — Estadísticas, suscripción, tarjetas, configuración/baja de cuenta y `/admin` real

- **Panel profesional completo conectado a Supabase (`src/lib/data/panel-extended-real.ts`, `src/lib/actions/account.ts`):**
  - `/panel/estadisticas`: lectura real de `profile_daily_metrics` (7d, 30d y 90d).
  - `/panel/suscripcion`: lectura real de `subscriptions` + `plan_versions` + `plans` + uso real de servicios y galería.
  - `/panel/tarjetas`: QR real del perfil + tarjetas vinculadas desde `nfc_cards`.
  - `/panel/configuracion`: actualización real de `profiles.full_name` (y cambio de correo en Supabase Auth), cambio real de contraseña verificando la actual (`signInWithPassword` + `updateUser` + `signOut({ scope: "others" })`) y baja real de cuenta mediante la RPC `request_account_deletion()` (marca `deleted_at = now()`, oculta el perfil público de inmediato y cierra sesión).
- **Administración real (`src/lib/data/admin-real.ts`, `src/lib/actions/admin.ts`):**
  - `admin/layout.tsx` carga el `AdminAccount` real desde `requireRole()` y `user_roles`.
  - `/admin/profesionales` lista perfiles reales desde `professional_profiles` y permite aprobar (`published`), ocultar (`hidden`) o suspender (`suspended`) escribiendo en `admin_audit_logs`.
  - `/admin/registro` lee la bitácora real de `admin_audit_logs`.
- **Tareas programadas pendientes de activar en Supabase (`pg_cron`):**
  - Programar ejecución diaria en SQL Editor (cuando actives la extensión `pg_cron` en Supabase):
    - `SELECT cron.schedule('expire-trials-daily', '0 3 * * *', $$SELECT public.expire_overdue_trials();$$);`
    - `SELECT cron.schedule('purge-privacy-daily', '30 3 * * *', $$SELECT public.purge_expired_privacy_data();$$);`
