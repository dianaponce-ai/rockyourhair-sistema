<?php
/*
 * Embudo de Nifty: el sistema avisa a Nifty cada turno nuevo o que cambió (reservado, confirmado, realizado, cancelado…).
 * Se manda solo lo que necesita el embudo: código, servicio, fechas, estado, montos y canal de origen. Nunca datos de las clientas.
 * La dirección y la clave se cargan en Control Nifty (o en api/config.php como nifty_url / nifty_clave).
 * Corre después de cada guardado (como mucho una vez por minuto) y en la tarea programada.
 */

const NIFTY_URL = 'https://nifty-agency.com/webhooks/turnos/11';

function niftyTabla(): void {
  db()->exec("CREATE TABLE IF NOT EXISTS nifty_env (id VARCHAR(80) NOT NULL PRIMARY KEY, reservado CHAR(10) NOT NULL, firma CHAR(40) NOT NULL) DEFAULT CHARSET=utf8mb4");
}
function niftyCfg(): array {
  global $CFG;
  $url = trim((string)(privadoGet('nifty_url') ?? '')) ?: trim((string)($CFG['nifty_url'] ?? '')) ?: NIFTY_URL;
  $clave = trim((string)(privadoGet('nifty_clave') ?? '')) ?: trim((string)($CFG['nifty_clave'] ?? ''));
  return ['url' => $url, 'clave' => $clave];
}

/* estado del sistema → estado del embudo de Nifty */
function niftyEstado($t): string {
  $e = (string)($t->estado ?? 'pendiente');
  if ($e === 'realizado' || $e === 'porcobrar') return 'realizado';   // por cobrar = ya vino, falta cobrar
  if ($e === 'ausente') return 'no_vino';
  if ($e === 'cancelado') return 'cancelado';
  if ($e === 'confirmado') return (($t->fecha ?? '') < date('Y-m-d')) ? 'vencido' : 'confirmado';
  return (($t->fecha ?? '') < date('Y-m-d')) ? 'vencido' : 'pendiente';
}

/* un turno, como lo espera Nifty. $reservado: la fecha en que se reservó (la primera vez que se mandó, queda fija) */
function niftyTurno($t, string $reservado, bool $borrado): array {
  $sv = servicios(); $its = itemsDe($t);
  $s0 = $sv[$its[0]->servId ?? ''] ?? null;
  $a = (isset($t->atrib) && is_object($t->atrib)) ? $t->atrib : new stdClass;
  $sena = (isset($t->sena) && is_object($t->sena) && !empty($t->sena->pagada)) ? (int)($t->sena->monto ?? 0) : 0;
  return [
    'codigo' => substr((string)$t->id, 0, 40),
    'estado' => $borrado ? 'cancelado' : niftyEstado($t),
    'servicio' => mb_substr(servNombres($t), 0, 160),
    'categoria' => mb_substr((string)($s0->cat ?? ''), 0, 60),
    'fecha' => (string)$t->fecha,
    'hora' => preg_match('/^\d{2}:\d{2}$/', (string)($t->hora ?? '')) ? $t->hora : null,
    'reservado' => $reservado,
    'precio' => (int)($t->precio ?? 0),
    'sena' => $sena,
    'canal' => (string)($a->canal ?? ''),
    'fuente' => mb_substr((string)($a->fuente ?? ''), 0, 60),
    'campania' => mb_substr((string)($a->campania ?? ''), 0, 120),
    'origen' => mb_substr((string)($t->origen ?? ''), 0, 30),
  ];
}

function niftyPost(string $url, string $clave, array $cuerpo): array {
  $crudo = json_encode($cuerpo, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  $ch = curl_init($url);
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $crudo, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_CONNECTTIMEOUT => 8,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'X-Nifty-Signature: sha256=' . hash_hmac('sha256', $crudo, $clave)]]);
  $r = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); $err = curl_error($ch); curl_close($ch);
  $j = is_string($r) ? json_decode($r, true) : null;
  if ($code >= 200 && $code < 300 && is_array($j) && !empty($j['ok'])) return ['ok' => true];
  return ['ok' => false, 'error' => ($j['error'] ?? null) ?: ($err ?: 'Nifty respondió ' . $code)];
}

