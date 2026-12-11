<?php
/* Tarea programada (Cron Jobs de Hostinger, cada 30 minutos): manda el resumen del día a la administración
   si nadie cerró la caja. Solo se puede correr desde el servidor, no desde el navegador. */
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$_GET['a'] = 'tarea'; require __DIR__ . '/index.php';
