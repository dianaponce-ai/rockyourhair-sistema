<?php
/*
 * API del sistema Rock Your Hair Studio · Nifty Agency (base: sistema CMG)
 * Un solo archivo: /api/?a=accion
 * Los datos se guardan como registros JSON por colección (tabla `registros`)
 * y valores sueltos (tabla `ajustes`). Los permisos se aplican acá, no en el navegador.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

$CFG_FILE = __DIR__ . '/config.php';
if (!is_file($CFG_FILE)) fallar(500, 'Falta el archivo api/config.php. Copia config.sample.php como config.php y complétalo.');
$CFG = require $CFG_FILE;
require __DIR__ . '/push.php';
require __DIR__ . '/nifty.php';

/* ---------- colecciones y permisos ---------- */
const COLECCIONES = ['servicios','serviciosBaja','personal','personalBaja','productos','turnos','ventas','gastos','cuentas','clientes','proveedores','galeria','giftcards','espera','cambios','paquetes','ventasPaq','bloqueos','retiros','log','retirosStock'];
const MIN_APP_V = 1;
const PREF = 'RYH';
const ONLINE = 'Tarjeta en línea (Banorte)';                                                  // código de reservas y gift cards
const AJUSTES = ['cierres','fondo','comProd','sueldosPagados','aperturas','fotoEquipo','comBaseLista','categorias','canje'];
const NO_LEE = [
  'recepcion'   => ['cuentas','cambios'],
  'profesional' => ['gastos','cuentas','ventas','ventasPaq','retiros','cambios','proveedores'],
];
const ESCRIBE = [
  'recepcion'   => ['turnos','clientes','productos','retirosStock','log','espera','galeria','bloqueos','ventas','ventasPaq','retiros','giftcards','gastos','servicios','serviciosBaja'],
  'profesional' => ['turnos','clientes','productos','retirosStock','log','espera','galeria','bloqueos'],
];
const BORRA = ['retirosStock','galeria','bloqueos','espera','servicios'];
/* además, recepción puede eliminar turnos (y lo que ese turno movió en la caja) */
const BORRA_ROL = ['recepcion' => ['turnos','gastos','ventas','ventasPaq','retiros']];
const AJ_LEE = [
  'recepcion'   => ['cierres','fondo','comProd','aperturas','fotoEquipo','comBaseLista','categorias'],
  'profesional' => ['comProd','fotoEquipo','comBaseLista','categorias'],
];
const AJ_ESCRIBE = ['recepcion' => ['cierres','fondo','aperturas','categorias'], 'profesional' => []];
/* campos que solo ve administración: se vacían al leer y se conservan al guardar */
const OCULTOS = [
  'clientes'  => ['tel' => '', 'email' => ''],
  'turnos'    => ['tel' => '', 'email' => ''],
  'personal'  => ['base' => 0, 'com' => 0, 'areas' => null, 'roles' => null],
  'personalBaja' => ['base' => 0, 'com' => 0, 'areas' => null, 'roles' => null],
  'productos' => ['costo' => 0],
];