/* manda los turnos que cambiaron desde el último envío. $forzar: sin esperar el minuto entre envíos */
function niftyEnviar(bool $forzar = false): array {
  try {
    $c = niftyCfg(); if ($c['clave'] === '') return ['ok' => false, 'error' => 'Falta la clave de Nifty.'];
    if (!$forzar && time() - (int)(privadoGet('nifty_intento') ?? 0) < 60) return ['ok' => true, 'enviados' => 0];
    privadoSet('nifty_intento', (string)time());
    niftyTabla();
    $desde = (int)(privadoGet('nifty_ts') ?? 0); $hasta = ahora();
    $q = db()->prepare("SELECT id, datos, borrado, ts FROM registros WHERE col='turnos' AND ts > ? AND ts <= ? ORDER BY ts"); $q->execute([$desde, $hasta]);
    $ya = []; foreach (db()->query('SELECT id, reservado, firma FROM nifty_env') as $r) $ya[$r['id']] = $r;
    $lote = []; $guardar = [];
    foreach ($q->fetchAll() as $r) {
      $t = jdec($r['datos']); if (!is_object($t) || !preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($t->fecha ?? ''))) continue;
      $prev = $ya[$r['id']] ?? null;
      if ($r['borrado'] && !$prev) continue;                                           // borrado sin haberse mandado nunca: nada que avisar
      $res = $prev['reservado'] ?? (preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($t->creado ?? '')) ? $t->creado
        : (isset($t->sena->fecha) && preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$t->sena->fecha) ? $t->sena->fecha : min(date('Y-m-d', intdiv((int)$r['ts'], 1000)), (string)$t->fecha)));
      $x = niftyTurno($t, $res, (bool)$r['borrado']); $f = sha1(json_encode($x));
      if ($prev && $prev['firma'] === $f) continue;                                    // ya se mandó así
      $lote[] = $x; $guardar[] = [$r['id'], $res, $f];
    }
    $n = 0;
    foreach (array_chunk($lote, 400) as $i => $parte) {
      $r = niftyPost($c['url'], $c['clave'], ['turnos' => $parte]);
      if (!$r['ok']) { privadoSet('nifty_error', date('d/m H:i') . ' · ' . $r['error']); return ['ok' => false, 'error' => $r['error'], 'enviados' => $n]; }
      $st = db()->prepare('REPLACE INTO nifty_env (id, reservado, firma) VALUES (?,?,?)');
      foreach (array_slice($guardar, $i * 400, 400) as $g) $st->execute($g);
      $n += count($parte);
    }
    privadoSet('nifty_ts', (string)$hasta); privadoSet('nifty_error', '');
    if ($n) { privadoSet('nifty_ultimo', date('d/m H:i')); privadoSet('nifty_total', (string)((int)(privadoGet('nifty_total') ?? 0) + $n)); }
    return ['ok' => true, 'enviados' => $n];
  } catch (Throwable $e) { error_log('nifty: ' . $e->getMessage()); try { privadoSet('nifty_error', date('d/m H:i') . ' · ' . $e->getMessage()); } catch (Throwable $x) {} return ['ok' => false, 'error' => $e->getMessage()]; }
}

function niftyEstadoConexion(): array {
  $c = niftyCfg();
  return ['url' => $c['url'], 'conectado' => $c['clave'] !== '', 'ultimo' => (string)(privadoGet('nifty_ultimo') ?? ''), 'total' => (int)(privadoGet('nifty_total') ?? 0), 'error' => (string)(privadoGet('nifty_error') ?? '')];
}
