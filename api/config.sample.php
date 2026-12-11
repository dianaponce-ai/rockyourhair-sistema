<?php
/*
 * CONFIGURACIÓN DEL SISTEMA ROCK YOUR HAIR
 * 1. Copia este archivo con el nombre config.php (en esta misma carpeta /api).
 * 2. Completa la base de datos, el PIN de administración y la clave de Claude.
 * config.php NO se sube a GitHub: queda solo en el hosting.
 */
return [
  // Base de datos (Hostinger → Sitios web → Administrar → Bases de datos → MySQL)
  'db_host' => 'localhost',
  'db_name' => 'u000000000_ryh',
  'db_user' => 'u000000000_ryh',
  'db_pass' => 'AQUI_VA_LA_CONTRASEÑA_DE_LA_BASE',

  // PIN de "Administración" (soporte de Nifty y primer ingreso). Solo números, 4 a 8 dígitos. Con 000000 no deja entrar.
  'pin_admin' => '000000',

  // Mail desde el que salen las confirmaciones (una casilla creada en Hostinger → Correos).
  'mail_desde' => 'citas@tudominio.com',
  'mail_nombre' => 'Rock Your Hair Studio',

  'zona_horaria' => 'America/Mexico_City',
  'desc_efectivo' => 0,          // % de descuento pagando en efectivo (0 = un solo precio)

  // Seña con tarjeta: hasta tener las credenciales de Banorte, true aprueba los pagos como PRUEBA (no se cobra nada).
  'pagos_prueba' => true,

  // Carolina (asistente IA): clave de la API de Claude (console.anthropic.com → API Keys). Vacía = Carolina responde en modo básico.
  'anthropic_key' => '',
  'carolina_modelo' => 'claude-sonnet-5-5',
  'carolina_por_hora' => 60,     // mensajes por hora por persona (evita abusos)
  'carolina_por_dia' => 2000,    // tope diario para todo el sitio (controla el costo)

  // Embudo de Nifty (opcional)
  // 'nifty_url' => 'https://nifty-agency.com/webhooks/turnos/XX',
  // 'nifty_clave' => 'nft_…',
];