/* ---------- base de datos ---------- */
function db(): PDO {
  static $pdo = null; global $CFG;
  if ($pdo) return $pdo;
  try {
    $pdo = new PDO("mysql:host={$CFG['db_host']};dbname={$CFG['db_name']};charset=utf8mb4", $CFG['db_user'], $CFG['db_pass'],
      [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
  } catch (Throwable $e) { fallar(500, 'No se pudo conectar a la base de datos. Revisa los datos de api/config.php.'); }
  $pdo->exec("CREATE TABLE IF NOT EXISTS registros (col VARCHAR(32) NOT NULL, id VARCHAR(80) NOT NULL, datos LONGTEXT NOT NULL, ts BIGINT NOT NULL, borrado TINYINT NOT NULL DEFAULT 0, PRIMARY KEY (col,id), KEY k_ts (ts)) DEFAULT CHARSET=utf8mb4");
  $pdo->exec("CREATE TABLE IF NOT EXISTS ajustes (clave VARCHAR(40) NOT NULL PRIMARY KEY, valor LONGTEXT NOT NULL, ts BIGINT NOT NULL) DEFAULT CHARSET=utf8mb4");
  $pdo->exec("CREATE TABLE IF NOT EXISTS auditoria (id BIGINT AUTO_INCREMENT PRIMARY KEY, ts BIGINT NOT NULL, usuario VARCHAR(80) NOT NULL, appv VARCHAR(12) NOT NULL, ua VARCHAR(160) NOT NULL, ip VARCHAR(64) NOT NULL, resumen TEXT NOT NULL, KEY k_ts (ts)) DEFAULT CHARSET=utf8mb4");
  $pdo->exec("CREATE TABLE IF NOT EXISTS sesiones (token CHAR(64) NOT NULL PRIMARY KEY, usuario VARCHAR(80) NOT NULL, creado BIGINT NOT NULL, visto BIGINT NOT NULL) DEFAULT CHARSET=utf8mb4");
  $pdo->exec("CREATE TABLE IF NOT EXISTS intentos (ip VARCHAR(64) NOT NULL, ts BIGINT NOT NULL, KEY k_ip (ip,ts)) DEFAULT CHARSET=utf8mb4");
  return $pdo;
}
function ahora(): int { return (int) floor(microtime(true) * 1000); }
function jdec(string $s) { return json_decode($s); }               // objetos como stdClass: conserva {} vs []
function jenc($v): string { return json_encode($v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); }
/* IDs viejos de servicios que no deben aparecer en la página pública (Google Ads rechaza los anuncios si la página dice "botox").
   En la base siguen igual (los turnos ya cargados los usan); la página pública ve el ID nuevo y al reservar se traduce de vuelta. */
const ID_PUB = [];
function esPublico(): bool { return in_array($_GET['a'] ?? '', ['publico', 'pub_buscar', 'pub_turno', 'pub_guardar', 'pub_mail'], true); }
function salidaJ($v): string { $j = jenc($v); return esPublico() ? strtr($j, ID_PUB) : $j; }
function responder($v): void { echo salidaJ($v); exit; }
function fallar(int $code, string $msg): void { http_response_code($code); echo json_encode(['error' => $msg], JSON_UNESCAPED_UNICODE); exit; }
function entrada() { $b = file_get_contents('php://input'); if ($b && esPublico()) $b = strtr($b, array_flip(ID_PUB)); $j = $b ? json_decode($b) : null; return $j ?: new stdClass; }
function ip(): string { return substr($_SERVER['REMOTE_ADDR'] ?? '?', 0, 64); }

function registro(string $col, string $id) {
  $q = db()->prepare('SELECT datos, borrado FROM registros WHERE col=? AND id=?'); $q->execute([$col, $id]);
  $r = $q->fetch(); return ($r && !$r['borrado']) ? jdec($r['datos']) : null;
}
function todos(string $col): array {
  $q = db()->prepare('SELECT datos FROM registros WHERE col=? AND borrado=0'); $q->execute([$col]);
  return array_map(fn($r) => jdec($r['datos']), $q->fetchAll());
}
function grabar(string $col, string $id, $datos, int $ts): void {
  $q = db()->prepare('INSERT INTO registros (col,id,datos,ts,borrado) VALUES (?,?,?,?,0) ON DUPLICATE KEY UPDATE datos=VALUES(datos), ts=VALUES(ts), borrado=0');
  $q->execute([$col, $id, jenc($datos), $ts]);
}
function borrar(string $col, string $id, int $ts): void {
  db()->prepare('UPDATE registros SET borrado=1, ts=? WHERE col=? AND id=?')->execute([$ts, $col, $id]);
}
/* una copia completa por día (se guardan 30): si alguien pisa datos sin querer, se recuperan de acá */
function respaldoDiario(): void {
  try {
    $hoy = date('Y-m-d'); if (privadoGet('respaldo_dia') === $hoy) return; privadoSet('respaldo_dia', $hoy);
    db()->exec("CREATE TABLE IF NOT EXISTS respaldos (dia CHAR(10) NOT NULL PRIMARY KEY, datos LONGBLOB NOT NULL) DEFAULT CHARSET=utf8mb4");
    $reg = []; foreach (db()->query('SELECT col, id, datos, ts FROM registros WHERE borrado=0') as $r) $reg[] = ['col' => $r['col'], 'id' => $r['id'], 'ts' => (int)$r['ts'], 'datos' => jdec($r['datos'])];
    $aj = []; foreach (db()->query('SELECT clave, valor FROM ajustes') as $r) $aj[$r['clave']] = jdec($r['valor']);
    db()->prepare('REPLACE INTO respaldos (dia, datos) VALUES (?,?)')->execute([$hoy, gzencode(jenc(['dia' => $hoy, 'registros' => $reg, 'ajustes' => $aj]), 6)]);
    db()->prepare('DELETE FROM respaldos WHERE dia < ?')->execute([date('Y-m-d', strtotime('-30 days'))]);
  } catch (Throwable $e) {}
}
/* mezcla de tres: lo que hay hoy en el servidor + solo lo que esta persona cambió respecto de lo que ella veía */
function merge3($prev, $new, $old) {
  if (is_object($prev) && is_object($new) && is_object($old)) { $m = clone $prev;
    foreach (array_unique(array_merge(array_keys((array)$new), array_keys((array)$old))) as $k) { $hn = property_exists($new, $k); $ho = property_exists($old, $k);
      if ($hn && $ho && jenc($new->$k) === jenc($old->$k)) continue;
      if (!$hn) { unset($m->$k); continue; }
      $m->$k = property_exists($m, $k) ? merge3($m->$k, $new->$k, $ho ? $old->$k : new stdClass) : $new->$k; }
    return $m; }
  if (is_array($prev) && is_array($new) && is_array($old) && ($cl = claveLista($prev, $new, $old)) !== null) return mergeLista($prev, $new, $old, $cl);
  return jenc($new) === jenc($old) ? $prev : $new;
}
/* listas de fichas con nombre o id (p. ej. las categorías): se aplica solo lo que esta persona agregó, cambió, borró o reordenó, sin pisar el resto de la lista */
/* quién hace qué (personal.servs): se aplican solo los servicios que esta persona agregó o quitó; nunca se reemplaza la lista entera por una copia vieja */
function idServ($x): string { return is_array($x) ? (string)($x[0] ?? '') : (is_object($x) ? (string)($x->id ?? '') : (string)$x); }
function mergeServs(array $prev, array $new, ?array $old): array {
  $ids = fn(array $l) => array_values(array_filter(array_map('idServ', $l), fn($i) => $i !== ''));
  $P = $ids($prev); $N = $ids($new); $O = $old === null ? null : $ids($old);
  $agregados = $O === null ? array_diff($N, $P) : array_diff($N, $O);          // sin copia de referencia: solo se suma, nunca se quita
  $quitados = $O === null ? [] : array_diff($O, $N);
  $res = []; foreach ($prev as $x) { if (in_array(idServ($x), $quitados, true)) continue; $res[] = $x; }
  foreach ($new as $x) { $i = idServ($x); if (in_array($i, $agregados, true) && !in_array($i, array_map('idServ', $res), true)) $res[] = $x; }
  return $res;
}
function claveLista(array $a, array $b, array $c): ?string {
  $todos = array_merge($a, $b, $c); if (!$todos) return null;
  foreach (['id', 'nombre'] as $k) { $ok = true; foreach ($todos as $x) if (!is_object($x) || !isset($x->$k) || !is_scalar($x->$k)) { $ok = false; break; } if ($ok) return $k; }
  return null;
}
function mergeLista(array $prev, array $new, array $old, string $k): array {
  $ix = function (array $l) use ($k) { $m = []; foreach ($l as $x) { $m['k:' . $x->$k] ??= $x; } return $m; };
  $P = $ix($prev); $N = $ix($new); $O = $ix($old);
  $res = [];                                                                        // lo del servidor, con los cambios y bajas de esta persona
  foreach ($P as $id => $x) {
    if (isset($O[$id]) && !isset($N[$id])) continue;                                // esta persona lo borró
    if (isset($N[$id]) && (!isset($O[$id]) || jenc($N[$id]) !== jenc($O[$id]))) $x = isset($O[$id]) ? merge3($x, $N[$id], $O[$id]) : $N[$id];
    $res[$id] = $x;
  }
  foreach ($N as $id => $x) if (!isset($O[$id]) && !isset($res[$id])) $res[$id] = $x; // lo que agregó (si nadie lo tenía ya)
  $comunes = fn(array $l, array $en) => array_values(array_filter(array_keys($l), fn($id) => isset($en[$id])));
  $orden = jenc($comunes($N, $O)) !== jenc($comunes($O, $N)) || array_diff_key($N, $O);   // reordenó o agregó: se respeta su orden
  if ($orden) {
    $fin = []; foreach ($N as $id => $_) if (isset($res[$id])) $fin[$id] = $res[$id];
    $ant = null; foreach (array_keys($P) as $id) {                                 // lo que agregaron otras personas queda junto a su vecino de antes
      if (isset($res[$id]) && !isset($fin[$id])) { if ($ant === null) $fin = [$id => $res[$id]] + $fin; else { $pos = array_search($ant, array_keys($fin), true); $fin = array_slice($fin, 0, $pos + 1, true) + [$id => $res[$id]] + array_slice($fin, $pos + 1, null, true); } }
      if (isset($fin[$id])) $ant = $id;
    }
    $res = $fin;
  }
  return array_values($res);
}
function ajuste(string $k) { $q = db()->prepare('SELECT valor FROM ajustes WHERE clave=?'); $q->execute([$k]); $r = $q->fetch(); return $r ? jdec($r['valor']) : null; }
function grabarAjuste(string $k, $v, int $ts): void { db()->prepare('INSERT INTO ajustes (clave,valor,ts) VALUES (?,?,?) ON DUPLICATE KEY UPDATE valor=VALUES(valor), ts=VALUES(ts)')->execute([$k, jenc($v), $ts]); }

/* ---------- sesión ---------- */
function rolDe($p): string { if (!$p) return 'profesional'; if (($p->acceso ?? '') === 'ambos') return 'recepcion'; /* profesional + recepción: ve y hace lo de recepción */ if (in_array($p->acceso ?? '', ['admin','recepcion','profesional'], true)) return $p->acceso; $r = $p->rol ?? ''; return $r === 'Dueña' ? 'admin' : ($r === 'Recepción' ? 'recepcion' : 'profesional'); }
function usuario(): ?array {
  static $u = false; if ($u !== false) return $u;
  $t = $_COOKIE['cmg_s'] ?? ''; $u = null;
  if (!preg_match('/^[a-f0-9]{64}$/', $t)) return null;
  $q = db()->prepare('SELECT usuario, visto FROM sesiones WHERE token=?'); $q->execute([$t]); $s = $q->fetch();
  if (!$s || ahora() - (int)$s['visto'] > 45 * 86400000) return null;
  if (ahora() - (int)$s['visto'] > 3600000) db()->prepare('UPDATE sesiones SET visto=? WHERE token=?')->execute([ahora(), $t]);
  if ($s['usuario'] === 'admin') return $u = ['id' => 'admin', 'nombre' => 'Administración', 'rol' => 'admin'];
  $p = registro('personal', $s['usuario']);
  if (!$p || !empty($p->baja)) return null;
  return $u = ['id' => $p->id, 'nombre' => $p->nombre, 'rol' => rolDe($p)];
}
function exigir(): array { $u = usuario(); if (!$u) fallar(401, 'Tu sesión venció. Vuelve a entrar con tu PIN.'); return $u; }
function bloqueado(): bool {
  $q = db()->prepare('SELECT COUNT(*) n FROM intentos WHERE ip=? AND ts>?'); $q->execute([ip(), ahora() - 15 * 60000]);
  return (int)$q->fetch()['n'] >= 8;
}

/* ---------- filtros por rol ---------- */
function paraRol(string $col, $d, string $rol) {
  if (!is_object($d)) return $d;
  if ($col === 'personal') { $d = clone $d; $d->tienePin = !empty($d->pin); unset($d->pin); }
  if (($col === 'turnos' || $col === 'clientes') && !empty($d->tel)) { $d = clone $d; $d->telMal = !preg_match(TEL_OK, telNorm($d->tel)); }
  if ($rol !== 'admin' && isset(OCULTOS[$col])) { $orig = $d; $d = clone $d; foreach (OCULTOS[$col] as $k => $v) if (property_exists($d, $k)) $d->$k = $v;
    if (($col === 'clientes' || $col === 'turnos') && !empty($orig->tel)) $d->tel = 'ref:' . $col . ':' . ($orig->id ?? '');
    if (($col === 'personal' || $col === 'personalBaja') && !empty($orig->roles) && is_array($orig->roles))     // el equipo ve qué rol y área tiene cada una, sin comisiones ni sueldos
      $d->roles = array_values(array_map(fn($r) => (object)['rol' => $r->rol ?? '', 'area' => $r->area ?? ''], array_filter($orig->roles, 'is_object'))); }
  return $d;
}
function puedeLeer(string $col, string $rol): bool { return $rol === 'admin' || !in_array($col, NO_LEE[$rol] ?? [], true); }
function puedeLeerAj(string $k, string $rol): bool { return $rol === 'admin' || in_array($k, AJ_LEE[$rol] ?? [], true); }

/* ---------- utilidades de turnos ---------- */
function mins(string $h): int { $p = explode(':', $h); return ((int)$p[0]) * 60 + (int)($p[1] ?? 0); }
function servicios(): array { static $m = null; if ($m === null) { $m = []; foreach (array_merge(todos('servicios'), todos('serviciosBaja')) as $s) $m[$s->id] = $s; } return $m; }
function segmentos(string $sid, int $ini, int $dur): array {
  $s = servicios()[$sid] ?? null;
  if (!$s || empty($s->pose)) return [[$ini, $ini + $dur]];
  $a = $ini + (int)$s->pose->desde; $b = $a + (int)$s->pose->dur;
  return array_values(array_filter([[$ini, $a], [$b, $ini + $dur]], fn($x) => $x[1] > $x[0]));
}
function itemsDe($t): array { return (isset($t->items) && is_array($t->items) && $t->items) ? $t->items : [(object)['servId' => $t->servId ?? '', 'proId' => $t->proId ?? '', 'ini' => 0, 'dur' => $t->dur ?? 60]]; }
function chocaTurno($t, ?string $excluir = null): bool {
  $q = db()->prepare("SELECT datos FROM registros WHERE col='turnos' AND borrado=0 AND datos LIKE ?");
  $q->execute(['%"fecha":"' . $t->fecha . '"%']);
  $base = mins($t->hora);
  foreach ($q->fetchAll() as $r) {
    $o = jdec($r['datos']); if (!$o || ($o->fecha ?? '') !== $t->fecha || $o->id === $excluir || $o->id === $t->id) continue;
    if (in_array($o->estado ?? '', ['cancelado', 'ausente'], true)) continue;
    foreach (itemsDe($o) as $i) foreach (itemsDe($t) as $n) {
      if (($i->proId ?? '') !== ($n->proId ?? '') || ($n->proId ?? '') === '*') continue;
      foreach (segmentos($i->servId ?? '', mins($o->hora) + (int)($i->ini ?? 0), (int)($i->dur ?? 60)) as [$x1, $y1])
        foreach (segmentos($n->servId ?? '', $base + (int)($n->ini ?? 0), (int)($n->dur ?? 60)) as [$x2, $y2])
          if ($x2 < $y1 && $x1 < $y2) return true;
    }
  }
  if (cabenSinAsignar($t, $excluir)) return false;
  /* si los turnos "sin asignar" que ya estaban ese día no se podían repartir ni sin este turno (por ejemplo, uno que termina pasada la hora de cierre),
     eso no es culpa de la clienta: no se le bloquea la reserva. Solo se rechaza si este turno es el que rompe el reparto. */
  return cabenSinAsignar($t, $excluir, false);
}
/* turnos "sin asignar" (proId *): tiene que existir una forma de repartirlos entre las profesionales libres */
/* fotos de "lo que se hizo" (tipo Después) de la clienta para el turnero: las 6 más nuevas, achicadas para que la respuesta sea liviana */
function fotosResultado($c): array {
  $fs = array_values(array_filter((array)($c->fotos ?? []), fn($f) => is_object($f) && ($f->tipo ?? '') === 'Después' && !empty($f->src) && strpos((string)$f->src, 'data:image/') === 0));
  usort($fs, fn($a, $b) => strcmp((string)($b->fecha ?? ''), (string)($a->fecha ?? '')));
  $out = [];
  foreach (array_slice($fs, 0, 6) as $f) {
    $src = (string)$f->src;
    if (function_exists('imagecreatefromstring') && preg_match('#^data:image/[a-z+]+;base64,(.+)$#s', $src, $m)) {
      $im = @imagecreatefromstring((string)base64_decode($m[1], true));
      if ($im) {
        $w = imagesx($im); $h = imagesy($im); $k = min(1, 640 / max($w, $h, 1));
        if ($k < 1) { $n = imagescale($im, max(1, (int)round($w * $k)), max(1, (int)round($h * $k))); if ($n) { imagedestroy($im); $im = $n; } }
        ob_start(); imagejpeg($im, null, 78); $jpg = ob_get_clean(); imagedestroy($im);
        if ($jpg) $src = 'data:image/jpeg;base64,' . base64_encode($jpg);
      }
    }
    if (strlen($src) > 600000) continue;
    $out[] = ['id' => $f->id ?? '', 'src' => $src, 'tipo' => 'Después', 'fecha' => $f->fecha ?? ''];
  }
  return $out;
}
function trabajaPHP($p, string $f, int $ini, int $dur): bool {
  $dow = (int)date('w', strtotime($f)); $hs = $p->horario ?? null;
  $h = is_array($hs) ? ($hs[$dow] ?? null) : (is_object($hs) ? ($hs->{$dow} ?? null) : null);
  if (!$h || $ini < (int)$h[0] || $ini + $dur > (int)$h[1]) return false;
  foreach (todos('bloqueos') as $b) {
    if (!empty($b->proId) && $b->proId !== $p->id) continue;
    if ($f < ($b->desde ?? '') || $f > ($b->hasta ?? '')) continue;
    if (!empty($b->todoDia) || ($ini < (int)($b->hFin ?? 1440) && (int)($b->hIni ?? 0) < $ini + $dur)) return false;
  }
  return true;
}
function cabenSinAsignar($t, ?string $excluir = null, bool $conNuevo = true): bool {
  $asig = []; $sin = [];
  $q = db()->prepare("SELECT datos FROM registros WHERE col='turnos' AND borrado=0 AND datos LIKE ?"); $q->execute(['%"fecha":"' . $t->fecha . '"%']);
  $todos = array_map(fn($r) => jdec($r['datos']), $q->fetchAll()); if ($conNuevo) $todos[] = $t;
  foreach ($todos as $o) {
    if (!$o || ($o->fecha ?? '') !== $t->fecha || (($o->id ?? '') === $excluir) || (($o !== $t) && ($o->id ?? '') === ($t->id ?? ''))) continue;
    if (in_array($o->estado ?? '', ['cancelado', 'ausente'], true)) continue;
    foreach (itemsDe($o) as $i) { $x = ['s' => $i->servId ?? '', 'p' => $i->proId ?? '', 'a' => mins($o->hora) + (int)($i->ini ?? 0), 'd' => (int)($i->dur ?? 60)];
      if ($x['p'] === '*') $sin[] = $x; else $asig[] = $x; }
  }
  if (!$sin) return true;
  $choca = function ($x, $y) { foreach (segmentos($x['s'], $x['a'], $x['d']) as [$a1, $b1]) foreach (segmentos($y['s'], $y['a'], $y['d']) as [$a2, $b2]) if ($a2 < $b1 && $a1 < $b2) return true; return false; };
  usort($sin, fn($x, $y) => $x['a'] <=> $y['a']);
  $pers = array_filter(todos('personal'), fn($p) => empty($p->baja));
  $cands = [];
  foreach ($sin as $k => $x) { $cands[$k] = [];
    foreach ($pers as $p) {
      $hace = false; foreach (($p->servs ?? []) as $sv) if ((is_array($sv) ? ($sv[0] ?? '') : $sv) === $x['s']) { $hace = true; break; }
      if (!$hace || !trabajaPHP($p, $t->fecha, $x['a'], $x['d'])) continue;
      $ocup = false; foreach ($asig as $y) if ($y['p'] === $p->id && $choca($x, $y)) { $ocup = true; break; }
      if (!$ocup) $cands[$k][] = $p->id;
    } }
  $el = []; $pasos = 0;
  $bt = function ($k) use (&$bt, &$el, &$pasos, $sin, $cands, $choca) {
    if ($k === count($sin) || ++$pasos > 20000) return true;
    foreach ($cands[$k] as $pid) { $usa = false; for ($j = 0; $j < $k; $j++) if ($el[$j] === $pid && $choca($sin[$k], $sin[$j])) { $usa = true; break; }
      if ($usa) continue; $el[$k] = $pid; if ($bt($k + 1)) return true; }
    return false; };
  return $bt(0);
}
function diaDelMes(string $f, int $n, int $dow): bool {   // ej. el 3er martes del mes; n=5 = el último
  $t = strtotime($f); if ((int)date('w', $t) !== $dow) return false;
  if ($n === 5) return date('m', $t + 7 * 86400) !== date('m', $t);
  return (int)ceil((int)date('j', $t) / 7) === $n;
}
/* corrige un WhatsApp mal cargado en la ficha y en los turnos que vienen de esa clienta */
function actualizarTel(string $viejo, string $nuevo, string $nombre, int $ts): int {
  $n = 0; $hoy = date('Y-m-d');
  foreach (todos('turnos') as $t) { $tt = telNorm($t->tel ?? '');
    if (($viejo !== '' && $tt === $viejo) || (($t->cliente ?? '') === $nombre && ($t->fecha ?? '') >= $hoy)) { if (($t->tel ?? '') !== $nuevo) { $t->tel = $nuevo; grabar('turnos', $t->id, $t, $ts); $n++; } } }
  foreach (todos('clientes') as $c) { if (($viejo !== '' && telNorm($c->tel ?? '') === $viejo) || ($nombre !== '' && ($c->nombre ?? '') === $nombre)) { $c->tel = $nuevo; grabar('clientes', $c->id, $c, $ts); } }
  return $n;
}
const TEL_OK = '/^(52\d{10}|1\d{10}|549\d{10}|57\d{10}|58\d{10}|34\d{9}|56\d{9}|51\d{9}|502\d{8})$/';
function mandarMailTurno($t, string $html, string $asunto): bool {
  global $CFG;
  $html = preg_replace('#<(script|iframe|object|embed|form)\b.*?</\1>#is', '', $html);
  $html = preg_replace('/\son\w+="[^"]*"/i', '', $html);
  $doc = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;background:#F3F3F1;font-family:Arial,Helvetica,sans-serif}.ml{max-width:560px;margin:0 auto;background:#fff;color:#1a1a1a;font-size:14px;line-height:1.5}.ml-top{background:#000;color:#fff;padding:18px;text-align:center}.ml-top b{font-size:34px;font-family:Georgia,serif;font-weight:400}.ml-top span{font-size:10px;letter-spacing:.14em;margin-left:4px}.ml-body{padding:20px}.ml-card{background:#F3F1EC;border-radius:10px;padding:12px 14px;margin:12px 0 16px}.ml-card span{display:block;font-size:11.5px;color:#777}.ml-card div{margin-bottom:8px}.ml-hl{background:#FBF3E7;border-left:3px solid #A8733F;border-radius:8px;padding:12px 14px}.ml-btn{display:inline-block;background:#1F7A4D;color:#fff!important;text-decoration:none;font-weight:700;border-radius:999px;padding:10px 18px;margin-top:4px}.ml-small{font-size:12.5px;color:#777}.ml-foot{text-align:center;font-size:11.5px;color:#999;padding:12px;border-top:1px solid #eee}.ml-sena{background:#EAF5EE;border-radius:8px;padding:8px 10px;font-size:13px}</style></head><body>' . $html . '</body></html>';
  $from = (string)cfgv('mail_desde', ''); $nom = (string)cfgv('mail_nombre', 'Rock Your Hair Studio');
  $hdr = "MIME-Version: 1.0\r\nContent-Type: text/html; charset=UTF-8\r\nFrom: =?UTF-8?B?" . base64_encode($nom) . "?= <$from>\r\nReply-To: $from\r\n";
  return $from ? (bool) @mail($t->email, '=?UTF-8?B?' . base64_encode($asunto) . '?=', $doc, $hdr, '-f' . $from) : false;
}
function horasHasta($t): float { $ts = strtotime($t->fecha . ' ' . $t->hora . ':00'); return ($ts - time()) / 3600; }
function soloDigitos($s): string { return preg_replace('/\D/', '', (string)$s); }
function telNorm($s): string {                                      // WhatsApp con código de país; 10 dígitos sin código = México (52)
  $d = soloDigitos($s); if ($d === '') return '';
  if (str_starts_with($d, '00')) $d = substr($d, 2);
  if (strlen($d) === 13 && str_starts_with($d, '521')) return '52' . substr($d, 3);   // formato viejo de celulares de México
  if (strlen($d) === 10) return '52' . $d;
  if (strlen($d) === 12 && str_starts_with($d, '54') && !str_starts_with($d, '549')) return '549' . substr($d, 2);
  return $d;                                                         // ya trae el código de país (lo valida TEL_OK)
}
function clientePorTel(string $tel) {
  $d = substr(soloDigitos($tel), -8); if (strlen($d) < 8) return null;
  $q = db()->prepare("SELECT datos FROM registros WHERE col='clientes' AND borrado=0 AND datos LIKE ?"); $q->execute(['%' . $d . '%']);
  foreach ($q->fetchAll() as $r) { $c = jdec($r['datos']); if ($c && str_ends_with(soloDigitos($c->tel ?? ''), $d)) return $c; }
  return null;
}
/* una reserva online que no se pudo guardar: se le avisa a la clienta el motivo y queda anotado en el Historial para poder revisarlo */
function rechazarReserva(array &$res, string $msg, $d, string $motivo, string $id, int $ts): void {
  $res['errores'][] = $msg;
  $sv = []; foreach (itemsDe($d) as $i) $sv[] = (string)($i->servId ?? '?') . '/' . (string)($i->proId ?? '');
  logPub('Reserva online no completada', mb_substr(trim((string)($d->cliente ?? '')) . ' · ...' . substr(telNorm((string)($d->tel ?? '')), -4) . ' · ' . ($d->fecha ?? '') . ' ' . ($d->hora ?? '') . ' · ' . $motivo . ' · ' . implode(', ', $sv) . (!empty($d->sena) ? ' · con seña' : ''), 0, 400), $id, $ts);
}
function logPub(string $accion, string $detalle, string $ref, int $ts): void { $lid = 'l' . bin2hex(random_bytes(6)); grabar('log', $lid, (object)['id' => $lid, 'fecha' => date('Y-m-d'), 'hora' => date('H:i'), 'ts' => $ts, 'quien' => 'Clienta (turnero online)', 'accion' => $accion, 'detalle' => $detalle, 'ref' => $ref], $ts); }
function rolPublico($p): string {                    // lo que ve la clienta: el oficio, nunca "Dueña"
  $nombres = [];
  foreach (($p->roles ?? []) as $r) if (!empty($r->area) && !empty($r->rol)) $nombres[] = $r->rol;
  $nombres = array_values(array_unique($nombres));
  if ($nombres) return count($nombres) > 1 ? implode(', ', array_slice($nombres, 0, -1)) . ' y ' . mb_strtolower(end($nombres)) : $nombres[0];
  $t = (string)($p->especialidad ?? $p->rol ?? '');
  if ($t === '' || preg_match('/^(Dueña|Recepcionista|Recepción|Administración)/u', $t)) return 'Estilista';
  return $t;
}
/* de dónde vino la clienta que reservó online (lo anota el turnero con los utm y los clics de anuncios): Meta, Google u otro */
function atribucion($a): ?object {
  if (!is_object($a)) return null;
  $l = fn($k, $n) => mb_substr(trim((string)($a->$k ?? '')), 0, $n);
  $src = strtolower($l('src', 60)); $med = strtolower($l('med', 60)); $ref = strtolower($l('ref', 120));
  $canal = (!empty($a->fbclid) || preg_match('/^(meta|facebook|fb|instagram|ig)$/', $src) || preg_match('/(facebook|instagram)\./', $ref)) ? 'meta'
    : ((!empty($a->gclid) || preg_match('/^(google|adwords|youtube)$/', $src)) ? 'google' : ($src !== '' ? $src : 'otro'));
  if ($canal === 'otro' && $ref === '' && $src === '') return null;
  return (object)['canal' => mb_substr($canal, 0, 30), 'fuente' => $src !== '' ? $src . ($med !== '' ? ' / ' . $med : '') : ($ref !== '' ? $ref : ''), 'campania' => $l('camp', 120)];
}
function enmascarar(string $m): string { if (!str_contains($m, '@')) return ''; [$a, $b] = explode('@', $m, 2); return substr($a, 0, 2) . '•••@' . $b; }


/* ---------- Rock Your Hair: pagos con tarjeta, uso de Carolina y datos iniciales ---------- */
function pagosTabla(): void { db()->exec("CREATE TABLE IF NOT EXISTS pagos (id VARCHAR(24) NOT NULL PRIMARY KEY, monto INT NOT NULL, aut VARCHAR(12) NOT NULL, tarjeta VARCHAR(40) NOT NULL, prueba TINYINT NOT NULL DEFAULT 0, turno VARCHAR(80) NULL, ts BIGINT NOT NULL, usado TINYINT NOT NULL DEFAULT 0) DEFAULT CHARSET=utf8mb4"); }
function pagoUsar(string $id, int $monto, string $turno): ?array {
  pagosTabla(); $q = db()->prepare('SELECT * FROM pagos WHERE id=? AND usado=0 AND monto=? AND ts>?'); $q->execute([$id, $monto, ahora() - 2 * 3600000]);
  $r = $q->fetch(); if (!$r) return null;
  db()->prepare('UPDATE pagos SET usado=1, turno=? WHERE id=?')->execute([$turno, $id]); return $r;
}
function carolinaTabla(): void { db()->exec("CREATE TABLE IF NOT EXISTS carolina_uso (ip VARCHAR(64) NOT NULL, ts BIGINT NOT NULL, KEY k_ip (ip,ts), KEY k_ts (ts)) DEFAULT CHARSET=utf8mb4"); }
/* primera vez: si la base está vacía, carga servicios, equipo y productos de api/semilla.json */
function sembrar(): void {
  $f = __DIR__ . '/semilla.json'; if (!is_file($f)) return;
  if ((int)db()->query('SELECT COUNT(*) n FROM registros')->fetch()['n'] > 0) return;
  $d = json_decode((string)file_get_contents($f)); if (!$d) return; $ts = ahora();
  foreach (COLECCIONES as $c) foreach (($d->$c ?? []) as $r) if (is_object($r) && !empty($r->id)) grabar($c, (string)$r->id, $r, $ts);
  foreach (AJUSTES as $k) if (isset($d->$k)) db()->prepare('REPLACE INTO ajustes (clave, valor, ts) VALUES (?,?,?)')->execute([$k, jenc($d->$k), $ts]);
}

/* ---------- configuración cargada desde el sistema (Administración → Configuración) ---------- */
const CONFIG_CAMPOS = ['pago_modo' => 't', 'pago_proveedor' => 't', 'pago_merchant' => 't', 'pago_usuario' => 't', 'pago_clave' => 's', 'pago_terminal' => 't',
  'wa_numero' => 't', 'wa_phone_id' => 't', 'wa_waba_id' => 't', 'wa_token' => 's', 'wa_app_secret' => 's', 'wa_verify' => 's',
  'meta_page_id' => 't', 'meta_ig_id' => 't', 'meta_page_token' => 's', 'tw_sid' => 't', 'tw_token' => 's', 'tw_from' => 't',
  'gtm' => 't', 'ga4' => 't', 'ads_id' => 't', 'ads_label' => 't', 'pixel' => 't', 'anthropic_key' => 's', 'carolina_modelo' => 't', 'mail_desde' => 't', 'mail_nombre' => 't'];
function configTabla(): void { db()->exec("CREATE TABLE IF NOT EXISTS config_sistema (clave VARCHAR(60) NOT NULL PRIMARY KEY, valor TEXT NOT NULL, ts BIGINT NOT NULL) DEFAULT CHARSET=utf8mb4"); }
function configClave(): string { global $CFG; return hash('sha256', (string)($CFG['clave_cifrado'] ?? ($CFG['db_pass'] . '|ryh-config')), true); }
function cifrar(string $v): string { $iv = random_bytes(12); $c = openssl_encrypt($v, 'aes-256-gcm', configClave(), OPENSSL_RAW_DATA, $iv, $tag); return 'g1:' . base64_encode($iv . $tag . $c); }
function descifrar(string $v): string { if (!str_starts_with($v, 'g1:')) return $v; $b = base64_decode(substr($v, 3)); $r = openssl_decrypt(substr($b, 28), 'aes-256-gcm', configClave(), OPENSSL_RAW_DATA, substr($b, 0, 12), substr($b, 12, 16)); return $r === false ? '' : $r; }
function configTodo(): array {
  static $c = null; if ($c !== null) return $c; $c = [];
  try { configTabla(); foreach (db()->query('SELECT clave, valor FROM config_sistema') as $r) $c[$r['clave']] = (CONFIG_CAMPOS[$r['clave']] ?? 't') === 's' ? descifrar($r['valor']) : $r['valor']; } catch (Throwable $e) {}
  return $c;
}
function configGuardar(string $k, string $v): void {
  configTabla();
  if ($v === '') { db()->prepare('DELETE FROM config_sistema WHERE clave=?')->execute([$k]); return; }
  db()->prepare('REPLACE INTO config_sistema (clave, valor, ts) VALUES (?,?,?)')->execute([$k, CONFIG_CAMPOS[$k] === 's' ? cifrar($v) : $v, ahora()]);
}
function configPublica(): array {
  $o = []; foreach (configTodo() as $k => $v) { if (!isset(CONFIG_CAMPOS[$k])) continue; $o[$k] = CONFIG_CAMPOS[$k] === 's' ? ['set' => $v !== '', 'fin' => mb_substr($v, -4)] : $v; }
  global $CFG; if (!isset($o['anthropic_key']) && !empty($CFG['anthropic_key'])) $o['anthropic_key'] = ['set' => true, 'fin' => mb_substr((string)$CFG['anthropic_key'], -4) . ' (config.php)'];
  return $o;
}
/* un valor de configuración: primero lo cargado en el sistema, después api/config.php */
function cfgv(string $k, $def = null) { $c = configTodo(); if (isset($c[$k]) && $c[$k] !== '') return $c[$k]; global $CFG; return $CFG[$k] ?? $def; }
function pagosPrueba(): bool { global $CFG; $m = cfgv('pago_modo', ''); return $m !== '' ? $m === 'prueba' : !empty($CFG['pagos_prueba']); }
/* =============================== acciones =============================== */
$a = $_GET['a'] ?? '';
date_default_timezone_set($CFG['zona_horaria'] ?? 'America/Mexico_City');

if (in_array($a, ['publico', 'equipo'], true)) sembrar();
switch ($a) {

/* ----- login ----- */
case 'equipo': {
  $lista = [];
  foreach (todos('personal') as $p) if (empty($p->baja)) $lista[] = ['id' => $p->id, 'nombre' => $p->nombre, 'rol' => $p->rol ?? '', 'color' => $p->color ?? '#8A5A3B', 'foto' => $p->foto ?? null, 'tienePin' => !empty($p->pin)];
  responder(['equipo' => $lista, 'usuario' => usuario()]);
}
case 'login': {
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') fallar(405, 'Método no permitido');
  if (bloqueado()) fallar(429, 'Demasiados intentos. Espera 15 minutos y vuelve a probar.');
  $in = entrada(); $id = (string)($in->id ?? ''); $pin = soloDigitos($in->pin ?? '');
  $ok = false;
  if ($id === 'admin') $ok = $pin !== '' && hash_equals(soloDigitos($CFG['pin_admin'] ?? ''), $pin) && strlen($pin) >= 4 && $CFG['pin_admin'] !== '000000';
  else { $p = registro('personal', $id); $ok = $p && empty($p->baja) && !empty($p->pin) && password_verify($pin, $p->pin); }
  if (!$ok) { db()->prepare('INSERT INTO intentos (ip,ts) VALUES (?,?)')->execute([ip(), ahora()]); fallar(403, 'PIN incorrecto.'); }
  $tok = bin2hex(random_bytes(32));
  db()->prepare('INSERT INTO sesiones (token,usuario,creado,visto) VALUES (?,?,?,?)')->execute([$tok, $id, ahora(), ahora()]);
  setcookie('cmg_s', $tok, ['expires' => time() + 45 * 86400, 'path' => '/', 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => true, 'samesite' => 'Strict']);
  $_COOKIE['cmg_s'] = $tok;
  responder(['usuario' => usuario()]);
}
case 'salir': {
  $t = $_COOKIE['cmg_s'] ?? ''; if ($t) db()->prepare('DELETE FROM sesiones WHERE token=?')->execute([$t]);
  setcookie('cmg_s', '', ['expires' => 1, 'path' => '/']); responder(['ok' => true]);
}

/* ----- datos del sistema ----- */
case 'estado': {
  $u = exigir(); $rol = $u['rol']; $out = [];
  $q = db()->query('SELECT col, datos FROM registros WHERE borrado=0');
  foreach (COLECCIONES as $c) $out[$c] = [];
  $hay = false;
  foreach ($q->fetchAll() as $r) { $hay = true; if (!in_array($r['col'], COLECCIONES, true) || !puedeLeer($r['col'], $rol)) continue; $out[$r['col']][] = paraRol($r['col'], jdec($r['datos']), $rol); }
  $aj = [];
  foreach (db()->query('SELECT clave, valor FROM ajustes')->fetchAll() as $r) if (puedeLeerAj($r['clave'], $rol)) $aj[$r['clave']] = jdec($r['valor']);
  responder(['usuario' => $u, 'datos' => $out, 'ajustes' => (object)$aj, 'ts' => ahora(), 'vacio' => !$hay]);
}
case 'corregir_tel': {                                                // el equipo corrige el WhatsApp de una clienta desde el turno
  $u = exigir(); if (!in_array($u['rol'], ['admin', 'recepcion'], true)) fallar(403, 'Solo recepción o administración pueden corregirlo.');
  $in = entrada(); $t = registro('turnos', substr((string)($in->turno ?? ''), 0, 80)); if (!$t) fallar(404, 'Turno no encontrado');
  $nv = telNorm((string)($in->tel ?? '')); if (!preg_match(TEL_OK, $nv)) fallar(400, 'Ese WhatsApp no parece válido. Lada + número (ej: 55 1234 5678).');
  $ts = ahora(); actualizarTel(telNorm($t->tel ?? ''), $nv, (string)($t->cliente ?? ''), $ts);
  $lid = 'l' . bin2hex(random_bytes(6)); grabar('log', $lid, (object)['id' => $lid, 'fecha' => date('Y-m-d'), 'hora' => date('H:i'), 'ts' => $ts, 'quien' => $u['nombre'], 'accion' => 'Corrigió el WhatsApp', 'detalle' => ($t->cliente ?? '') . ' · termina en ' . substr($nv, -4), 'ref' => $t->id], $ts);
  responder(['ok' => true]);
}
case 'mi_cuenta': {                                                   // resumen de cuenta de cada profesional: solo sus propios datos
  $u = exigir(); if ($u['id'] === 'admin') fallar(400, 'La administración ve las cuentas desde Personal.');
  $yo = registro('personal', $u['id']); if (!$yo) fallar(404, 'No encontramos tu ficha.');
  $yo = clone $yo; unset($yo->pin);
  $mios = fn($col, $campo) => array_values(array_filter(todos($col), fn($x) => ($x->$campo ?? '') === $u['id']));
  $pagos = array_values(array_map(fn($g) => (object)['id' => $g->id, 'fecha' => $g->fecha ?? '', 'monto' => $g->monto ?? 0, 'pago' => $g->pago ?? '', 'cat' => 'Sueldos', 'proId' => $u['id'], 'sueldoMes' => $g->sueldoMes ?? null, 'desc' => $g->desc ?? ''],
    array_filter(todos('gastos'), fn($g) => ($g->proId ?? '') === $u['id'] && ($g->cat ?? '') === 'Sueldos')));
  $sp = []; $aj = jdec(db()->query("SELECT valor FROM ajustes WHERE clave='sueldosPagados'")->fetchColumn() ?: '{}');
  if (is_object($aj)) foreach ($aj as $mes => $m) { if (is_object($m) && isset($m->{$u['id']})) $sp[$mes] = (object)[$u['id'] => $m->{$u['id']}]; elseif (is_object($m) && isset($m->_todo)) $sp[$mes] = (object)['_todo' => $m->_todo]; }
  $cp = jdec(db()->query("SELECT valor FROM ajustes WHERE clave='comProd'")->fetchColumn() ?: '15');
  responder(['yo' => $yo, 'retiros' => $mios('retiros', 'proId'), 'ventas' => $mios('ventas', 'vendidoPor'), 'gastos' => $pagos, 'sp' => (object)$sp, 'comProd' => $cp]);
}
case 'wa': {                                                          // abrir WhatsApp con la clienta sin mostrarle el número al equipo
  exigir(); $r = explode(':', (string)($_GET['r'] ?? ''), 2);
  if (count($r) !== 2 || !in_array($r[0], ['clientes', 'turnos'], true)) fallar(400, 'Datos inválidos');
  $x = registro($r[0], substr($r[1], 0, 80)); $tel = $x ? telNorm($x->tel ?? '') : '';
  if (!$tel) fallar(404, 'Esa clienta no tiene WhatsApp cargado.');
  responder(['url' => 'https://wa.me/' . $tel . '?text=' . rawurlencode((string)($_GET['t'] ?? ''))]);
}
case 'tarea': { if (PHP_SAPI !== 'cli') fallar(404, 'Acción desconocida'); privadoSet('tarea_ts', '0'); enviarAvisos(tareaPendiente()); niftyEnviar(true); echo "ok\n"; exit; }
case 'nifty_estado': {                                                // embudo de Nifty: cómo está la conexión (solo administración)
  $u = exigir(); if ($u['rol'] !== 'admin') fallar(403, 'Solo administración.'); responder(niftyEstadoConexion());
}
case 'nifty_config': {                                                // embudo de Nifty: cargar o quitar la clave (solo administración)
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') fallar(405, 'Método no permitido');
  $u = exigir(); if ($u['rol'] !== 'admin') fallar(403, 'Solo administración.'); $in = entrada();
  if (!empty($in->quitar)) { privadoSet('nifty_clave', ''); privadoSet('nifty_error', ''); responder(niftyEstadoConexion()); }
  $clave = trim((string)($in->clave ?? '')); $url = trim((string)($in->url ?? ''));
  if (!preg_match('/^nft_[a-f0-9]{48}$/', $clave)) fallar(422, 'La clave de Nifty empieza con nft_ y tiene 52 caracteres. Copiala de nuevo desde Nifty.');
  if ($url !== '' && !preg_match('#^https://[a-z0-9.\-]+/webhooks/turnos/\d+$#i', $url)) fallar(422, 'La dirección no parece la de Nifty (https://…/webhooks/turnos/número).');
  $r = niftyPost($url ?: niftyCfg()['url'], $clave, ['turnos' => [], 'prueba' => true]);   // se prueba antes de guardar
  if (!$r['ok']) fallar(422, 'Nifty no aceptó la clave: ' . $r['error']);
  privadoSet('nifty_clave', $clave); if ($url !== '') privadoSet('nifty_url', $url);
  privadoSet('nifty_error', ''); privadoSet('nifty_ts', '0'); privadoSet('nifty_intento', '0');   // la primera vez se mandan todos los turnos
  responder(niftyEstadoConexion());
}
case 'nifty_enviar': {                                                // embudo de Nifty: mandar ahora lo pendiente (solo administración)
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') fallar(405, 'Método no permitido');
  $u = exigir(); if ($u['rol'] !== 'admin') fallar(403, 'Solo administración.');
  $r = niftyEnviar(true); responder($r + niftyEstadoConexion());
}
case 'auditoria': {                                                 // quién guardó qué y desde qué versión de la app (solo administración)
  $u = exigir(); if ($u['rol'] !== 'admin') fallar(403, 'Solo administración.');
  responder(['filas' => db()->query('SELECT ts, usuario, appv, ua, ip, resumen FROM auditoria ORDER BY id DESC LIMIT 120')->fetchAll()]);
}
case 'respaldos': {                                                  // copias diarias de todos los datos (solo administración): sirven para recuperar algo que se pisó
  $u = exigir(); if ($u['rol'] !== 'admin') fallar(403, 'Solo administración.'); $dia = (string)($_GET['dia'] ?? '');
  if ($dia === '') { responder(['dias' => array_map(fn($r) => ['dia' => $r['dia'], 'kb' => (int)round($r['n'] / 1024)], db()->query('SELECT dia, LENGTH(datos) AS n FROM respaldos ORDER BY dia DESC')->fetchAll())]); }
  $q = db()->prepare('SELECT datos FROM respaldos WHERE dia=?'); $q->execute([$dia]); $r = $q->fetch(); if (!$r) fallar(404, 'No hay copia de ese día.');
  header('Content-Type: application/json; charset=utf-8'); header('Content-Disposition: attachment; filename="cmg-respaldo-' . preg_replace('/[^0-9-]/', '', $dia) . '.json"'); echo gzdecode($r['datos']); exit;
}
case 'cambios': {
  respaldoDiario();
  $u = exigir(); $rol = $u['rol']; $desde = (int)($_GET['desde'] ?? 0); $now = ahora();
  $q = db()->prepare('SELECT col, id, datos, borrado FROM registros WHERE ts>?'); $q->execute([$desde]);
  $cambios = [];
  foreach ($q->fetchAll() as $r) { if (!in_array($r['col'], COLECCIONES, true) || !puedeLeer($r['col'], $rol)) continue;
    $cambios[] = $r['borrado'] ? ['c' => $r['col'], 'id' => $r['id'], 'borrado' => 1] : ['c' => $r['col'], 'id' => $r['id'], 'datos' => paraRol($r['col'], jdec($r['datos']), $rol)]; }
  $q = db()->prepare('SELECT clave, valor FROM ajustes WHERE ts>?'); $q->execute([$desde]); $aj = [];
  foreach ($q->fetchAll() as $r) if (puedeLeerAj($r['clave'], $rol)) $aj[$r['clave']] = jdec($r['valor']);
  responderYAvisar(['cambios' => $cambios, 'ajustes' => (object)$aj, 'ts' => $now, 'usuario' => $u], tareaPendiente());
}
case 'auto_bloq': {                                                   // el celu avisa que detectó y deshizo un cambio automático
  $u = exigir(); $in = entrada(); $ts = ahora();
  try { db()->prepare('INSERT INTO auditoria (ts,usuario,appv,ua,ip,resumen) VALUES (?,?,?,?,?,?)')->execute([$ts, substr((string)$u['nombre'], 0, 80), substr((string)($_SERVER['HTTP_X_APP_V'] ?? ''), 0, 12), substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 160), substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 64), jenc(['auto' => (object)(array)($in->cols ?? new stdClass)])]); } catch (Throwable $e) {}
  responder(['ok' => true]); }
case 'guardar': {
  if ((int)($_SERVER['HTTP_X_APP_V'] ?? 0) < MIN_APP_V) fallar(409, 'Hay una versión nueva del sistema. Cerrá la app y volvela a abrir para seguir guardando.');   // una app vieja guardaría fichas enteras y pisaría cambios de otras personas
  $u = exigir(); $rol = $u['rol']; $in = entrada(); $ts = ahora(); $rech = []; $avisos = []; $desc = [];
  $cur = (int)($_SERVER['HTTP_X_CURSOR'] ?? 0); if ($cur > 0 && $ts - $cur > 20 * 60 * 1000) fallar(409, 'Esta pantalla quedó con datos viejos. Se va a recargar para traer lo último.');   // una pestaña olvidada no puede guardar encima de lo nuevo
  $vista = (string)($_SERVER['HTTP_X_VISTA'] ?? '');
  $acc = (int)($_SERVER['HTTP_X_ACCION'] ?? -1); $rein = !empty($_SERVER['HTTP_X_REINTENTO']);
  if (!$rein && ($acc < 0 || $acc > 60000)) {                                          // nadie tocó el celu: lo que manda es automático y no se guarda
    $n = []; foreach (($in->cambios ?? []) as $c0) { $k0 = (string)($c0->c ?? '?'); $n[$k0] = ($n[$k0] ?? 0) + 1; }
    try { db()->prepare('INSERT INTO auditoria (ts,usuario,appv,ua,ip,resumen) VALUES (?,?,?,?,?,?)')->execute([$ts, substr((string)$u['nombre'], 0, 80), substr((string)($_SERVER['HTTP_X_APP_V'] ?? ''), 0, 12), substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 160), substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 64), jenc(['auto' => $n ?: new stdClass])]); } catch (Throwable $e) {}
    responder(['ok' => true, 'ts' => $ts, 'rechazados' => [], 'descartados' => [], 'auto' => 1]); }
  $pdo = db(); $pdo->beginTransaction(); $aud = [];
  $nuevosServ = 0; foreach (($in->cambios ?? []) as $c0) { if (($c0->c ?? '') === 'servicios' && empty($c0->borrar) && !registro('servicios', substr((string)($c0->id ?? ''), 0, 80))) $nuevosServ++; }
  foreach (($in->cambios ?? []) as $ch) {
    $col = (string)($ch->c ?? ''); $id = substr((string)($ch->id ?? ''), 0, 80);
    if (!in_array($col, COLECCIONES, true) || $id === '') continue;
    if (in_array($col, ['servicios', 'serviciosBaja', 'personal', 'personalBaja'], true) && !in_array($vista, ['servicios', 'personal', 'porpagar', 'gastos', 'rentabilidad', 'micuenta', 'inicio'], true)) { $aud['catalogo_bloq'][$col] = ($aud['catalogo_bloq'][$col] ?? 0) + 1; continue; }   // servicios y equipo solo se tocan desde sus pantallas
    $puede = $rol === 'admin' || in_array($col, ESCRIBE[$rol] ?? [], true);
    // recepción edita servicios: puede cambiar quién hace cada servicio (solo eso de la ficha del personal)
    if (!$puede && $col === 'personal' && $rol === 'recepcion' && empty($ch->borrar) && ($prevP = registro('personal', $id)) && is_object($ch->datos ?? null) && isset($ch->datos->servs) && is_array($ch->datos->servs)) {
      $ant0 = (isset($ch->antes) && is_object($ch->antes) && isset($ch->antes->servs) && is_array($ch->antes->servs)) ? $ch->antes->servs : null;
      $nv0 = mergeServs((array)($prevP->servs ?? []), $ch->datos->servs, $ant0);
      if (jenc($nv0) !== jenc($prevP->servs ?? [])) { $aud['cam'][] = "personal/$id: servicios " . count((array)($prevP->servs ?? [])) . ' → ' . count($nv0); }
      $prevP->servs = $nv0; grabar('personal', $id, $prevP, $ts); continue; }
    if (!$puede) { $rech[] = "$col/$id"; continue; }
    $prev = registro($col, $id);
    if (empty($ch->borrar) && !$prev && in_array($col, ['servicios', 'serviciosBaja'], true)) {      // un servicio eliminado no vuelve a crearse nunca, venga de donde venga
      $q0 = db()->prepare('SELECT borrado FROM registros WHERE col=? AND id=?'); $q0->execute([$col, $id]); $f0 = $q0->fetch();
      if ($f0 && (int)$f0['borrado'] === 1) { $desc[] = ['c' => $col, 'id' => $id]; $aud['bloq'][$col] = ($aud['bloq'][$col] ?? 0) + 1; continue; }
      if ($col === 'servicios' && ($nuevosServ ?? 0) >= 6) { $desc[] = ['c' => $col, 'id' => $id]; $aud['bloq'][$col] = ($aud['bloq'][$col] ?? 0) + 1; continue; }   // 6 o más servicios nuevos de golpe: es un celular con datos viejos, no una persona
    }
    if (empty($ch->borrar) && $col === 'cuentas' && is_object($ch->datos ?? null) && str_ends_with((string)($ch->datos->desc ?? ''), '(gasto fijo mensual)')) { $desc[] = ['c' => $col, 'id' => $id]; $aud['bloq'][$col] = ($aud['bloq'][$col] ?? 0) + 1; continue; }   // cuentas de ejemplo del programa viejo
    $aud[empty($ch->borrar) ? ($prev ? 'edit' : 'nuevo') : 'borra'][$col] = ($aud[empty($ch->borrar) ? ($prev ? 'edit' : 'nuevo') : 'borra'][$col] ?? 0) + 1;
    $antes = (isset($ch->antes) && is_object($ch->antes)) ? $ch->antes : null;       // cómo veía el registro quien lo edita: sirve para no pisar lo que cambió otra persona
    if (empty($ch->borrar) && $prev && !$antes && $col !== 'log') { $aud['sinref'][$col] = ($aud['sinref'][$col] ?? 0) + 1; continue; }   // pisar un registro existente sin saber cómo lo veía quien lo manda = copia sin cargar: se ignora
    if (empty($ch->borrar) && $antes && !$prev && $col !== 'log') { $q0 = db()->prepare('SELECT borrado FROM registros WHERE col=? AND id=?'); $q0->execute([$col, $id]); $f0 = $q0->fetch();
      if ($f0 && (int)$f0['borrado'] === 1) { $desc[] = ['c' => $col, 'id' => $id]; continue; } }   // alguien lo borró y este celu tenía una copia vieja: no se vuelve a crear
    if (!empty($ch->borrar)) {
      if ($rol !== 'admin' && !in_array($col, BORRA, true) && !in_array($col, BORRA_ROL[$rol] ?? [], true)) { $rech[] = "$col/$id"; continue; }
      if ($prev) { borrar($col, $id, $ts); if ($col === 'turnos' && ($a = avisoBorrado($prev, $u))) $avisos[] = $a; } continue;
    }
    $d = $ch->datos ?? null; if (!is_object($d)) continue; $d->id = $id; unset($d->telMal);
    if ($col === 'log' && $rol !== 'admin' && $prev) continue;                      // el historial no se edita
    if ($col === 'turnos' && $rol === 'profesional' && $prev && in_array($d->estado ?? '', ['cancelado', 'ausente'], true) && ($prev->estado ?? '') !== ($d->estado ?? '')) { $rech[] = "$col/$id"; continue; }   // solo recepción cancela
    if ($col === 'log' && !$prev && ($d->quien ?? '') !== 'Clienta (turnero online)') $d->quien = $u['nombre'];
    if ($col === 'personal') {                                                         // PIN: se guarda cifrado
      if (!empty($d->pinNuevo) && $rol === 'admin') { $p = soloDigitos($d->pinNuevo); if (strlen($p) >= 4) $d->pin = password_hash($p, PASSWORD_DEFAULT); }
      elseif ($prev && !empty($prev->pin) && empty($d->quitarPin)) $d->pin = $prev->pin; else unset($d->pin);
      unset($d->pinNuevo, $d->quitarPin, $d->tienePin);
    }
    if (str_starts_with((string)($d->tel ?? ''), 'ref:')) $d->tel = '';                 // referencia del equipo: el teléfono real sale de la ficha
    if ($col === 'turnos' && !$prev && empty($d->tel) && !empty($d->cliente)) {        // turno dado por el equipo: completa el teléfono de la ficha
      $q2 = db()->prepare("SELECT datos FROM registros WHERE col='clientes' AND borrado=0 AND datos LIKE ?"); $q2->execute(['%' . substr(jenc((string)$d->cliente), 1, -1) . '%']);
      foreach ($q2->fetchAll() as $r2) { $c2 = jdec($r2['datos']); if ($c2 && ($c2->nombre ?? '') === $d->cliente) { $d->tel = $c2->tel ?? ''; break; } }
    }
    if ($rol !== 'admin' && $prev && isset(OCULTOS[$col])) foreach (OCULTOS[$col] as $k => $v) { if (property_exists($prev, $k)) $d->$k = $prev->$k; else unset($d->$k); }
    if ($prev && $antes && $col !== 'log') {                                           // solo se aplican los campos que esta persona realmente cambió
      $m = clone $prev; $ks = array_unique(array_merge(array_keys((array)$d), array_keys((array)$antes)));
      foreach ($ks as $k) { $hn = property_exists($d, $k); $ha = property_exists($antes, $k);
        if ($hn !== $ha || ($hn && jenc($d->$k) !== jenc($antes->$k))) {
          if ($col === 'personal' && $k === 'servs' && $hn && is_array($d->servs) && is_array($m->servs ?? null)) { $nv0 = mergeServs($m->servs, $d->servs, ($ha && is_array($antes->servs)) ? $antes->servs : null); if (jenc($nv0) !== jenc($m->servs)) $aud['cam'][] = "personal/$id: servicios " . count($m->servs) . ' → ' . count($nv0); $m->servs = $nv0; }
          elseif ($hn) $m->$k = $d->$k; else unset($m->$k);
          if (in_array($col, ['servicios', 'personal'], true) && $k !== 'servs' && $k !== 'tienePin' && count($aud['cam'] ?? []) < 25) $aud['cam'][] = "$col/$id: $k"; } }
      $m->id = $id; $d = $m; }
    grabar($col, $id, $d, $ts);
    if ($col === 'turnos' && ($a = avisoCobro($prev, $d, $u))) $avisos[] = $a;
    if ($col === 'turnos' && ($a = avisoLlegada($prev, $d, $u))) $avisos[] = $a;
  }
  $cierresNuevos = [];
  foreach ((array)($in->ajustes ?? new stdClass) as $k => $v) {
    if (!in_array($k, AJUSTES, true)) continue;
    if ($rol !== 'admin' && !in_array($k, AJ_ESCRIBE[$rol] ?? [], true)) { $rech[] = "ajuste/$k"; continue; }
    if ($k === 'cierres' && is_object($v)) { $antes = ajuste('cierres') ?? new stdClass; foreach ((array)$v as $f => $c) if (!isset($antes->$f) && preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$f)) $cierresNuevos[] = (string)$f; }
    $aa = $in->ajustesAntes ?? null; $pa = ajuste($k);
    if ($pa !== null && is_object($aa) && isset($aa->$k)) $v = merge3($pa, $v, $aa->$k);            // solo se aplican las partes que esta persona cambió
    grabarAjuste($k, $v, $ts);
  }
  if ($aud) { try { $pdo->prepare('INSERT INTO auditoria (ts,usuario,appv,ua,ip,resumen) VALUES (?,?,?,?,?,?)')->execute([$ts, substr((string)$u['nombre'], 0, 80), substr((string)($_SERVER['HTTP_X_APP_V'] ?? ''), 0, 12), substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 160), substr((string)($_SERVER['REMOTE_ADDR'] ?? ''), 0, 64), jenc($aud)]); $pdo->exec('DELETE FROM auditoria WHERE ts < ' . (($ts) - 30 * 86400000)); } catch (Throwable $e) {} }
  $pdo->commit();
  foreach ($cierresNuevos as $f) $avisos = array_merge($avisos, resumenPara($f, true));
  responderYAvisar(['ok' => true, 'ts' => $ts, 'rechazados' => $rech, 'descartados' => $desc], $avisos);
}

