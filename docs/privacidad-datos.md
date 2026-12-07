# Privacidad, retención y minimización de datos — mepresento

Este documento sirve como insumo técnico y legal para redactar la **Política de Privacidad** y diseñar los flujos de datos de **mepresento** bajo el estándar de la **Ley N° 19.628** y la reforma de la **Ley N° 21.719** de Protección de Datos Personales en Chile (diseñando desde el inicio como si sus obligaciones ya estuvieran plenamente vigentes).

---

## 1. Principio rector: minimización de datos
Solo se almacenan los datos estrictamente necesarios para que un trabajador independiente tenga su perfil público, reciba contactos por WhatsApp y construya reputación verificable mediante opiniones por invitación.

### Qué NO almacenamos
- **De clientes que dejan opiniones:** no se guarda correo electrónico, teléfono, RUT ni dirección IP en texto plano.
- **De visitantes del perfil público o directorio:** no se usan cookies de rastreo de terceros, fingerprinting persistente ni identificación individual; las estadísticas (`profile_daily_metrics`) son únicamente contadores diarios agregados.
- **De tarjetas NFC:** el chip solo almacena un enlace corto (`/t/[codigo]`), nunca datos personales del profesional.
- **De pagos:** no se almacenan números de tarjeta ni credenciales bancarias.
- **Secretos y tokens:** los tokens de invitación (`review_invites.token_hash`) y códigos de activación de tarjetas (`nfc_cards.activation_code_hash`) se almacenan exclusivamente como hashes SHA-256.

---

## 2. Inventario de datos personales, finalidad y retención

| Titular | Datos almacenados | Tabla / Ubicación | Finalidad | Plazo de retención |
|---|---|---|---|---|
| **Profesional (cuenta)** | Correo electrónico, hash de contraseña, último acceso | `auth.users` (Supabase Auth) | Autenticación, recuperación de acceso y avisos operativos | Mientras la cuenta esté activa + 30 días tras solicitud de eliminación |
| **Profesional (perfil)** | Nombre profesional, rubro, comuna, presentación, WhatsApp, correo opcional, redes sociales, horarios, fotos de perfil y trabajos | `profiles`, `professional_profiles`, `services`, `gallery` y Supabase Storage | Mostrar perfil público (`/p/[slug]`), habilitar búsqueda en directorio y contacto directo por WhatsApp | Mientras la cuenta esté activa; el usuario puede ocultar campos opcionales en cualquier momento |
| **Cliente que opina** | Nombre público elegido (nombre, inicial o `"Cliente anónimo"`), calificación (1–5), comentario, fecha y versión del consentimiento | `reviews` | Publicar experiencia verificada por invitación en el perfil del profesional | Mientras el perfil esté activo o según política de moderación/archivo |
| **Visitante (antiabuso)** | Huella efímera con sal rotativa (`HMAC-SHA256`) | `reviews.abuse_fingerprint_hash` | Prevenir spam y envíos duplicados sin guardar IP en claro | Máximo **30 días** (`abuse_fingerprint_expires_at`), luego se purga a `NULL` |
| **Administradores** | Nombre, rol interno y registro de acciones con motivo | `profiles`, `admin_audit_logs` | Trazabilidad, seguridad operativa y auditoría de moderación | Registro *append-only* retenido por 24 meses con fines de seguridad y cumplimiento |

---

## 3. Consentimiento para publicar opiniones
Cada opinión registrada en `reviews` exige y almacena:
- `consent_accepted_at` (`timestamptz`): fecha y hora exacta en que el cliente aceptó la publicación pública de su comentario.
- `consent_text_version` (`text`): identificador de la versión exacta del aviso de privacidad y publicación aceptado (ej. `v1-2026`).

---

## 4. Eliminación de cuenta del profesional
Cuando un profesional solicita eliminar su cuenta:
1. **Efecto inmediato:** se marca `deleted_at` en `profiles` y `professional_profiles`, su perfil público (`/p/[slug]`) deja de ser visible, desaparece del directorio y sus tarjetas NFC vinculadas dejan de redirigir al perfil.
2. **Ventana de gracia (30 días):** permite revertir eliminaciones accidentales o resolver disputas abiertas.
3. **Purga definitiva (día 31):** se eliminan datos de contacto, archivos en Storage (foto de perfil, portada y galería) y la cuenta en `auth.users`.
4. **Tratamiento de opiniones recibidas:** al eliminarse definitivamente el perfil, las opiniones dejan de estar publicadas. Si existieron denuncias o incidentes graves de moderación, solo se conserva la entrada anónima mínima en `admin_audit_logs` para fines de trazabilidad interna.

---

## 5. Transferencia internacional de datos (Región São Paulo)
La base de datos y el almacenamiento de archivos operarán en infraestructura de **Supabase alojada en São Paulo, Brasil (`sa-east-1`)** para ofrecer baja latencia a usuarios en Chile.

- **Implicancia legal:** alojar datos en Brasil constituye una **transferencia internacional de datos personales** fuera de Chile.
- **Acción obligatoria para la Política de Privacidad:** informar de manera explícita a usuarios profesionales y clientes que sus datos se procesan en servidores ubicados en Brasil (país con legislación de protección de datos — LGPD) bajo cláusulas contractuales estándar y cifrado en tránsito (TLS) y en reposo.

