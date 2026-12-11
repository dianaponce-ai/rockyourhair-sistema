# rockyourhair-sistema
Sistema de gestión, turnero, CRM y Carolina (asistente IA) de **Rock Your Hair Studio** · Nifty Agency.
Misma base que el sistema de CMG Hair Studio, adaptada a México (MXN, tuteo, WhatsApp con lada y código de país).

- `/` → turnero para las clientas, con Carolina siempre activa (chat) y el video «Conoce a Carolina»
- `/sistema/` → sistema del salón, con ingreso por PIN (admin, recepción y profesionales)
- `/demo/` → demo con datos de ejemplo (no usa la base de datos; sirve para mostrar el sistema)
- `/api/` → API en PHP + MySQL (Hostinger). La configuración va en `api/config.php`, que no se sube al repo.
- `app/app.js` y `app/app.css` → la aplicación · `app/sync.js` → conexión con el servidor · `app/tracking.js` → GTM, GA4, Google Ads y Meta Pixel · `app/media/` → fotos y video
- `api/semilla.json` → servicios, equipo y productos iniciales: se cargan solos la primera vez que la base está vacía

**Configuración desde el sistema** (Administración → Configuración): pasarela de pago, WhatsApp Business (API de Meta), Instagram y Facebook, SMS (Twilio), medición (GTM, GA4, Google Ads, Meta Pixel), clave de Claude para Carolina y correo remitente. Las claves secretas se guardan cifradas en la base y nunca vuelven al navegador. Lo cargado ahí tiene prioridad sobre `api/config.php`.

**Carolina**: el navegador manda la conversación a `/api/?a=carolina`; el servidor la envía a la API de Claude con la clave guardada y devuelve la respuesta. Las herramientas (`lugares_libres`, `reservar_turno`) corren en el navegador con la agenda real, y la reserva se graba en el servidor como cualquier cita del turnero. Tiene límite por persona y por día para controlar el costo.

**Seña con tarjeta**: mientras no estén las credenciales de Banorte, el modo «Prueba» aprueba sin cobrar y la cita queda confirmada (marcada como prueba). En producción el servidor crea la orden en Banorte (Payworks 2.0 / 3D Secure).

Cada push a `main` se publica en el hosting (Git de Hostinger con implementación automática). Guía de instalación: `INSTALAR.md`.