/* ----- turnero público ----- */
case 'publico': {
  $hoy = date('Y-m-d'); $hasta = date('Y-m-d', strtotime('+75 days')); $desde = date('Y-m-d', strtotime('-1 day'));
  $pers = [];
  $plist = todos('personal'); usort($plist, fn($a, $b) => ($a->orden ?? 999) <=> ($b->orden ?? 999));
  foreach ($plist as $p) if (empty($p->baja)) $pers[] = ['id' => $p->id, 'nombre' => $p->nombre, 'rol' => rolPublico($p), 'especialidad' => rolPublico($p), 'color' => $p->color ?? '', 'horario' => $p->horario ?? new stdClass, 'servs' => $p->servs ?? [], 'roles' => array_values(array_map(fn($r) => ['area' => $r->area ?? ''], array_filter((array)($p->roles ?? []), fn($r) => is_object($r) && !empty($r->area)))), 'foto' => $p->foto ?? null, 'base' => 0, 'com' => 0];
  $turnos = [];
  foreach (todos('turnos') as $t) {
    if (($t->fecha ?? '') < $desde || ($t->fecha ?? '') > $hasta || in_array($t->estado ?? '', ['cancelado', 'ausente'], true)) continue;
    $its = array_map(fn($i) => ['servId' => $i->servId ?? '', 'proId' => $i->proId ?? '', 'ini' => $i->ini ?? 0, 'dur' => $i->dur ?? 60, 'precio' => 0], itemsDe($t));
    $turnos[] = ['id' => $t->id, 'fecha' => $t->fecha, 'hora' => $t->hora, 'dur' => $t->dur ?? 60, 'items' => $its, 'servId' => $its[0]['servId'], 'proId' => $its[0]['proId'], 'estado' => 'confirmado', 'cliente' => '', 'tel' => '', 'precio' => 0];
  }
  $bloq = array_map(fn($b) => ['id' => $b->id, 'proId' => $b->proId ?? null, 'desde' => $b->desde, 'hasta' => $b->hasta, 'todoDia' => $b->todoDia ?? true, 'hIni' => $b->hIni ?? 0, 'hFin' => $b->hFin ?? 1440, 'motivo' => ''], todos('bloqueos'));
  $gal = [];
  foreach (todos('galeria') as $g) if (($g->visible ?? true) !== false) $gal[] = $g;
  foreach (todos('clientes') as $c) {                                   // antes y después publicados desde la ficha
    $porT = [];
    foreach (($c->fotos ?? []) as $f) { if (!isset($f->publicar) || !$f->publicar) continue;
      if (!empty($f->turnoId)) $porT[$f->turnoId][($f->tipo ?? '') === 'Después' ? 'd' : 'a'] = $f;
      elseif (!empty($f->servId) && !empty($f->proId)) $gal[] = ['id' => 'f' . $f->id, 'despues' => $f->src, 'antes' => null, 'servId' => $f->servId, 'proId' => $f->proId, 'fecha' => $f->fecha ?? $hoy, 'visible' => true, 'destacado' => !empty($f->destacado)]; }
    foreach ($porT as $tid => $x) { if (empty($x['d'])) continue; $t = registro('turnos', (string)$tid); if (!$t) continue; $i0 = itemsDe($t)[0];
      $gal[] = ['id' => 't' . $tid, 'despues' => $x['d']->src, 'antes' => isset($x['a']) ? $x['a']->src : null, 'servId' => $i0->servId ?? '', 'proId' => $i0->proId ?? '', 'fecha' => $t->fecha, 'visible' => true, 'destacado' => !empty($x['d']->destacado)]; }
  }
  responderYAvisar(['datos' => ['servicios' => todos('servicios'), 'serviciosBaja' => todos('serviciosBaja'), 'personal' => $pers, 'turnos' => $turnos, 'bloqueos' => $bloq, 'galeria' => $gal, 'paquetes' => todos('paquetes')],
             'ajustes' => ['fotoEquipo' => ajuste('fotoEquipo'), 'categorias' => ajuste('categorias')], 'ts' => ahora()], tareaPendiente());
}
case 'pub_buscar': {
  if (bloqueado()) fallar(429, 'Demasiados intentos. Prueba más tarde.');
  $in = entrada(); $c = clientePorTel((string)($in->tel ?? ''));
  // cualquier clienta cargada en el sistema (la hayan agendado por el turnero o a mano) ve su historial al poner su número
  if (!$c) { db()->prepare('INSERT INTO intentos (ip,ts) VALUES (?,?)')->execute([ip(), ahora() - 13 * 60000]); responder(['cliente' => null]); }
  $vis = [];
  foreach (todos('turnos') as $t) if ((($t->cliente ?? '') === $c->nombre || telNorm($t->tel ?? '') === telNorm($c->tel ?? '')) && ($t->estado ?? '') === 'realizado')
    $vis[] = ['id' => $t->id, 'fecha' => $t->fecha, 'hora' => $t->hora, 'dur' => $t->dur ?? 60, 'items' => array_map(fn($i) => ['servId' => $i->servId ?? '', 'proId' => $i->proId ?? '', 'ini' => $i->ini ?? 0, 'dur' => $i->dur ?? 60, 'precio' => 0], itemsDe($t)), 'servId' => itemsDe($t)[0]->servId ?? '', 'proId' => itemsDe($t)[0]->proId ?? '', 'largo' => $t->largo ?? null, 'estado' => 'realizado', 'cliente' => $c->nombre, 'tel' => '', 'precio' => 0];
  usort($vis, fn($x, $y) => strcmp($y['fecha'], $x['fecha'])); $vis = array_slice($vis, 0, 6);
  $prox = []; $tn = telNorm($c->tel ?? '');                                  // turnos que tiene por delante (sin token: solo lectura)
  foreach (todos('turnos') as $t) if (telNorm($t->tel ?? '') === $tn && in_array($t->estado ?? '', ['pendiente', 'confirmado'], true) && ($t->fecha ?? '') >= date('Y-m-d')) {
    $sn = $t->sena ?? null;
    $prox[] = ['id' => $t->id, 'fecha' => $t->fecha, 'hora' => $t->hora, 'dur' => $t->dur ?? 60, 'estado' => $t->estado, 'canje' => !empty($t->canje), 'codigo' => !empty($t->token) ? PREF . '-' . strtoupper(substr($t->token, 0, 4)) : '',
      'items' => array_map(fn($i) => ['servId' => $i->servId ?? '', 'proId' => $i->proId ?? '', 'ini' => $i->ini ?? 0, 'dur' => $i->dur ?? 60, 'precio' => $i->precio ?? 0], itemsDe($t)), 'largo' => $t->largo ?? null,
      'sena' => $sn ? ['monto' => (int)($sn->monto ?? 0), 'pagada' => !empty($sn->pagada), 'estado' => $sn->estado ?? '', 'medio' => $sn->medio ?? '', 'fecha' => $sn->fecha ?? ''] : null];
  }
  usort($prox, fn($x, $y) => strcmp($x['fecha'] . $x['hora'], $y['fecha'] . $y['hora'])); $prox = array_slice($prox, 0, 6);
  responder(['cliente' => ['id' => $c->id, 'nombre' => $c->nombre, 'tel' => $c->tel ?? '', 'email' => enmascarar($c->email ?? ''), 'bonos' => $c->bonos ?? [], 'credito' => $c->credito ?? 0, 'nifty' => !empty($c->nifty), 'alta' => $c->alta ?? '', 'fotos' => fotosResultado($c)], 'turnos' => $vis, 'proximos' => $prox]);
}
case 'pub_turno': {
  $tok = (string)($_GET['token'] ?? ''); if (!preg_match('/^[a-f0-9]{32}$/', $tok)) fallar(404, 'Turno no encontrado');
  $q = db()->prepare("SELECT datos FROM registros WHERE col='turnos' AND borrado=0 AND datos LIKE ?"); $q->execute(['%"token":"' . $tok . '"%']);
  $r = $q->fetch(); if (!$r) fallar(404, 'Turno no encontrado');
  $t = jdec($r['datos']); $tn = telNorm($t->tel ?? ''); $t->telFin = substr($tn, -4); $t->telOk = (bool) preg_match(TEL_OK, $tn);
  unset($t->tel); if (isset($t->sena)) unset($t->sena->comprobante);
  responder(['turno' => $t]);
}
case 'pub_guardar': {
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') fallar(405, 'Método no permitido');
  $in = entrada(); $ts = ahora(); $res = ['ok' => true, 'tokens' => [], 'errores' => []]; $avisos = [];
  $pdo = db(); $pdo->beginTransaction();
  foreach (($in->cambios ?? []) as $ch) {
    $col = (string)($ch->c ?? ''); $id = substr(preg_replace('/[^a-zA-Z0-9_\-]/', '', (string)($ch->id ?? '')), 0, 80); $d = $ch->datos ?? null;
    if ($id === '' || !is_object($d) || !empty($ch->borrar)) continue;
    $prev = registro($col, $id);
    if ($col === 'clientes') {
      if ($prev) { if (empty($prev->email) && !empty($d->email) && filter_var($d->email, FILTER_VALIDATE_EMAIL)) { $prev->email = $d->email; grabar('clientes', $id, $prev, $ts); } continue; }
      $tel = telNorm($d->tel ?? ''); if (strlen($tel) < 10 || mb_strlen(trim((string)($d->nombre ?? ''))) < 3) continue;
      $ex = clientePorTel($tel);
      if ($ex) { $cam = false; if (empty($ex->email) && !empty($d->email) && filter_var($d->email, FILTER_VALIDATE_EMAIL)) { $ex->email = $d->email; $cam = true; }
        if (empty($ex->cumple) && preg_match('/^(0[1-9]|1[0-2])-00$/', (string)($d->cumple ?? ''))) { $ex->cumple = $d->cumple; $cam = true; }
        if ($cam) grabar('clientes', $ex->id, $ex, $ts); continue; }
      $nuevo = (object)['id' => $id, 'nombre' => mb_substr(trim((string)$d->nombre), 0, 80), 'tel' => $tel, 'email' => filter_var($d->email ?? '', FILTER_VALIDATE_EMAIL) ? $d->email : '', 'cumple' => preg_match('/^(0[1-9]|1[0-2])-(0\d|[12]\d|3[01])$/', (string)($d->cumple ?? '')) ? $d->cumple : '', 'alta' => date('Y-m-d'), 'notas' => '', 'origen' => mb_substr((string)($d->origen ?? ''), 0, 40), 'acepta' => ($d->acepta ?? true) !== false, 'fotos' => []];
      grabar('clientes', $id, $nuevo, $ts); continue;
    }
    if ($col === 'turnos') {
      if ($prev) {                                                     // la clienta cambia o cancela su turno con el link del mail
        if (empty($prev->token) || ($d->token ?? '') !== $prev->token) continue;
        if (!empty($d->telNuevo)) {                                      // la clienta corrige su WhatsApp desde el link del mail
          $nv = telNorm((string)$d->telNuevo);
          if (!preg_match(TEL_OK, $nv)) { $res['errores'][] = 'Ese WhatsApp no parece válido. Escríbelo con lada.'; continue; }
          actualizarTel(telNorm($prev->tel ?? ''), $nv, (string)($prev->cliente ?? ''), $ts);
          logPub('Corrigió su WhatsApp', ($prev->cliente ?? '') . ' · ' . substr($nv, -4), $id, $ts); continue;
        }
        if (horasHasta($prev) < 24) { $res['errores'][] = 'Faltan menos de 24 horas para tu cita. Escríbenos por WhatsApp.'; continue; }
        if (($d->estado ?? '') === 'cancelado' && $prev->estado !== 'cancelado') {
          $prev->estado = 'cancelado';
          if (!empty($prev->sena) && !empty($prev->sena->pagada)) { $c = clientePorTel((string)$prev->tel); if ($c) { $c->credito = ($c->credito ?? 0) + (int)$prev->sena->monto; grabar('clientes', $c->id, $c, $ts); } }
          grabar('turnos', $id, $prev, $ts);
          logPub('Canceló su turno', $prev->cliente . ' · ' . $prev->fecha . ' ' . $prev->hora, $id, $ts);
          $avisos[] = ['titulo' => 'Turno cancelado', 'cuerpo' => $prev->cliente . ' canceló ' . servNombres($prev) . ' del ' . fechaCorta($prev->fecha) . ' ' . $prev->hora, 'url' => '/sistema/?turno=' . $id, 'tag' => 't' . $id, 'para' => destinatariosTurno($prev)];
        } elseif (preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($d->fecha ?? '')) && preg_match('/^\d{2}:\d{2}$/', (string)($d->hora ?? '')) && ($d->fecha !== $prev->fecha || $d->hora !== $prev->hora)) {
          $antes = $prev->fecha . ' ' . $prev->hora; $prev->fecha = $d->fecha; $prev->hora = $d->hora;
          if ($d->fecha < date('Y-m-d') || chocaTurno($prev)) { $res['errores'][] = 'Ese horario ya no está libre.'; continue; }
          grabar('turnos', $id, $prev, $ts);
          logPub('Reprogramó su turno', $prev->cliente . ' · de ' . $antes . ' a ' . $prev->fecha . ' ' . $prev->hora, $id, $ts);
          $avisos[] = ['titulo' => 'Turno reprogramado', 'cuerpo' => $prev->cliente . ' pasó ' . servNombres($prev) . ' al ' . fechaCorta($prev->fecha) . ' ' . $prev->hora, 'url' => '/sistema/?turno=' . $id, 'tag' => 't' . $id, 'para' => destinatariosTurno($prev)];
        }
        continue;
      }
      // turno nuevo desde el turnero
      if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)($d->fecha ?? '')) || !preg_match('/^\d{2}:\d{2}$/', (string)($d->hora ?? ''))) { rechazarReserva($res, 'No pudimos leer la fecha y la hora de la cita. Elige el horario de nuevo.', $d, 'fecha u hora inválida', $id, $ts); continue; }
      if ($d->fecha < date('Y-m-d')) { rechazarReserva($res, 'Esa fecha ya pasó. Elige otra.', $d, 'fecha pasada', $id, $ts); continue; }
      global $CFG; $sv = servicios(); $items = []; $off = 0; $precio = 0; $precioEf = 0; $largo = in_array($d->largo ?? null, ['corto', 'medio', 'largo'], true) ? $d->largo : null;
      foreach (itemsDe($d) as $i) { $s = $sv[$i->servId ?? ''] ?? null; if (!$s) { rechazarReserva($res, 'Uno de los servicios ya no está disponible para reservar en línea. Escríbenos por WhatsApp y lo resolvemos.', $d, 'servicio inexistente ' . (string)($i->servId ?? ''), $id, $ts); continue 2; }
        if (!empty($s->soloDia) && !empty($s->soloDia->n) && !diaDelMes($d->fecha, (int)$s->soloDia->n, (int)$s->soloDia->dow)) { $res['errores'][] = 'Esa fecha no está disponible para ese servicio. Elige otra.'; continue 2; }
        $p = (!empty($s->escala) && $largo) ? (int)$s->escala->$largo : (int)($s->precio ?? 0);
        $sinDesc = isset($s->sinDescEf) ? !empty($s->sinDescEf) : (bool)preg_match('/manos?\b|manicu|pies?\b|pedicu|uñas?|esmalt|semiperm|kapping|soft ?gel|acr[ií]lic|ceja|pestañ|lifting|perfilad|laminad/iu', ($s->nombre ?? '') . ' ' . ($s->cat ?? '') . ' ' . ($s->zona ?? ''));
        $dEf = (int)($CFG['desc_efectivo'] ?? 0); $pe = ($sinDesc || !$dEf) ? $p : (int)(round($p * (100 - $dEf) / 100 / 10) * 10);   // precio en efectivo (Rock Your Hair: un solo precio)
        // cada servicio puede tener su propio horario (ini = minutos desde el inicio del turno); si no viene, van uno detrás del otro
        $ini = (isset($i->ini) && is_numeric($i->ini)) ? max(0, min(720, (int)$i->ini)) : $off;
        $items[] = (object)['servId' => $s->id, 'proId' => (string)($i->proId ?? ''), 'ini' => $ini, 'dur' => (int)$s->dur, 'precio' => $p, 'precioEf' => $pe];
        $off = max($off, $ini + (int)$s->dur); $precio += $p; $precioEf += $pe; }
      if (!$items) { rechazarReserva($res, 'No pudimos armar la cita con esos servicios. Escríbenos por WhatsApp y lo resolvemos.', $d, 'sin servicios', $id, $ts); continue; }
      usort($items, fn($x, $y) => $x->ini <=> $y->ini);   // pueden ir en simultáneo (ej. peluquería y uñas a la vez) si son profesionales distintas
      $fin = []; foreach ($items as $it) { $p = $it->proId; if ($p !== '' && $p !== '*' && $it->ini < ($fin[$p] ?? 0)) { $o2 = 0; foreach ($items as $j) { $j->ini = $o2; $o2 += $j->dur; } $off = $o2; break; } $fin[$p] = $it->ini + $it->dur; }
      $tel = telNorm($d->tel ?? ''); $cli = clientePorTel($tel);
      $email = (string)($d->email ?? ''); if (str_contains($email, '•') && $cli) $email = $cli->email ?? '';
      $t = (object)['id' => $id, 'fecha' => $d->fecha, 'hora' => $d->hora, 'dur' => $off, 'items' => $items, 'servId' => $items[0]->servId, 'proId' => $items[0]->proId,
        'precio' => $precio, 'precioEf' => $precioEf, 'largo' => $largo, 'email' => filter_var($email, FILTER_VALIDATE_EMAIL) ? $email : '',
        'viene' => mb_substr(trim((string)($d->viene ?? '')), 0, 60), 'tratPrev' => array_slice(array_map('strval', (array)($d->tratPrev ?? [])), 0, 8), 'tratNota' => mb_substr((string)($d->tratNota ?? ''), 0, 500), 'foto' => !empty($d->_fotos), 'consultaPrecio' => !empty($d->consultaPrecio),
        'cliente' => $cli ? $cli->nombre : mb_substr(trim((string)($d->cliente ?? '')), 0, 80), 'tel' => $tel, 'estado' => 'pendiente', 'origen' => 'Online', 'canal' => mb_substr((string)($d->canal ?? ''), 0, 40), 'pago' => null, 'token' => bin2hex(random_bytes(16)), 'creado' => date('Y-m-d'), 'atrib' => atribucion($d->atrib ?? null)];
      if (strlen($tel) < 10 || mb_strlen($t->cliente) < 3) { rechazarReserva($res, 'Revisa tu nombre y tu WhatsApp (con lada).', $d, 'nombre o teléfono inválido', $id, $ts); continue; }
      if (chocaTurno($t)) { rechazarReserva($res, 'Ese horario se acaba de ocupar. Elige otro.', $d, 'horario ocupado para ' . implode('+', array_unique(array_map(fn($i) => (string)$i->proId, $items))) . ' (dur ' . $off . ')', $id, $ts); continue; }
      if ($cli && !empty($cli->nifty)) { $t->canje = true; $t->estado = 'confirmado'; }   // canje Nifty: sin seña, confirmado
      elseif (!empty($d->sena) && is_object($d->sena)) {
        $monto = (int)($d->sena->monto ?? 0);
        $pg = (($d->sena->medio ?? '') === ONLINE && !empty($d->sena->pago)) ? pagoUsar((string)$d->sena->pago, $monto, $id) : null;
        if ($pg) {
          $t->sena = (object)['monto' => $monto, 'pagada' => true, 'medio' => ONLINE, 'fecha' => date('Y-m-d'), 'estado' => 'ok', 'aut' => $pg['aut'], 'tarjeta' => $pg['tarjeta'], 'prueba' => !empty($pg['prueba'])]; $t->estado = 'confirmado';
        } elseif (($d->sena->medio ?? '') === ONLINE && empty($d->sena->pagada)) {
          $t->sena = (object)['monto' => $monto, 'pagada' => false, 'medio' => ONLINE, 'fecha' => date('Y-m-d'), 'aPagar' => (int)($d->sena->aPagar ?? $monto), 'estado' => 'pendiente'];   // reserva de Carolina: paga con el link
        } elseif (($d->sena->medio ?? '') === 'Crédito a favor' && $cli && ($cli->credito ?? 0) >= $monto) {
          $cli->credito -= $monto; grabar('clientes', $cli->id, $cli, $ts);
          $t->sena = (object)['monto' => $monto, 'pagada' => true, 'medio' => 'Crédito a favor', 'fecha' => date('Y-m-d')]; $t->estado = 'confirmado';
        } else {
          $t->sena = (object)['monto' => $monto, 'pagada' => false, 'medio' => 'Transferencia', 'fecha' => date('Y-m-d'), 'aPagar' => (int)($d->sena->aPagar ?? $monto), 'estado' => 'verificar', 'comprobante' => is_string($d->sena->comprobante ?? null) ? $d->sena->comprobante : null, 'enviado' => date('H:i')];
          if ($cli && !empty($d->sena->aPagar) && (int)$d->sena->aPagar < $monto) { $usa = min((int)($cli->credito ?? 0), $monto - (int)$d->sena->aPagar); if ($usa > 0) { $cli->credito -= $usa; grabar('clientes', $cli->id, $cli, $ts); } }
        }
      }
      grabar('turnos', $id, $t, $ts);
      if (!empty($d->_fotos) && is_array($d->_fotos)) {              // fotos del pelo: van a la ficha de la clienta
        $c = $cli ?: clientePorTel($tel);
        if ($c) { $c->fotos = $c->fotos ?? []; foreach (array_slice($d->_fotos, 0, 3) as $f) if (is_object($f) && is_string($f->src ?? null) && str_starts_with($f->src, 'data:image/'))
          array_unshift($c->fotos, (object)['id' => 'f' . bin2hex(random_bytes(6)), 'src' => $f->src, 'tipo' => in_array($f->tipo ?? '', ['Enviada por la clienta', 'Referencia'], true) ? $f->tipo : 'Enviada por la clienta', 'fecha' => date('Y-m-d'), 'turnoId' => $id]);
          grabar('clientes', $c->id, $c, $ts); }
      }
      logPub('Reservó online', $t->cliente . ' · ' . $t->fecha . ' ' . $t->hora, $id, $ts);
      $avisos[] = ['titulo' => 'Nueva reserva online', 'cuerpo' => $t->cliente . ' · ' . servNombres($t) . ' · ' . fechaCorta($t->fecha) . ' ' . $t->hora . (!empty($t->sena) && empty($t->sena->pagada) ? ' · seña para verificar' : '') . ' · ' . PREF . '-' . strtoupper(substr((string)$t->token, 0, 4)), 'url' => '/sistema/?turno=' . $id, 'tag' => 't' . $id, 'para' => destinatariosTurno($t)];
      $res['tokens'][$id] = $t->token; continue;
    }
    if ($col === 'espera' && !$prev) {
      $tel = telNorm($d->tel ?? ''); if (strlen($tel) < 10) continue;
      grabar('espera', $id, (object)['id' => $id, 'nombre' => mb_substr((string)($d->nombre ?? ''), 0, 80), 'tel' => $tel, 'servId' => (string)($d->servId ?? ''), 'proId' => $d->proId ?? null, 'desde' => (string)($d->desde ?? ''), 'hasta' => (string)($d->hasta ?? ''), 'franja' => 'cualquier horario', 'estado' => 'esperando', 'creado' => date('Y-m-d'), 'online' => true], $ts); continue;
    }
    if ($col === 'giftcards' && !$prev) {
      $m = (int)($d->monto ?? 0); if ($m <= 0) continue;
      grabar('giftcards', $id, (object)['id' => $id, 'codigo' => preg_match('/^' . PREF . '-[A-Z0-9]{5}$/', (string)($d->codigo ?? '')) ? $d->codigo : PREF . '-' . strtoupper(substr(bin2hex(random_bytes(4)), 0, 5)), 'monto' => $m, 'saldo' => $m, 'servId' => $d->servId ?? null, 'de' => mb_substr((string)($d->de ?? ''), 0, 60), 'para' => mb_substr((string)($d->para ?? ''), 0, 60), 'mensaje' => mb_substr((string)($d->mensaje ?? ''), 0, 300), 'tel' => soloDigitos($d->tel ?? ''), 'estado' => 'verificar', 'comprobante' => is_string($d->comprobante ?? null) ? $d->comprobante : null, 'fecha' => date('Y-m-d')], $ts);
      $avisos[] = ['titulo' => 'Gift card vendida online', 'cuerpo' => 'De ' . mb_substr((string)($d->de ?? ''), 0, 40) . ' para ' . mb_substr((string)($d->para ?? ''), 0, 40) . ' · $' . number_format($m, 0, ',', '.') . ' · verificar el pago', 'url' => '/sistema/', 'tag' => 'g' . $id, 'para' => destinatariosAdmin()]; continue;
    }
  }
  $pdo->commit();
  responderYAvisar($res, $avisos);
}

