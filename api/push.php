<?php
/*
 * Notificaciones push (Web Push, RFC 8291 / 8292) sin librerías externas: solo OpenSSL y cURL.
 * Las claves VAPID se generan solas la primera vez y quedan en la tabla `privado` (nunca se envían al navegador, salvo la pública).
 */

function b64u(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64ud(string $s): string { return (string) base64_decode(strtr($s, '-_', '+/') . str_repeat('=', (4 - strlen($s) % 4) % 4)); }

function pushTablas(): void {
  static $ok = false; if ($ok) return; $ok = true;
  db()->exec("CREATE TABLE IF NOT EXISTS privado (clave VARCHAR(40) NOT NULL PRIMARY KEY, valor TEXT NOT NULL) DEFAULT CHARSET=utf8mb4");
  db()->exec("CREATE TABLE IF NOT EXISTS push_subs (id CHAR(64) NOT NULL PRIMARY KEY, usuario VARCHAR(80) NOT NULL, endpoint TEXT NOT NULL, p256dh VARCHAR(200) NOT NULL, auth VARCHAR(64) NOT NULL, creado BIGINT NOT NULL, KEY k_u (usuario)) DEFAULT CHARSET=utf8mb4");
}

/* clave pública EC en crudo (65 bytes, 0x04||X||Y) a partir de los detalles de OpenSSL */
function ecRaw(array $det): string { return "\x04" . str_pad($det['ec']['x'], 32, "\0", STR_PAD_LEFT) . str_pad($det['ec']['y'], 32, "\0", STR_PAD_LEFT); }
/* clave pública EC en crudo -> recurso OpenSSL */
function ecPub(string $raw) {
  $der = hex2bin('3059301306072a8648ce3d020106082a8648ce3d030107034200') . $raw;
  return openssl_pkey_get_public("-----BEGIN PUBLIC KEY-----\n" . chunk_split(base64_encode($der), 64, "\n") . "-----END PUBLIC KEY-----\n");
}
function ecNueva() { return openssl_pkey_new(['private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1']); }

function vapid(): array {
  pushTablas();
  $q = db()->query("SELECT valor FROM privado WHERE clave='vapid'"); $r = $q->fetch();
  if ($r) return json_decode($r['valor'], true);
  $k = ecNueva(); openssl_pkey_export($k, $pem);
  $v = ['priv' => $pem, 'pub' => b64u(ecRaw(openssl_pkey_get_details($k)))];
  db()->prepare("INSERT IGNORE INTO privado (clave, valor) VALUES ('vapid', ?)")->execute([json_encode($v)]);
  $q = db()->query("SELECT valor FROM privado WHERE clave='vapid'"); return json_decode($q->fetch()['valor'], true);
}

/* firma ES256: OpenSSL devuelve DER, el JWT necesita r||s de 32 bytes cada uno */
function derARaw(string $der): string {
  $o = 3; $lr = ord($der[$o]); $r = substr($der, $o + 1, $lr); $o += 1 + $lr + 1; $ls = ord($der[$o]); $s = substr($der, $o + 1, $ls);
  $f = fn($x) => str_pad(ltrim($x, "\0"), 32, "\0", STR_PAD_LEFT);
  return $f($r) . $f($s);
}
function jwtVapid(string $endpoint, array $v): string {
  global $CFG; $p = parse_url($endpoint); $aud = $p['scheme'] . '://' . $p['host'];
  $h = b64u(json_encode(['typ' => 'JWT', 'alg' => 'ES256']));
  $c = b64u(json_encode(['aud' => $aud, 'exp' => time() + 12 * 3600, 'sub' => 'mailto:' . ($CFG['mail_desde'] ?? 'citas@rockyourhair.mx')]));
  openssl_sign("$h.$c", $sig, openssl_pkey_get_private($v['priv']), OPENSSL_ALGO_SHA256);
  return "$h.$c." . b64u(derARaw($sig));
}

/* cifrado aes128gcm (RFC 8291) */
function cifrarPush(string $texto, string $p256dh, string $authB64) {
  $ua = b64ud($p256dh); $auth = b64ud($authB64);
  if (strlen($ua) !== 65 || strlen($auth) !== 16) return null;
  $eph = ecNueva(); $as = ecRaw(openssl_pkey_get_details($eph));
  $ecdh = openssl_pkey_derive(ecPub($ua), $eph, 32); if ($ecdh === false) return null;
  $ikm = hash_hkdf('sha256', $ecdh, 32, "WebPush: info\0" . $ua . $as, $auth);
  $salt = random_bytes(16);
  $cek = hash_hkdf('sha256', $ikm, 16, "Content-Encoding: aes128gcm\0", $salt);
  $nonce = hash_hkdf('sha256', $ikm, 12, "Content-Encoding: nonce\0", $salt);
  $ct = openssl_encrypt($texto . "\x02", 'aes-128-gcm', $cek, OPENSSL_RAW_DATA, $nonce, $tag);
  return $salt . pack('N', 4096) . chr(65) . $as . $ct . $tag;
}

/* a quién avisar de turnos (reservas, cancelaciones, llegadas): a todo el equipo y a administración */
function destinatariosTodos(): array { $out = ['admin']; foreach (todos('personal') as $p) if (empty($p->baja)) $out[] = $p->id; return array_values(array_unique($out)); }
function destinatariosTurno($t): array { return destinatariosTodos(); }
function destinatariosAdmin(): array {
  $out = ['admin']; foreach (todos('personal') as $p) if (empty($p->baja) && in_array(rolDe($p), ['admin', 'recepcion'], true)) $out[] = $p->id; return $out;
}

/* envía todos los avisos juntos (en paralelo) y borra las suscripciones vencidas */
function enviarAvisos(array $avisos): void {
  if (!$avisos) return;
  try {
    pushTablas(); $v = vapid(); $mh = curl_multi_init(); $hs = [];
    foreach ($avisos as $a) {
      if (!$a['para']) continue;
      $in = implode(',', array_fill(0, count($a['para']), '?'));
      $q = db()->prepare("SELECT id, endpoint, p256dh, auth FROM push_subs WHERE usuario IN ($in)"); $q->execute($a['para']);
      $txt = json_encode(['t' => $a['titulo'], 'b' => $a['cuerpo'], 'u' => $a['url'] ?? '/sistema/', 'tag' => $a['tag'] ?? null], JSON_UNESCAPED_UNICODE);
      $yo = !empty($_SERVER['HTTP_X_PUSH_EP']) ? hash('sha256', (string)$_SERVER['HTTP_X_PUSH_EP']) : '';
      foreach ($q->fetchAll() as $s) {
        if ($yo !== '' && $s['id'] === $yo && empty($a['aMi'])) continue;
        $body = cifrarPush($txt, $s['p256dh'], $s['auth']); if ($body === null) continue;
        $ch = curl_init($s['endpoint']);
        curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $body, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_CONNECTTIMEOUT => 4,
          CURLOPT_HTTPHEADER => ['TTL: 86400', 'Urgency: high', 'Content-Type: application/octet-stream', 'Content-Encoding: aes128gcm',
            'Authorization: vapid t=' . jwtVapid($s['endpoint'], $v) . ', k=' . $v['pub']]]);
        curl_multi_add_handle($mh, $ch); $hs[] = [$ch, $s['id']];
      }
    }
    do { $st = curl_multi_exec($mh, $act); if ($act) curl_multi_select($mh, 1.0); } while ($act && $st === CURLM_OK);
    foreach ($hs as [$ch, $id]) { $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE); if ($code === 404 || $code === 410) db()->prepare('DELETE FROM push_subs WHERE id=?')->execute([$id]); curl_multi_remove_handle($mh, $ch); curl_close($ch); }
    curl_multi_close($mh);
  } catch (Throwable $e) { /* un aviso que no sale nunca debe romper la reserva */ }
}

