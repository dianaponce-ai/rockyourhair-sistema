/*
 * Conexión del sistema Rock Your Hair con el servidor (Nifty Agency)
 * - Sistema (/sistema): login con PIN, carga los datos de la base, guarda cada cambio y trae los de las demás.
 * - Turnero (/): carga servicios y horarios ocupados, y manda las reservas al servidor.
 * Se carga ANTES de app.js; app.js llama a ARRANQUE() al final.
 */
(function(){
  "use strict";
  const MODO = window.MODO || "sistema";
  const API = "/api/?a=";
  const COLS = ["servicios","serviciosBaja","personal","personalBaja","productos","turnos","ventas","gastos","cuentas","clientes","proveedores","galeria","giftcards","espera","cambios","paquetes","ventasPaq","bloqueos","retiros","log","retirosStock"];
  const AJ = ["cierres","fondo","comProd","sueldosPagados","aperturas","fotoEquipo","comBaseLista","categorias","canje"];
  const COLS_PUB = ["turnos","clientes","espera","giftcards"];
  let snap = {}, snapAj = {}, cursor = 0, enviando = false, otraVez = false, tGuardar = null, tPoll = null, usuario = null, hoyCarga = null, errores = 0, cargado = false, ultimaAccion = 0;   // cargado: ya llegaron los datos reales del servidor; hasta entonces no se envía ni se compara nada

  async function api(accion, body, extra, hdrs){
    const h = body ? { "Content-Type": "application/json" } : {}; h["X-App-V"] = (typeof APP_V !== "undefined" && APP_V) || "0"; if (typeof cursor !== "undefined" && cursor) h["X-Cursor"] = String(cursor); if (window._pushEp) h["X-Push-Ep"] = window._pushEp; if (hdrs) Object.assign(h, hdrs);
    const r = await fetch(API + accion + (extra || ""), { method: body ? "POST" : "GET", credentials: "same-origin",
      headers: h, body: body ? JSON.stringify(body) : undefined });
    let j = null; try { j = await r.json(); } catch(e) {}
    if (!r.ok) { const e = new Error((j && j.error) || ("No se pudo conectar con el servidor (error " + r.status + ").")); e.status = r.status; throw e; }
    return j;
  }
  window.apiCMG = (a, b, x) => api(a, b, x);
  /* actualización sola: si se subió una versión nueva, la app se recarga (sin perder lo que se está cargando) */
  const APP_V = (() => { try { return new URL(document.currentScript.src).searchParams.get("v") || ""; } catch (e) { return ""; } })();
  async function revisarVersion(){
    try { const r = await fetch("/app/version.txt", { cache: "no-store" }); const v = (await r.text()).trim();
      if (v && APP_V && v !== APP_V) { if (hayModal() || (typeof diferencias === "function" && MODO === "sistema" && diferencias(COLS).length)) return; location.reload(); } } catch (e) {}
  }
  setInterval(revisarVersion, 60000); document.addEventListener("visibilitychange", () => { if (!document.hidden) revisarVersion(); });
  const J = v => JSON.stringify(v);
  const estado = (txt, mal) => { const el = document.getElementById("guardado"); if (el) { el.textContent = txt; el.classList.toggle("sync-err", !!mal); } };
  function barraOffline(on){ let b = document.querySelector(".offline-bar"); if (on && !b) { b = document.createElement("div"); b.className = "offline-bar"; b.textContent = "Sin conexión: los cambios se guardan en cuanto vuelva internet. No cierres esta pestaña."; document.body.appendChild(b); } if (!on && b) b.remove(); }

  /* ---------- aplicar datos del servidor ---------- */
  function cargarDatos(datos, ajustes, cols){
    for (const c of cols) { S[c] = Array.isArray(datos[c]) ? datos[c] : []; snap[c] = new Map(S[c].map(r => [r.id, J(r)])); }
    for (const k of AJ) { if (ajustes && Object.prototype.hasOwnProperty.call(ajustes, k)) S[k] = ajustes[k]; snapAj[k] = (ajustes && k in ajustes) ? J(S[k]) : (esAdminSrv() ? undefined : J(S[k])); }
    S._tv = (S._tv || 0) + 1;
  }
  const esAdminSrv = () => usuario && usuario.rol === "admin";
  function marcar(c, r){ (snap[c] || (snap[c] = new Map())).set(r.id, J(r)); }
  window.cmgMarcar = marcar;

  /* ---------- diferencias locales ---------- */
  function diferencias(cols){
    const ch = [];
    for (const c of cols) {
      const arr = S[c] || (S[c] = []), m = snap[c] || (snap[c] = new Map()), vistos = new Set();
      for (const r of arr) { if (!r || typeof r !== "object") continue; if (!r.id) r.id = uid("x"); if (vistos.has(r.id)) continue; vistos.add(r.id);
        const j = J(r); if (m.get(r.id) !== j) ch.push({ c, id: r.id, datos: r, j }); }
      for (const id of m.keys()) if (!vistos.has(id)) ch.push({ c, id, borrar: 1 });
    }
    return ch;
  }
  function difAjustes(){ const aj = {}, js = {}, antes = {}; let hay = false; for (const k of AJ) { if (S[k] === undefined) continue; const j = J(S[k]); if (snapAj[k] !== j) { aj[k] = S[k]; js[k] = j; hay = true; if (snapAj[k]) { try { antes[k] = JSON.parse(snapAj[k]); } catch (e) {} } else if (S[k] && typeof S[k] === "object" && !Array.isArray(S[k])) antes[k] = {}; } } return { aj, js, hay, antes }; }

  /* ---------- guardar (sistema) ---------- */
  /* Solo una persona puede cambiar datos: si no hubo un toque o una tecla recientes, lo que difiere es automático y se deshace en este celu */
  const VENTANA_ACCION = 30000;
  /* servicios y equipo (quién hace qué, precios, fichas) solo se pueden cambiar desde sus propias pantallas: cobrar, cerrar la caja, agenda, etc. jamás los tocan */
  const CATALOGO = ["servicios", "serviciosBaja", "personal", "personalBaja"], VISTAS_CATALOGO = ["servicios", "personal", "porpagar", "gastos", "rentabilidad", "micuenta"];
  function revertirLocal(ch, a){
    for (const x of ch) { const arr = S[x.c] || (S[x.c] = []), sj = snap[x.c] && snap[x.c].get(x.id); const i = arr.findIndex(o => o && o.id === x.id);
      if (sj) { let v = null; try { v = JSON.parse(sj); } catch (e) {} if (!v) continue; if (i >= 0) { Object.keys(arr[i]).forEach(k => delete arr[i][k]); Object.assign(arr[i], v); } else arr.push(v); }
      else if (i >= 0) arr.splice(i, 1); }
    for (const k in (a.aj || {})) { if (snapAj[k]) { try { S[k] = JSON.parse(snapAj[k]); } catch (e) {} } }
    S._tv = (S._tv || 0) + 1; if (!hayModal()) render();
  }
  async function enviar(forzar){
    if (MODO !== "sistema" || !usuario || !cargado) return;
    if (enviando) { otraVez = true; return; }
    let ch = diferencias(COLS); const a = difAjustes();
    if (!ch.length && !a.hay) { estado("Todo guardado ✓"); return; }
    if (forzar !== true && !VISTAS_CATALOGO.includes(S.view)) {
      const fuera = ch.filter(x => CATALOGO.includes(x.c));
      if (fuera.length) { const cols = {}; fuera.forEach(x => cols[x.c] = (cols[x.c] || 0) + 1); try { api("auto_bloq", { cols, catalogo: S.view }); } catch (e) {} revertirLocal(fuera, { aj: {} }); ch = ch.filter(x => !CATALOGO.includes(x.c)); if (!ch.length && !a.hay) { estado("Todo guardado ✓"); return; } } }
    const hace = Date.now() - ultimaAccion;
    if (forzar !== true && errores === 0 && hace > VENTANA_ACCION) {
      const cols = {}; ch.forEach(x => cols[x.c] = (cols[x.c] || 0) + 1);
      try { api("auto_bloq", { cols, ajustes: Object.keys(a.aj || {}) }); } catch (e) {}
      revertirLocal(ch, a); estado("Todo guardado ✓"); return; }
    enviando = true; estado("Guardando…");
    try {
      const r = await api("guardar", { cambios: ch.map(x => { if (x.borrar) return { c: x.c, id: x.id, borrar: 1 }; let antes; try { const sj = snap[x.c] && snap[x.c].get(x.id); if (sj) antes = JSON.parse(sj); } catch (e) {} return { c: x.c, id: x.id, datos: x.datos, ...(antes ? { antes } : {}) }; }), ajustes: a.aj, ajustesAntes: a.antes }, "", { "X-Vista": forzar === true ? "inicio" : String(S.view || ""), "X-Accion": String(forzar === true ? 0 : Math.min(hace, 99999999)), ...(errores > 0 ? { "X-Reintento": "1" } : {}) });
      if (r && r.auto) { revertirLocal(ch, a); estado("Todo guardado ✓"); return; }
      for (const x of ch) { if (x.borrar) snap[x.c].delete(x.id); else snap[x.c].set(x.id, x.j); }
      Object.assign(snapAj, a.js);
      errores = 0; barraOffline(false); estado("Todo guardado ✓");
      if (r.descartados && r.descartados.length) { for (const d of r.descartados) { const arr = S[d.c]; if (arr) { const i = arr.findIndex(o => o && o.id === d.id); if (i >= 0) arr.splice(i, 1); } if (snap[d.c]) snap[d.c].delete(d.id); } S._tv = (S._tv || 0) + 1; if (!hayModal()) render(); }
      if (r.rechazados && r.rechazados.length) console.warn("Sin permiso para guardar:", r.rechazados);
    } catch (e) {
      if (e.status === 401) { enviando = false; return mostrarLogin(); }
      if (e.status === 409) { estado(e.message, true); setTimeout(() => location.reload(), 2500); return; }
      errores++; estado("No se pudo guardar. Reintentando…", true); if (errores >= 2) barraOffline(true);
      setTimeout(enviar, Math.min(30000, 3000 * errores));
    } finally { enviando = false; }
    if (otraVez) { otraVez = false; enviar(); }
  }
  ["pointerdown", "touchstart", "keydown", "input", "change", "click"].forEach(ev => addEventListener(ev, e => { if (e.isTrusted) ultimaAccion = Date.now(); }, true));
  function guardarDatosSrv(){ clearTimeout(tGuardar); tGuardar = setTimeout(MODO === "sistema" ? enviar : enviarPub, 500); }

  /* ---------- traer cambios de las demás ---------- */
  function hayModal(){ const ov = document.getElementById("ov"); const a = document.activeElement; return (ov && ov.classList.contains("show")) || (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)); }
  async function traer(){
    if (MODO !== "sistema" || !usuario || !cargado || document.hidden) return;
    if (ymd(new Date()) !== hoyCarga && !hayModal()) { location.reload(); return; }
    try {
      const r = await api("cambios", null, "&desde=" + Math.max(0, cursor - 5000));
      if (r.usuario && (r.usuario.id !== usuario.id || r.usuario.rol !== usuario.rol)) { location.reload(); return; }
      let cambio = false;
      for (const x of r.cambios) {
        const arr = S[x.c] || (S[x.c] = []), m = snap[x.c] || (snap[x.c] = new Map());
        const i = arr.findIndex(o => o && o.id === x.id), local = i >= 0 ? arr[i] : null;
        if (local && m.has(x.id) && J(local) !== m.get(x.id)) continue;                 // tiene cambios propios sin guardar
        if (x.borrado) { if (i >= 0) { arr.splice(i, 1); cambio = true; } m.delete(x.id); continue; }
        const j = J(x.datos); if (m.get(x.id) === j && local) continue;
        if (!local && x.c === "turnos" && x.datos && x.datos.origen === "Online") setTimeout(() => toast("Nueva reserva online: " + x.datos.cliente + " · " + x.datos.hora), 300);
        if (local) { Object.keys(local).forEach(k => delete local[k]); Object.assign(local, x.datos); } else arr.push(x.datos);
        m.set(x.id, J(local || x.datos)); cambio = true;
      }
      for (const k in (r.ajustes || {})) { if (S[k] !== undefined && snapAj[k] !== undefined && J(S[k]) !== snapAj[k]) continue; const j = J(r.ajustes[k]); if (snapAj[k] === j) continue; S[k] = r.ajustes[k]; snapAj[k] = j; cambio = true; }
      cursor = r.ts; errores = 0; barraOffline(false);
      if (diferencias(COLS).length || difAjustes().hay) enviar();
      if (cambio) { S._tv = (S._tv || 0) + 1; if (hayModal()) S._pendRender = true; else render(); }
    } catch (e) { if (e.status === 401) return mostrarLogin(); }
  }
  function arrancarPoll(){ clearInterval(tPoll); tPoll = setInterval(traer, 8000); document.addEventListener("visibilitychange", () => { if (!document.hidden) traer(); }); window.addEventListener("online", () => { enviar(); traer(); }); }

  /* ---------- login ---------- */
  let pinBuf = "", pinDe = null, equipoLogin = [];
  async function mostrarLogin(){
    clearInterval(tPoll); usuario = null; cargado = false;
    const box = document.getElementById("login"); box.hidden = false;
    box.innerHTML = '<div class="lg-box"><p>Cargando…</p></div>';
    try { const r = await api("equipo"); if (r.usuario) { box.hidden = true; return entrar(r.usuario); } equipoLogin = r.equipo; }
    catch (e) { box.innerHTML = `<div class="lg-box"><div class="logo">${typeof LOGO_HTML !== "undefined" ? LOGO_HTML : "Rock Your Hair"}</div><h1>No se pudo conectar</h1><p>${esc(e.message)}</p><button class="btn" onclick="location.reload()">Reintentar</button></div>`; return; }
    pinDe = null; pinBuf = ""; dibujarLogin();
  }
  function dibujarLogin(){
    const box = document.getElementById("login");
    if (!pinDe) {
      const con = equipoLogin.filter(p => p.tienePin);
      box.innerHTML = `<div class="lg-box"><div class="logo">${typeof LOGO_HTML !== "undefined" ? LOGO_HTML : "Rock Your Hair"}</div><h1>¿Quién eres?</h1><p>Toca tu nombre y escribe tu PIN.</p>
        <div class="lg-pers">${con.map(p => `<button class="lg-p" onclick="LOGIN.elegir('${p.id}')">${avHTML(p, "dav")}${esc(p.nombre)}<small>${esc(p.rol || "")}</small></button>`).join("")}</div>
        ${con.length ? "" : '<p>Todavía nadie tiene PIN. Entra como administración y cárgalos en Personal.</p>'}
        ${equipoLogin.length > con.length ? '<p style="font-size:13px">¿No apareces? Pídele a la dueña que te cargue un PIN en Personal.</p>' : ""}
        <button class="lg-sop" onclick="LOGIN.elegir('admin')">Entrar como administración</button></div>`;
      return;
    }
    const p = pinDe === "admin" ? { nombre: "Administración", color: "#333" } : equipoLogin.find(x => x.id === pinDe);
    box.innerHTML = `<div class="lg-box">${avHTML(p, "dav", "width:64px;height:64px;font-size:26px;margin:0 auto")}<h1>Hola, ${esc(p.nombre.split(" ")[0])}</h1><p>Escribe tu PIN</p>
      <div class="lg-pin">${Array.from({ length: Math.max(4, pinBuf.length) }, (_, i) => `<i class="${i < pinBuf.length ? "on" : ""}"></i>`).join("")}</div>
      <div class="lg-err" id="lg-err"></div>
      <div class="lg-pad">${[1,2,3,4,5,6,7,8,9].map(n => `<button onclick="LOGIN.tecla('${n}')">${n}</button>`).join("")}<button onclick="LOGIN.tecla('borrar')" aria-label="Borrar">⌫</button><button onclick="LOGIN.tecla('0')">0</button><button onclick="LOGIN.tecla('ok')" aria-label="Entrar" style="font-size:18px;font-weight:700">OK</button></div>
      <button class="lg-back" onclick="LOGIN.volver()">‹ No soy yo</button></div>`;
  }
  async function probarPin(){
    if (pinBuf.length < 4) { document.getElementById("lg-err").textContent = "El PIN tiene al menos 4 números."; return; }
    try { const r = await api("login", { id: pinDe, pin: pinBuf }); document.getElementById("login").hidden = true; entrar(r.usuario); }
    catch (e) { pinBuf = ""; dibujarLogin(); document.getElementById("lg-err").textContent = e.message; }
  }
  window.LOGIN = {
    elegir(id){ pinDe = id; pinBuf = ""; dibujarLogin(); },
    volver(){ pinDe = null; pinBuf = ""; dibujarLogin(); },
    tecla(k){ if (k === "borrar") pinBuf = pinBuf.slice(0, -1); else if (k === "ok") return probarPin(); else if (pinBuf.length < 8) pinBuf += k; dibujarLogin(); },
  };
  document.addEventListener("keydown", e => { const box = document.getElementById("login"); if (!box || box.hidden || !pinDe) return;
    if (/^\d$/.test(e.key)) LOGIN.tecla(e.key); else if (e.key === "Backspace") LOGIN.tecla("borrar"); else if (e.key === "Enter") LOGIN.tecla("ok"); else if (e.key === "Escape") LOGIN.volver(); });
  window.salirSistema = async function(){ try { await enviar(); const s = await subActual(); if (s) await api("push_baja", { endpoint: s.endpoint }); await api("salir", {}); } catch(e) {} location.reload(); };

  async function entrar(u){
    usuario = u; cargado = false; estado("Cargando datos…");
    let r; try { r = await api("estado"); } catch (e) { if (e.status === 401) return mostrarLogin(); estado("No se pudo cargar: " + e.message, true); return; }
    usuario = r.usuario;
    if (r.vacio && esAdminSrv()) { snap = {}; COLS.forEach(c => { S[c] = S[c] || []; snap[c] = new Map(); }); AJ.forEach(k => snapAj[k] = undefined); }
    else cargarDatos(r.datos, r.ajustes, COLS);
    cursor = r.ts; hoyCarga = ymd(new Date()); cargado = true;
    S.user = usuario.id; S.filtroPro = (typeof atiende==="function" ? atiende() : rolActual() === "profesional") ? usuario.id : "todas"; S.view = PERMISOS[rolActual()][0];
    if (location.hash === "#reservar") S.view = "turnero";
    document.body.classList.remove("cargando"); render(); arrancarPoll(); abrirTurnoUrl(); reactivarAvisos();
    if (r.vacio && esAdminSrv()) { await enviar(true); toast("Base de datos inicializada con los datos del salón"); }
  }

  function abrirTurnoUrl(){
    const id = new URLSearchParams(location.search).get("turno"); if (!id) return;
    history.replaceState(null, "", location.pathname);
    const t = S.turnos.find(x => x.id === id); if (!t) return;
    S.semana = lunes(t.fecha); if (puede("turnos")) go("turnos"); setTimeout(() => verTurno(id), 50);
  }
  navigator.serviceWorker && navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.turno && usuario) { const t = S.turnos.find(x => x.id === e.data.turno); if (t) { traer().then(() => { S.semana = lunes(t.fecha); go("turnos"); verTurno(t.id); }); } else traer(); } });

  /* WhatsApp con la clienta para el equipo: el número lo pone el servidor, no se muestra en la pantalla */
  document.addEventListener("click", async e => {
    const a = e.target.closest && e.target.closest('a[href^="/api/?a=wa"]'); if (!a) return;
    e.preventDefault(); const w = window.open("about:blank", "_blank");
    try { const r = await api("wa", null, a.getAttribute("href").replace("/api/?a=wa", "")); if (w) w.location.href = r.url; else location.href = r.url; }
    catch (err) { if (w) w.close(); toast(err.message); }
  }, true);

  /* ---------- avisos en el teléfono (push) ---------- */
  const pushSoportado = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const esApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  async function subActual(){ try { const r = await navigator.serviceWorker.ready; const sub = await r.pushManager.getSubscription(); window._pushEp = sub ? sub.endpoint : null; return sub; } catch (e) { return null; } }
  window.estadoAvisos = async function(){
    if (!pushSoportado()) return esIOS() && !esApp() ? "instalar" : "no";
    if (Notification.permission === "denied") return "bloqueado";
    return (await subActual()) && Notification.permission === "granted" ? "si" : "no-activado";
  };
  window.activarAvisos = async function(){
    try { localStorage.removeItem("ryh-avisos-off"); } catch (e) {}
    if (!pushSoportado()) return toast(esIOS() && !esApp() ? "Primero instalá la app (Compartir → Agregar a inicio) y activalos desde ahí" : "Este navegador no permite avisos");
    try {
      const perm = await Notification.requestPermission(); if (perm !== "granted") { toast("Los avisos quedaron desactivados. Se activan desde los ajustes del teléfono"); return pintarAvisos(); }
      const reg = await navigator.serviceWorker.ready; const { clave } = await api("push_clave");
      const k = Uint8Array.from(atob(clave.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((clave.length + 3) % 4)), c => c.charCodeAt(0));
      // si quedó una suscripción vieja o rota, se borra y se crea de nuevo (un reintento)
      let sub = await reg.pushManager.getSubscription();
      const suscribir = () => reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k });
      if (!sub) { try { sub = await suscribir(); } catch (e1) { const v = await reg.pushManager.getSubscription(); if (v) await v.unsubscribe().catch(() => {}); await new Promise(r => setTimeout(r, 800)); sub = await suscribir(); } }
      window._pushEp = sub.endpoint;
      try { await api("push_alta", { sub: sub.toJSON() }); }
      catch (e2) { await sub.unsubscribe().catch(() => {}); sub = await suscribir(); window._pushEp = sub.endpoint; await api("push_alta", { sub: sub.toJSON() }); }
      try { await api("push_prueba", {}); } catch (e3) {}
      toast("¡Listo! Te va a llegar un aviso de prueba"); pintarAvisos();
    } catch (e) { avisoErrorPush(e); }
  };
  /* explica en palabras simples por qué no se pudieron activar los avisos */
  function avisoErrorPush(e){
    const m = String((e && e.message) || ""), n = e && e.name;
    let txt;
    if (n === "AbortError" || /push service|registration failed|gcm|fcm/i.test(m))
      txt = "Este navegador no tiene el servicio de avisos del teléfono. Abrí el sistema desde Google Chrome (no desde Samsung Internet, Brave o el navegador de Xiaomi/Huawei), instalalo desde ahí y activá la campanita. Si ya es Chrome, revisá que el teléfono tenga los Servicios de Google Play actualizados.";
    else if (n === "NotAllowedError") txt = "Los avisos están bloqueados para CMG. Activalos desde Ajustes del teléfono → Aplicaciones → Chrome (o CMG) → Notificaciones.";
    else if (e && e.status === 401) txt = "Se venció tu sesión. Salí, volvé a entrar con tu PIN y tocá la campanita de nuevo.";
    else if (e && e.status) txt = "El servidor no pudo guardar los avisos (error " + e.status + "). Probá de nuevo en un rato; si sigue, avisale a la administración.";
    else txt = "No se pudieron activar los avisos: " + m;
    alert(txt + "\n\n(Detalle técnico: " + (n ? n + ": " : "") + m + ")"); pintarAvisos();
  }
  window.desactivarAvisos = async function(){ try { localStorage.setItem("ryh-avisos-off", "1"); } catch (e) {} const s = await subActual(); if (s) { try { await api("push_baja", { endpoint: s.endpoint }); } catch (e) {} await s.unsubscribe(); } toast("Avisos desactivados"); pintarAvisos(); };
  async function pintarAvisos(){
    const b = document.getElementById("btn-avisos"); if (!b) return; const e = await estadoAvisos();
    b.hidden = e === "no"; b.classList.toggle("on", e === "si");
    b.title = e === "si" ? "Avisos activados (tocá para desactivar)" : "Activar avisos de reservas";
    b.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>${e === "si" ? "" : '<path d="M3 3l18 18"/>'}</svg>`;
    b.onclick = () => e === "si" ? (confirm("¿Desactivar los avisos en este teléfono?") && desactivarAvisos()) : e === "bloqueado" ? alert("Los avisos están bloqueados para CMG. Activalos desde Ajustes del teléfono → Notificaciones → CMG.") : activarAvisos();
    const banda = document.getElementById("app-aviso");
    if (!banda && esApp() && e === "no-activado") mostrarBandaAvisos();
  }
  function mostrarBandaAvisos(){
    try { if (localStorage.getItem("ryh-avisos-banda") === "no") return; } catch (e) {}
    const d = document.createElement("div"); d.id = "app-aviso"; d.className = "app-aviso";
    d.innerHTML = `<img src="/app/icons/icon-192.png" alt=""><div><b>Activá los avisos</b><small>Te llega una notificación cuando una clienta reserva, cambia o cancela un turno.</small></div><button class="btn sm dark" id="av-si">Activar</button><button class="x" aria-label="Cerrar" id="av-x">×</button>`;
    document.body.appendChild(d);
    document.getElementById("av-si").onclick = () => { d.remove(); activarAvisos(); };
    document.getElementById("av-x").onclick = () => { try { localStorage.setItem("ryh-avisos-banda", "no"); } catch (e) {} d.remove(); };
  }
  window.pintarAvisos = pintarAvisos;
  async function reactivarAvisos(){
    try {
      if (!pushSoportado() || Notification.permission !== "granted") return;
      try { if (localStorage.getItem("ryh-avisos-off") === "1") return; } catch (e) {}
      const reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
      if (!sub) { const { clave } = await api("push_clave"); const k = Uint8Array.from(atob(clave.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((clave.length + 3) % 4)), c => c.charCodeAt(0)); sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); }
      window._pushEp = sub.endpoint; await api("push_alta", { sub: sub.toJSON() }); pintarAvisos();
    } catch (e) {}
  }

  /* ---------- turnero público ---------- */
  async function enviarPub(){
    const ch = diferencias(COLS_PUB).filter(x => !x.borrar);
    if (!ch.length) return;
    try {
      const r = await api("pub_guardar", { cambios: ch.map(x => ({ c: x.c, id: x.id, datos: x.datos })) });
      for (const x of ch) { if (x.c === "turnos" && r.tokens && r.tokens[x.id]) x.datos.token = r.tokens[x.id]; marcar(x.c, x.datos); }
      if (r.errores && r.errores.length) { toast(r.errores[0]); if (TW.mt) await cargarMiTurno(S.turnos.find(t => t.id === TW.mt)?.token); }
    } catch (e) { toast("No se pudo guardar. Revisa tu conexión e intenta de nuevo."); }
  }
  /* "Mis turnos": se guardan en este celular los turnos reservados desde acá, para verlos, cambiarlos o cancelarlos sin buscar nada */
  function guardarTokenTurno(id, token){ try { const l = JSON.parse(localStorage.getItem("ryh-mis-turnos") || "[]").filter(x => x.id !== id); l.unshift({ id, token }); localStorage.setItem("ryh-mis-turnos", JSON.stringify(l.slice(0, 8))); } catch (e) {} }
  async function cargarMisTurnos(){
    let l = []; try { l = JSON.parse(localStorage.getItem("ryh-mis-turnos") || "[]"); } catch (e) {}
    if (!l.length) return;
    const r = await Promise.all(l.map(x => api("pub_turno", null, "&token=" + encodeURIComponent(x.token)).then(d => d.turno).catch(() => null)));
    TW.mis = r.filter(t => t && t.estado !== "cancelado" && t.estado !== "realizado" && t.fecha >= HOY).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    if (TW.paso === "inicio") render();
  }
  /* si recargan /gracias, se vuelve a mostrar el turno recién agendado; si no hay, vuelve al inicio */
  async function abrirGracias(){
    let t = null;
    try { const id = sessionStorage.getItem("ryh-gracias"); const l = JSON.parse(localStorage.getItem("ryh-mis-turnos") || "[]"); const x = id && l.find(y => y.id === id);
      if (x) { const r = await api("pub_turno", null, "&token=" + encodeURIComponent(x.token)); t = r.turno; if (t) { t.token = x.token; if (!S.turnos.some(y => y.id === t.id)) S.turnos.push(t); } }
    } catch (e) { t = null; }
    if (t) { TW.ultimo = t; TW.paso = "listo"; _twPrev = "listo"; document.title = "¡Cita agendada! · Rock Your Hair"; }
    else { try { history.replaceState(null, "", "/" + location.search); } catch (e) {} }
  }
  async function cargarMiTurno(token){
    if (!token) return;
    try { const r = await api("pub_turno", null, "&token=" + encodeURIComponent(token)); const t = r.turno;
      const i = S.turnos.findIndex(x => x.id === t.id); if (i >= 0) S.turnos[i] = t; else S.turnos.push(t); marcar("turnos", t);
      TW.mt = t.id; TW.paso = "miturno"; render(); window.scrollTo(0, 0);
    } catch (e) { toast("No encontramos esa cita."); }
  }
  function overridesPublico(){
    window.salirPublico = function(){}; window.cargarMiTurno = cargarMiTurno;
    /* red de seguridad: si algo falla al dibujar un paso, la clienta nunca ve la pantalla en blanco */
    const renderPub = window.render, vuelta = () => { try { TW.paso = "inicio"; TW.horas = {}; TW.hora = null; renderPub(); window.scrollTo(0, 0); return true; } catch (e) { return false; } };
    window.render = function(){
      try { renderPub(); }
      catch (e) { console.error(e);
        if (vuelta()) { try { toast("Hubo un problema y volvimos al inicio. Prueba de nuevo."); } catch (x) {} return; }
        document.body.classList.remove("cargando"); const m = document.getElementById("main");
        if (m) m.innerHTML = `<div class="pb"><header class="pb-hero"><div class="pb-logo">${typeof LOGO_HTML !== "undefined" ? LOGO_HTML : "Rock Your Hair"}</div><h1>Hubo un problema</h1><p>No pudimos mostrar esta pantalla. Toca el botón para empezar de nuevo, o escríbenos por WhatsApp y te agendamos.</p><a class="pb-wa" href="https://wa.me/${typeof CMG_WA !== "undefined" ? CMG_WA : ""}">Escribir por WhatsApp</a> <button class="pb-cta" onclick="location.reload()">Empezar de nuevo</button></header></div>`; } };
    window.buscarClienta = async function(){
      const d = ($("#tw-q").value || "").replace(/\D/g, ""); if (d.length < 8) return toast("Escribe tu WhatsApp con lada");
      try { const r = await api("pub_buscar", { tel: d });
        if (!r.cliente) { TW.noEncontrada = true; render(); return; }
        const c = r.cliente; c.tel = (typeof telAR === "function" && telAR(d)) || d;
        if (!S.clientes.some(x => x.id === c.id)) { S.clientes.push(c); marcar("clientes", c); }
        for (const t of r.turnos) if (!S.turnos.some(x => x.id === t.id)) { S.turnos.push(t); marcar("turnos", t); }
        TW.prox = r.proximos || []; TW.cli = c.id; TW.noEncontrada = false; S._tv++; render();
      } catch (e) { toast(e.message); }
    };
    window.finReserva = async function(t, n, telF, mail, existe){
      const cli = existe || { id: uid("cl"), nombre: n, tel: telF, email: mail, cumple: TW.dcm ? TW.dcm + "-00" : "", alta: HOY, notas: "", origen: TW.origen || "", acepta: TW.acepta !== false, fotos: [] };
      t.cliente = cli.nombre; t._fotos = (TW.fotosPend || []).map(f => ({ src: f.src, tipo: f.tipo }));
      const btn = document.querySelector(".pb-cta"); if (btn) { btn.disabled = true; btn.textContent = "Reservando…"; }
      let r;
      try { r = await api("pub_guardar", { cambios: [...(existe ? [] : [{ c: "clientes", id: cli.id, datos: cli }]), { c: "turnos", id: t.id, datos: t }] }); }
      catch (e) { if (btn) { btn.disabled = false; btn.textContent = "Confirmar reserva"; } return toast("No se pudo reservar. Revisa tu conexión e intenta de nuevo."); }
      delete t._fotos;
      if (!r.tokens || !r.tokens[t.id]) {
        const motivo = (r.errores && r.errores[0]) || "No se pudo reservar ese horario. Elige otro.", ocupado = /ocup|horario/i.test(motivo);
        if (t.sena && t.sena.comprobante) TW.comp = t.sena.comprobante;   // que no tenga que volver a subir el comprobante
        if (ocupado) { toast(motivo); TW.paso = "armar"; render(); window.scrollTo(0, 0); return; }
        render();
        const e = document.getElementById("err");
        if (e) { const msg = `Hola! Soy ${cli.nombre}. Quise reservar ${nombresServ(t)} para el ${fechaLarga(t.fecha)} a las ${t.hora} h y la página no me dejó confirmar.${t.sena ? " Ya transferí la seña." : ""}`;
          e.innerHTML = `${esc(motivo)}<br><a class="btn wa" style="text-decoration:none;margin-top:8px;display:inline-block" target="_blank" rel="noopener" href="${waLink(CMG_WA, msg)}">Escríbenos por WhatsApp${t.sena ? " (y mándanos el comprobante)" : ""}</a>`; }
        if (e) e.scrollIntoView({ block: "center", behavior: "smooth" });
        return; }
      t.token = r.tokens[t.id]; t.foto = esPelo(t) && !!TW.fotoPelo;
      if (!existe) { S.clientes.push(cli); marcar("clientes", cli); }
      S.turnos.push(t); marcar("turnos", t);
      guardarTokenTurno(t.id, t.token);
      try { window.cmgTrack && cmgTrack("turno_agendado", { valor: t.precio, id: t.id, servicio: nombresServ(t), conSena: !!t.sena, canal: "turnero" }); } catch (e) {}
      TW.ultimo = t; TW.trat = []; TW.pend = null; TW.dn = TW.dt = TW.dm = TW.dtn = TW.dorig = TW.dcm = ""; TW.fotoPelo = null; TW.fotoRef = null; TW.fotosPend = null; TW.paso = "listo";
      render(); window.scrollTo(0, 0);
    };
  }
  async function arrancarPublico(){
    S.user = "publico"; S.view = "turnero"; TW.paso = "inicio";
    const est = new URLSearchParams(location.search).get("estilo"); if (["cuadros","pestanas","pildoras","iconos"].includes(est)) TW.estilo = est;
    overridesPublico();
    try { const r = await api("publico"); usuario = { rol: "publico" };
      COLS.forEach(c => { if (!(c in r.datos)) S[c] = []; });
      cargarDatos(r.datos, r.ajustes || {}, Object.keys(r.datos)); COLS_PUB.forEach(c => { if (!snap[c]) snap[c] = new Map(); S[c] = S[c] || []; });
    } catch (e) {
      document.body.classList.remove("cargando");
      document.getElementById("main").innerHTML = `<div class="pb"><header class="pb-hero"><div class="pb-logo">${typeof LOGO_HTML !== "undefined" ? LOGO_HTML : "Rock Your Hair"}</div><h1>Vuelve a intentar en un rato</h1><p>No pudimos cargar los horarios disponibles. Si es urgente, escríbenos por WhatsApp.</p><a class="pb-wa" href="https://wa.me/${CMG_WA}">Escribir por WhatsApp</a></header></div>`;
      return;
    }
    if (location.pathname.replace(/\/$/, "") === "/gracias") await abrirGracias();
    document.body.classList.remove("cargando"); render();
    const tok = new URLSearchParams(location.search).get("turno"); if (tok) cargarMiTurno(tok); else cargarMisTurnos();
  }

  /* ---------- ajustes al sistema ---------- */
  function overridesSistema(){
    const renderOrig = window.render;
    window.render = function(){ try { if (S.personal && S.personal.some(q => q && q.orden != null)) S.personal.sort((a, b) => (a.orden == null ? 999 : a.orden) - (b.orden == null ? 999 : b.orden)); } catch (e) {} try { renderOrig(); } catch (e) { console.error(e); const m = document.getElementById("main"); if (m) m.innerHTML = '<div class="panel" style="margin:16px"><h2>No se pudo mostrar esta pantalla</h2><p class="muted">Mándale una captura de este mensaje a Nifty Agency:</p><pre style="white-space:pre-wrap;font-size:12px;background:#f4f4f4;padding:10px;border-radius:8px">' + esc(String(e && e.stack || e).slice(0, 700)) + '</pre><button class="btn dark" onclick="location.reload()">Reintentar</button></div>'; } if (!window._migDep && usuario && typeof esAdmin === "function" && esAdmin() && S.servicios.length && window.migrarDepilacion) { window._migDep = true; setTimeout(() => {  }, 1500); } const fab=document.getElementById("fab"); if(fab) fab.hidden = !(usuario && puede("turnos") && ["resumen","turnos","clientes"].includes(S.view));
      const on=document.querySelector("#nav button.on"); if(on && innerWidth<760) on.scrollIntoView({inline:"center",block:"nearest"}); };
    /* tablas como tarjetas en el celular: cada fila lleva el nombre de su columna */
    const tablas = () => document.querySelectorAll("#main table").forEach(t => {
      const ths = [...t.querySelectorAll("thead th")]; if (ths.length < 4 || t.classList.contains("lb-d")) return; t.classList.add("mcards");
      const ls = ths.map(th => th.textContent.trim());
      t.querySelectorAll("tbody tr, tfoot tr").forEach(tr => { let col = 0; [...tr.children].forEach(td => {
        const span = td.colSpan || 1; if (span > 1) { td.classList.add("mfull"); col += span; return; }
        const l = ls[col++] || ""; if (td.dataset.l !== l) td.dataset.l = l;
        if (col === 1 || !l || td.querySelector("button,input,select") || td.textContent.trim().length > 30) td.classList.add("mfull"); }); });
    });
    /* en el celular, las acciones de arriba de cada pantalla van a un menú "•••" (queda a la vista solo la principal) */
    const compactarHead = () => { if (!matchMedia("(max-width:760px)").matches) return;
      document.querySelectorAll("#main .head > .row, #main .head > div > .row").forEach(row => {
        if (row.dataset.mc) return; row.dataset.mc = "1";
        const acc = [...row.children].filter(x => x.matches("button, a")); if (acc.length <= 2) return;
        const prim = acc.find(x => x.classList.contains("dark")), ocultos = acc.filter(x => x !== prim);
        ocultos.forEach(x => x.classList.add("m-oculto"));
        const b = document.createElement("button"); b.className = "btn sm m-mas"; b.textContent = "•••"; b.setAttribute("aria-label", "Más opciones");
        b.onclick = () => { openModal('<h3>Más opciones</h3><div class="m-lista" id="m-acc"></div><div class="mfoot"><button class="btn" onclick="closeModal()">Cerrar</button></div>');
          const box = document.getElementById("m-acc");
          ocultos.forEach(o => { const it = document.createElement("button"); it.className = "m-item"; it.textContent = o.textContent.trim(); it.onclick = () => { closeModal(); o.click(); }; box.appendChild(it); }); };
        row.appendChild(b);
      }); };
    let tTab = null; new MutationObserver(() => { cancelAnimationFrame(tTab); tTab = requestAnimationFrame(() => { tablas(); }); }).observe(document.getElementById("main"), { childList: true, subtree: true });
    let anchoMovil = matchMedia("(max-width:760px)").matches;
    addEventListener("resize", () => { const m = matchMedia("(max-width:760px)").matches; if (m !== anchoMovil) { anchoMovil = m; if (!hayModal()) render(); } });
    window.renderWho = function(){
      const p = S.user === "admin" ? { nombre: "Administración", color: "#555" } : (pro(S.user) || { nombre: "", color: "#555" });
      $("#whoami").innerHTML = `<div class="yo">${avHTML(p, "dav")}<b>${esc(p.nombre)}</b><button class="btn-avisos" id="btn-avisos" hidden aria-label="Avisos"></button><button onclick="salirSistema()">Salir</button></div>`;
      pintarAvisos();
      const df = document.getElementById("df-btns"); if (df) df.innerHTML = esAdmin() ? '<button onclick="exportarDatos()">Exportar copia</button><button onclick="importarDatos()">Importar</button>' : "";
    };
    const guardarOrig = window.guardarPersona;
    window.guardarPersona = function(id){
      const pin = (($("#pe-pin") || {}).value || "").replace(/\D/g, "");
      if (pin && (pin.length < 4 || pin.length > 8)) { $("#err").textContent = "El PIN tiene que tener entre 4 y 8 números."; return; }
      const n = S.personal.length; guardarOrig(id);
      const p = id ? pro(id) : (S.personal.length > n ? S.personal[S.personal.length - 1] : null);
      if (p && pin) { p.pinNuevo = pin; p.tienePin = true; guardarDatosSrv(); toast("PIN guardado para " + p.nombre.split(" ")[0]); }
    };
    const cerrarOrig = window.closeModal;
    window.closeModal = function(){ cerrarOrig(); if (S._pendRender) { S._pendRender = false; setTimeout(() => { if (!hayModal()) render(); }, 0); } };
  }

  /* ---------- fotos más livianas ---------- */
  function subirFotoLiviana(input, destino){
    [...(input.files || [])].forEach(f => {
      const crudo = () => { if (f.size > 8 * 1024 * 1024) return toast("El archivo es muy pesado (máximo 8 MB)."); const r = new FileReader(); r.onload = () => destino(r.result); r.readAsDataURL(f); };
      if (!/^image\/(jpeg|png|webp|heic|heif)/i.test(f.type)) return crudo();
      const url = URL.createObjectURL(f), img = new Image();
      img.onload = () => { const max = 1400, k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); destino(c.toDataURL("image/jpeg", 0.82)); };
      img.onerror = () => { URL.revokeObjectURL(url); crudo(); };
      img.src = url;
    });
  }

  /* ---------- arranque (lo llama app.js) ---------- */
  window.ARRANQUE = function(){
    window.guardarDatos = guardarDatosSrv;
    window.subirFoto = subirFotoLiviana;
    window.pedirBorrar = function(){ toast("Para borrar datos, habla con Nifty Agency."); };
    renderFuentes && renderFuentes();
    if (MODO === "publico") return arrancarPublico();
    overridesSistema();
    window.addEventListener("beforeunload", e => { if (enviando || diferencias(COLS).length) { enviar(); e.preventDefault(); e.returnValue = ""; } });
    mostrarLogin();
  };
})();

/* ---------- app instalable: aviso para agregarla al inicio del teléfono ---------- */
(function(){
  if (window.MODO !== "sistema") return;
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (standalone) return;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), movil = /android|iphone|ipad|ipod/i.test(navigator.userAgent);
  let promptEv = null;
  const visto = () => { try { return localStorage.getItem("ryh-app-aviso") === "no"; } catch (e) { return false; } };
  function mostrar(){
    if (!movil || visto() || document.getElementById("app-aviso")) return;
    const d = document.createElement("div"); d.id = "app-aviso"; d.className = "app-aviso";
    d.innerHTML = `<img src="/app/icons/icon-192.png" alt=""><div><b>Usa Rock Your Hair como app</b><small>${promptEv ? "Se instala en tu teléfono, con su ícono." : ios ? "En Safari tocá <b>Compartir</b> (el cuadrado con la flecha) y después <b>Agregar a inicio</b>." : "Abrí el menú <b>⋮</b> del navegador y tocá <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>."}</small></div>${promptEv ? '<button class="btn sm dark" id="app-inst">Instalar</button>' : ""}<button class="x" aria-label="Cerrar" id="app-x">×</button>`;
    document.body.appendChild(d);
    document.getElementById("app-x").onclick = () => { try { localStorage.setItem("ryh-app-aviso", "no"); } catch (e) {} d.remove(); };
    const b = document.getElementById("app-inst"); if (b) b.onclick = async () => { promptEv.prompt(); const r = await promptEv.userChoice; if (r.outcome === "accepted") d.remove(); };
  }
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); promptEv = e; const v = document.getElementById("app-aviso"); if (v) v.remove(); mostrar(); });
  addEventListener("appinstalled", () => { const v = document.getElementById("app-aviso"); if (v) v.remove(); });
  // se muestra después de entrar al sistema
  const t = setInterval(() => { const l = document.getElementById("login"); if (l && l.hidden && !document.body.classList.contains("cargando")) { clearInterval(t); setTimeout(mostrar, 1500); } }, 1000);
})();