/* ----- seña con tarjeta (Banorte). Mientras no estén las credenciales, 'pagos_prueba' => true aprueba como prueba ----- */
case 'pago_anticipo': {
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') fallar(405, 'Método no permitido');
  if (bloqueado()) fallar(429, 'Demasiados intentos. Prueba más tarde.');
  $in = entrada(); $monto = (int)($in->monto ?? 0);
  if ($monto < 1 || $monto > 200000) fallar(400, 'El monto de la seña no es válido.');
  if (!pagosPrueba()) fallar(503, 'El pago con tarjeta todavía no está activo. Escríbenos por WhatsApp y te ayudamos a reservar.');
  $marca = mb_substr(preg_replace('/[^A-Za-z ]/', '', (string)($in->marca ?? 'Tarjeta')), 0, 20) ?: 'Tarjeta';
  $ult4 = substr(soloDigitos($in->ult4 ?? ''), -4);
  $pg = ['id' => 'pg' . bin2hex(random_bytes(8)), 'aut' => (string)random_int(100000, 999999), 'tarjeta' => trim($marca . ' •• ' . $ult4), 'prueba' => true];
  pagosTabla();
  db()->prepare('INSERT INTO pagos (id, monto, aut, tarjeta, prueba, turno, ts, usado) VALUES (?,?,?,?,?,?,?,0)')->execute([$pg['id'], $monto, $pg['aut'], $pg['tarjeta'], 1, null, ahora()]);
  $tok = (string)($in->turno->token ?? '');                                 // seña de una cita ya reservada (la agendó Carolina)
  if (preg_match('/^[a-f0-9]{32}$/', $tok)) {
    $q = db()->prepare("SELECT id, datos FROM registros WHERE col='turnos' AND borrado=0 AND datos LIKE ?"); $q->execute(['%"token":"' . $tok . '"%']);
    $r = $q->fetch(); if (!$r) fallar(404, 'No encontramos esa cita.');
    $t = jdec($r['datos']); $ts = ahora();
    $t->sena = (object)['monto' => $monto, 'pagada' => true, 'medio' => ONLINE, 'fecha' => date('Y-m-d'), 'estado' => 'ok', 'aut' => $pg['aut'], 'tarjeta' => $pg['tarjeta'], 'prueba' => true];
    if (($t->estado ?? '') === 'pendiente') $t->estado = 'confirmado';
    grabar('turnos', $t->id, $t, $ts); pagoUsar($pg['id'], $monto, $t->id);
    logPub('Pagó la seña con tarjeta', ($t->cliente ?? '') . ' · ' . $t->fecha . ' ' . $t->hora . ' · prueba', $t->id, $ts);
    responderYAvisar(['aprobado' => true, 'aut' => $pg['aut'], 'tarjeta' => $pg['tarjeta'], 'pago' => $pg['id'], 'prueba' => true],
      [['titulo' => 'Seña pagada', 'cuerpo' => ($t->cliente ?? '') . ' · ' . servNombres($t) . ' · ' . fechaCorta($t->fecha) . ' ' . $t->hora, 'url' => '/sistema/?turno=' . $t->id, 'tag' => 't' . $t->id, 'para' => destinatariosTurno($t)]]);
  }
  responder(['aprobado' => true, 'aut' => $pg['aut'], 'tarjeta' => $pg['tarjeta'], 'pago' => $pg['id'], 'prueba' => true]);
}
/* ----- Carolina: la asistente del turnero habla con Claude (Anthropic). La clave queda solo en el servidor ----- */
case 'carolina': {
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') fallar(405, 'Método no permitido');
  $clave = (string)cfgv('anthropic_key', '');
  if ($clave === '') fallar(503, 'Carolina está descansando un momento 💛 Escríbenos por WhatsApp y te ayudamos.');
  carolinaTabla(); $ip = ip(); $t0 = ahora();
  $q = db()->prepare('SELECT COUNT(*) n FROM carolina_uso WHERE ip=? AND ts>?'); $q->execute([$ip, $t0 - 3600000]);
  if ((int)$q->fetch()['n'] >= (int)($CFG['carolina_por_hora'] ?? 60)) fallar(429, 'Recibí muchos mensajes seguidos 🙈 Dame unos minutos y vuelve a escribirme.');
  $q = db()->prepare('SELECT COUNT(*) n FROM carolina_uso WHERE ts>?'); $q->execute([strtotime('today') * 1000]);
  if ((int)$q->fetch()['n'] >= (int)($CFG['carolina_por_dia'] ?? 2000)) fallar(429, 'Hoy tuve muchísimas consultas 🙈 Escríbenos por WhatsApp y te respondemos.');
  $raw = file_get_contents('php://input'); if (strlen($raw) > 3500000) fallar(413, 'El mensaje es muy pesado. Prueba con una foto más chica.');
  $in = json_decode($raw); $system = (string)($in->system ?? ''); $msgs = $in->messages ?? null;
  if (!str_starts_with($system, 'Eres ') || mb_strlen($system) > 40000 || !str_contains($system, 'Rock Your Hair')) fallar(400, 'Solicitud inválida.');
  if (!is_array($msgs) || !$msgs || count($msgs) > 40) fallar(400, 'Solicitud inválida.');
  $imgs = 0;
  foreach ($msgs as $m) {
    if (!in_array($m->role ?? '', ['user', 'assistant'], true)) fallar(400, 'Solicitud inválida.');
    if (is_string($m->content ?? null)) { if (mb_strlen($m->content) > 6000) fallar(400, 'El mensaje es muy largo.'); continue; }
    if (!is_array($m->content ?? null)) fallar(400, 'Solicitud inválida.');
    foreach ($m->content as $c) { $ty = $c->type ?? '';
      if (!in_array($ty, ['text', 'image', 'tool_use', 'tool_result'], true)) fallar(400, 'Solicitud inválida.');
      if ($ty === 'image' && (++$imgs > 2 || ($c->source->media_type ?? '') !== 'image/jpeg')) fallar(400, 'Solo puedo ver una foto por mensaje.');
      if ($ty === 'tool_use' && !in_array($c->name ?? '', ['lugares_libres', 'reservar_turno'], true)) fallar(400, 'Solicitud inválida.'); }
  }
  $tools = [
    ['name' => 'lugares_libres', 'description' => 'Devuelve los próximos días con horarios libres REALES de la agenda para un servicio (y qué estilista atendería). Úsala siempre antes de ofrecer horarios.',
     'input_schema' => ['type' => 'object', 'properties' => ['servicio_id' => ['type' => 'string', 'description' => 'id del catálogo'], 'desde' => ['type' => 'string', 'description' => 'fecha YYYY-MM-DD desde la que buscar (opcional)'], 'estilista_id' => ['type' => 'string', 'description' => 'id del equipo si la clienta prefiere a alguien (opcional)']], 'required' => ['servicio_id']]],
    ['name' => 'reservar_turno', 'description' => 'Crea la cita en la agenda y genera el link de pago de la seña (Banorte). Llamar solo después de que la clienta confirmó el resumen. Devuelve código, monto de la seña y link de pago.',
     'input_schema' => ['type' => 'object', 'properties' => ['servicio_id' => ['type' => 'string'], 'fecha' => ['type' => 'string', 'description' => 'YYYY-MM-DD'], 'hora' => ['type' => 'string', 'description' => 'HH:MM, uno de los horarios libres'], 'estilista_id' => ['type' => 'string'], 'nombre' => ['type' => 'string'], 'whatsapp' => ['type' => 'string', 'description' => '10 dígitos con lada'], 'correo' => ['type' => 'string'], 'largo' => ['type' => 'string', 'enum' => ['corto', 'medio', 'largo']], 'notas' => ['type' => 'string', 'description' => 'resumen del caso evaluado para la estilista']], 'required' => ['servicio_id', 'fecha', 'hora', 'nombre', 'whatsapp', 'correo']]],
  ];
  $body = json_encode(['model' => (string)cfgv('carolina_modelo', 'claude-sonnet-5-5'), 'max_tokens' => 900, 'system' => $system, 'messages' => $msgs, 'tools' => $tools], JSON_UNESCAPED_UNICODE);
  db()->prepare('INSERT INTO carolina_uso (ip, ts) VALUES (?,?)')->execute([$ip, $t0]);
  $ch = curl_init((string)($CFG['anthropic_url'] ?? 'https://api.anthropic.com/v1/messages'));
  curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 90, CURLOPT_POSTFIELDS => $body,
    CURLOPT_HTTPHEADER => ['Content-Type: application/json', 'x-api-key: ' . $clave, 'anthropic-version: 2023-06-01']]);
  $out = curl_exec($ch); $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE); $err = curl_error($ch); curl_close($ch);
  $j = $out ? json_decode($out) : null;
  if ($code !== 200 || !$j) { error_log('carolina: ' . $code . ' ' . $err . ' ' . substr((string)$out, 0, 300)); fallar($code === 429 ? 429 : 502, 'Perdón, se me cortó la conexión 💛 ¿Me lo repites en un momento?'); }
  responder(['content' => $j->content ?? [], 'stop_reason' => $j->stop_reason ?? 'end_turn']);
}