/* responde al navegador y recién después manda los avisos, así la clienta no espera */
function responderYAvisar($res, array $avisos): void {
  echo function_exists('salidaJ') ? salidaJ($res) : jenc($res);
  if (function_exists('litespeed_finish_request')) litespeed_finish_request(); elseif (function_exists('fastcgi_finish_request')) fastcgi_finish_request(); else { @ob_flush(); @flush(); }
  enviarAvisos($avisos);
  if (function_exists('niftyEnviar')) niftyEnviar();   // embudo de Nifty: los turnos que cambiaron (como mucho una vez por minuto)
  exit;
}

function fechaCorta(string $f): string { $d = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb']; $t = strtotime($f); return $d[(int)date('w', $t)] . ' ' . date('j/n', $t); }
function servNombres($t): string { $sv = servicios(); return implode(' + ', array_map(fn($i) => $sv[$i->servId ?? '']->nombre ?? 'Servicio', itemsDe($t))); }

/* ===================== avisos para la administración ===================== */
function destinatariosSoloAdmin(?string $sin = null): array {
  $out = ['admin']; foreach (todos('personal') as $p) if (empty($p->baja) && rolDe($p) === 'admin') $out[] = $p->id;
  return array_values(array_filter($out, fn($x) => $x !== $sin));
}
function plata($n): string { return '$' . number_format((float)$n, 0, ',', '.'); }
function privadoGet(string $k) { pushTablas(); $q = db()->prepare('SELECT valor FROM privado WHERE clave=?'); $q->execute([$k]); $r = $q->fetch(); return $r ? $r['valor'] : null; }
function privadoSet(string $k, string $v): void { pushTablas(); db()->prepare('INSERT INTO privado (clave, valor) VALUES (?,?) ON DUPLICATE KEY UPDATE valor=VALUES(valor)')->execute([$k, $v]); }

/* precio de lista de un ítem según el servicio (y el largo, si cambia por largo) */
function listaDe($i): int { $s = servicios()[$i->servId ?? ''] ?? null; if (!$s) return 0; if (!empty($s->escala)) { $l = $i->largo ?? 'medio'; return (int)($s->escala->$l ?? $s->escala->medio ?? 0); } return (int)($s->precio ?? 0); }

/* excepciones al cobrar o borrar (se llama desde "guardar") */
function avisoCobro($prev, $d, array $u): ?array {
  if (($d->estado ?? '') !== 'realizado' || ($prev && ($prev->estado ?? '') === 'realizado')) return null;
  $cob = 0; foreach (($d->pagos ?? []) as $p) $cob += (int)($p->monto ?? 0);
  $partes = [];
  if (!empty($d->descuento) && (int)($d->descuento->monto ?? 0) > 0) $partes[] = 'descuento de ' . plata($d->descuento->monto) . (!empty($d->descuento->motivo) ? ' (' . mb_strtolower((string)$d->descuento->motivo) . ')' : '');
  foreach (itemsDe($d) as $i) { if (!empty($i->bono)) continue; $l = listaDe($i); $pl = (int)($i->precioLista ?? $i->precio ?? 0);
    if ($l > 0 && $pl > 0 && $pl !== $l) { $partes[] = (servicios()[$i->servId]->nombre ?? 'servicio') . ' a ' . plata($pl) . ' (lista ' . plata($l) . ')'; } }
  if (!$partes) return null;
  return ['titulo' => 'Cobro con ' . (count($partes) === 1 && str_starts_with($partes[0], 'descuento') ? 'descuento' : 'precio especial'), 'cuerpo' => ($d->cliente ?? '') . (!empty($d->fecha) && $d->fecha < date('Y-m-d') ? ' · turno del ' . fechaCorta($d->fecha) . ' (cargado hoy)' : '') . ' · ' . implode(' · ', $partes) . ' · cobrado ' . plata($cob) . ' · por ' . $u['nombre'],
    'url' => '/sistema/?turno=' . $d->id, 'tag' => 'c' . $d->id, 'para' => destinatariosSoloAdmin()];
}
function avisoBorrado($prev, array $u): ?array {
  if (!$prev || ($prev->estado ?? '') !== 'realizado') return null;
  $cob = 0; foreach (($prev->pagos ?? []) as $p) $cob += (int)($p->monto ?? 0);
  return ['titulo' => 'Se eliminó un turno cobrado', 'cuerpo' => ($prev->cliente ?? '') . ' · ' . servNombres($prev) . ' · ' . fechaCorta($prev->fecha) . ' · ' . plata($cob) . ' · por ' . $u['nombre'], 'url' => '/sistema/', 'tag' => 'b' . $prev->id, 'para' => destinatariosSoloAdmin()];
}

/* resumen del día: se manda al cerrar la caja o, si nadie la cierra, a las 20:30 (o a la mañana siguiente) */
function resumenDia(string $f): ?array {
  $porMedio = []; $total = 0; $servs = 0; $pend = 0; $hubo = false;
  foreach (todos('turnos') as $t) {
    if (($t->fecha ?? '') !== $f) continue;
    $e = $t->estado ?? '';
    if ($e === 'realizado') { $hubo = true; $servs += count(itemsDe($t)); foreach (($t->pagos ?? []) as $p) { $m = (int)($p->monto ?? 0); $porMedio[$p->medio ?? 'Otro'] = ($porMedio[$p->medio ?? 'Otro'] ?? 0) + $m; $total += $m; } }
    elseif (in_array($e, ['porcobrar', 'confirmado', 'pendiente'], true)) { $hubo = true; $pend++; }
  }
  foreach (todos('ventas') as $v) { if (($v->fecha ?? '') !== $f || !empty($v->turnoId)) continue; $hubo = true; $m = (int)($v->precio ?? 0) * (int)($v->cant ?? 1); $porMedio[$v->pago ?? 'Otro'] = ($porMedio[$v->pago ?? 'Otro'] ?? 0) + $m; $total += $m; }
  if (!$hubo) return null;
  arsort($porMedio);
  $c = (ajuste('cierres') ?? new stdClass)->$f ?? null;
  $cuerpo = 'Cobrado ' . plata($total) . ($porMedio ? ' (' . implode(', ', array_map(fn($k, $v) => mb_strtolower($k) . ' ' . plata($v), array_keys($porMedio), $porMedio)) . ')' : '') . ' · ' . $servs . ($servs === 1 ? ' servicio' : ' servicios');
  if ($c) { $dif = (int)($c->dif ?? 0); $cuerpo .= ' · ' . ($dif === 0 ? 'la caja cerró justa' : ($dif > 0 ? 'sobraron ' . plata($dif) : 'faltaron ' . plata(-$dif))); }
  else $cuerpo .= ' · ⚠ la caja no se cerró';
  if ($pend) $cuerpo .= ' · ' . $pend . ($pend === 1 ? ' turno quedó' : ' turnos quedaron') . ' sin cobrar';
  $hoy = date('Y-m-d');
  return ['aMi' => !$c, 'titulo' => ($c ? 'Caja cerrada' : 'Resumen del día') . ($f === $hoy ? '' : ' · ' . fechaCorta($f)), 'cuerpo' => $cuerpo, 'url' => '/sistema/', 'tag' => 'r' . $f, 'para' => destinatariosSoloAdmin()];
}
function resumenPara(string $f, bool $forzar = false): array {
  if (!$forzar && privadoGet('resumen:' . $f)) return [];
  $r = resumenDia($f); privadoSet('resumen:' . $f, date('H:i'));
  return $r ? [$r] : [];
}
/* tarea periódica: la llama el cron de Hostinger (api/tarea.php) o, como respaldo, cualquier visita al sistema o al turnero */
function tareaPendiente(): array {
  try {
    $ult = (int)(privadoGet('tarea_ts') ?? 0); if (time() - $ult < 600) return [];
    privadoSet('tarea_ts', (string) time());
    $av = []; $hoy = date('Y-m-d'); $ayer = date('Y-m-d', strtotime('-1 day'));
    if (!privadoGet('resumen:' . $ayer)) $av = array_merge($av, resumenPara($ayer));
    if ((int)date('Hi') >= 2030) $av = array_merge($av, resumenPara($hoy));
    return $av;
  } catch (Throwable $e) { return []; }
}

/* aviso de llegada: a la profesional del turno (o a las que pueden hacerlo, si está sin asignar) y a administración; nunca a quien la marcó */
function avisoLlegada($prev, $d, array $u): ?array {
  if (empty($d->llego) || ($prev && !empty($prev->llego))) return null;
  $para = destinatariosTodos();
  if (!$para) return null;
  $tarde = (int)($d->tarde ?? 0);
  return ['titulo' => 'Llegó ' . ($d->cliente ?? 'la clienta'), 'cuerpo' => servNombres($d) . ' · turno de las ' . ($d->hora ?? '') . ($tarde > 10 ? ' · llegó ' . $tarde . ' min tarde' : ''), 'url' => '/sistema/?turno=' . $d->id, 'tag' => 'll' . $d->id, 'para' => $para];
}
