# Instalar en Hostinger (dominio temporal)

1. **Sitio nuevo**: hPanel → Sitios web → Agregar sitio web → *Sitio vacío* (o "Crear sitio PHP") → elegir **Usar un dominio temporal**. Hostinger asigna uno tipo `algo.hostingersite.com`.
2. **PHP**: Sitios web → Administrar → Avanzado → Configuración de PHP → versión **8.2 o superior**.
3. **Base de datos**: Administrar → Bases de datos → Bases de datos MySQL → crear base y usuario (anotar nombre, usuario y contraseña).
4. **Git**: Administrar → Avanzado → GIT
   - Copiar la **clave SSH** que muestra Hostinger y pegarla en GitHub → `rockyourhair-sistema` → Settings → Deploy keys → Add deploy key (solo lectura).
   - Repositorio: `git@github.com:dianaponce-ai/rockyourhair-sistema.git` · Rama: `main` · Directorio: vacío (public_html tiene que estar vacía).
   - Crear y después **Implementación automática** → copiar la URL del webhook y pegarla en GitHub → Settings → Webhooks → Add webhook (Content type `application/json`, evento *push*).
5. **config.php**: Administrador de archivos → `public_html/api/` → copiar `config.sample.php` como `config.php` y completar la base de datos y el `pin_admin` (4 a 8 números, distinto de 000000).
6. **Probar**: abrir el dominio temporal → turnero. Abrir `/sistema/` → Entrar como administración con el PIN. La primera vez se cargan solos los servicios, el equipo y los productos.
7. **Configuración** (en el sistema, Administración → Configuración): clave de Claude para Carolina, WhatsApp, medición, correo. La pasarela queda en **modo prueba** hasta tener las credenciales de Banorte.
8. **Opcional · tarea programada**: Avanzado → Cron Jobs → cada 30 minutos: `/usr/bin/php /home/USUARIO/domains/DOMINIO/public_html/api/tarea.php`
9. **Correo**: crear la casilla remitente en Hostinger → Correos y cargarla en Configuración → Correo de confirmaciones.

Para pasar al dominio definitivo: Sitios web → Administrar → Cambiar dominio (el Git y la base se mantienen).