/* ----- Configuración del sistema (solo administración). Las claves secretas se guardan cifradas y nunca se devuelven ----- */
case 'config_leer': { $u = exigir(); if ($u['rol'] !== 'admin') fallar(403, 'Solo administración.'); responder(['valores' => configPublica()]); }
case 'config_guardar': {
  $u = exigir(); if ($u['rol'] !== 'admin') fallar(403, 'Solo administración.');
  $in = entrada(); $vals = $in->valores ?? null; if (!is_object($vals)) fallar(400, 'Datos inválidos');
  $borrar = array_map('strval', (array)($in->borrar ?? []));
  foreach ((array)$vals as $k => $v) {
    if (!isset(CONFIG_CAMPOS[$k])) continue; $v = trim((string)$v); if (mb_strlen($v) > 600) fallar(400, 'Uno de los datos es demasiado largo.');
    if (CONFIG_CAMPOS[$k] === 's' && $v === '' && !in_array($k, $borrar, true)) continue;   // clave secreta vacía = no se cambia
    configGuardar($k, $v);
  }
  logPub('Cambió la configuración', implode(', ', array_keys((array)$vals)), 'config', ahora());
  responder(['ok' => true, 'valores' => configPublica()]);
}
/* IDs de medición para el turnero (públicos por naturaleza: van en el código de la página) */
/* cada persona del equipo cambia su propia foto (se ve en el sitio de reservas) */
case 'mi_foto': {
  if ($_SERVER['REQUEST_METHOD'] !== 'POST') fallar(405, 'Método no permitido');
  $u = exigir(); if ($u['id'] === 'admin') fallar(400, 'La foto de cada persona se cambia desde Personal.');
  $foto = (string)(entrada()->foto ?? '');
  if (!preg_match('#^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$#', $foto)) fallar(422, 'Esa imagen no se pudo leer. Prueba con otra foto.');
  if (strlen($foto) > 600000) fallar(413, 'La foto es muy pesada. Prueba con otra.');
  $p = registro('personal', $u['id']); if (!$p) fallar(404, 'No encontramos tu ficha.');
  $ts = ahora(); $p->foto = $foto; grabar('personal', $u['id'], $p, $ts);
  $lid = 'l' . bin2hex(random_bytes(6)); grabar('log', $lid, (object)['id' => $lid, 'fecha' => date('Y-m-d'), 'hora' => date('H:i'), 'ts' => $ts, 'quien' => $u['nombre'], 'accion' => 'Cambió su foto de perfil', 'detalle' => $u['nombre']], $ts);
  responder(['ok' => true, 'ts' => $ts]);
}
case 'medicion': { $o = []; foreach (['gtm', 'ga4', 'ads_id', 'ads_label', 'pixel'] as $k) $o[$k] = (string)cfgv($k, ''); $o['wa'] = soloDigitos(cfgv('wa_numero', '')); responder($o); }
/* ----- notificaciones en el teléfono ----- */
case 'push_clave': { exigir(); try { $k = vapid()['pub']; } catch (Throwable $e) { error_log('push_clave: ' . $e->getMessage()); fallar(500, 'El servidor no pudo preparar los avisos: ' . $e->getMessage()); } responder(['clave' => $k]); }
case 'push_alta': {
  $u = exigir(); $in = entrada(); $s = $in->sub ?? null;
  $ep = (string)($s->endpoint ?? ''); $pk = (string)($s->keys->p256dh ?? ''); $au = (string)($s->keys->auth ?? '');
  if (!preg_match('#^https://[^\s]{10,1500}$#', $ep) || !preg_match('/^[A-Za-z0-9_-]{80,120}$/', $pk) || !preg_match('/^[A-Za-z0-9_-]{16,40}$/', $au)) fallar(400, 'Suscripción inválida');
  try {
    pushTablas();
    db()->prepare('INSERT INTO push_subs (id, usuario, endpoint, p256dh, auth, creado) VALUES (?,?,?,?,?,?) ON DUPLICATE KEY UPDATE usuario=VALUES(usuario), p256dh=VALUES(p256dh), auth=VALUES(auth)')
      ->execute([hash('sha256', $ep), $u['id'], $ep, $pk, $au, ahora()]);
  } catch (Throwable $e) { error_log('push_alta: ' . $e->getMessage()); fallar(500, 'No se pudo guardar la suscripción: ' . $e->getMessage()); }
  responder(['ok' => true]);
}
case 'push_baja': { $in = entrada(); pushTablas(); db()->prepare('DELETE FROM push_subs WHERE id=?')->execute([hash('sha256', (string)($in->endpoint ?? ''))]); responder(['ok' => true]); }
case 'push_prueba': {
  $u = exigir(); responderYAvisar(['ok' => true], [['aMi' => true, 'titulo' => 'Rock Your Hair · avisos activados', 'cuerpo' => 'Te vamos a avisar aquí cuando una clienta reserve, cambie o cancele una cita.', 'url' => '/sistema/', 'tag' => 'prueba', 'para' => [$u['id']]]]);
}
case 'pub_mail': {                                                    // mail de "recibimos tu reserva" (lo arma el turnero al reservar)
  $in = entrada(); $tok = (string)($in->token ?? ''); $html = (string)($in->html ?? '');
  if (!preg_match('/^[a-f0-9]{32}$/', $tok) || strlen($html) > 60000) fallar(400, 'Datos inválidos');
  $q = db()->prepare("SELECT datos FROM registros WHERE col='turnos' AND borrado=0 AND datos LIKE ?"); $q->execute(['%"token":"' . $tok . '"%']);
  $r = $q->fetch(); if (!$r) fallar(404, 'Turno no encontrado');
  $t = jdec($r['datos']);
  if (!empty($t->mailEnviado) || empty($t->email)) responder(['ok' => false]);
  $ok = mandarMailTurno($t, $html, 'Recibimos tu reserva en ' . ($CFG['mail_nombre'] ?? 'Rock Your Hair Studio'));
  if ($ok) { $t->mailEnviado = date('Y-m-d H:i'); grabar('turnos', $t->id, $t, ahora()); }
  responder(['ok' => (bool)$ok]);
}
case 'mail_turno': {                                                  // mail de "turno confirmado" (lo dispara el equipo al confirmar)
  $u = exigir(); $in = entrada(); $html = (string)($in->html ?? '');
  if (strlen($html) > 60000) fallar(400, 'Datos inválidos');
  $t = registro('turnos', substr((string)($in->turno ?? ''), 0, 80)); if (!$t) fallar(404, 'Turno no encontrado');
  if (!empty($t->mailConfirmado) || empty($t->email) || ($t->estado ?? '') !== 'confirmado') responder(['ok' => false]);
  $ok = mandarMailTurno($t, $html, '¡Tu cita en ' . ($CFG['mail_nombre'] ?? 'Rock Your Hair Studio') . ' está confirmada!');
  if ($ok) { $t->mailConfirmado = date('Y-m-d H:i'); grabar('turnos', $t->id, $t, ahora()); }
  responder(['ok' => (bool)$ok]);
}
default:
  fallar(404, 'Acción desconocida');
}
