/* Rock Your Hair · Medición de conversiones (Nifty Agency)
   Solo corre en el turnero de clientas (MODO "publico"). Los IDs se cargan en el sistema:
   Administración → Configuración → Medición y anuncios (el turnero los pide a /api/?a=medicion).
   - Google Tag Manager, Google Analytics 4, Google Ads y Meta Pixel.
   - Guarda de dónde vino la clienta (utm, fbclid, gclid) durante 30 días: window.cmgAtrib().
   Eventos:
   · turno_agendado → dataLayer + GA4 + conversión de Google Ads + Meta "Schedule" (valor en MXN)
   · whatsapp_click → dataLayer + GA4 + Meta "Contact"
*/
(function(){
  if (window.MODO !== "publico") { window.cmgTrack = function(){}; window.cmgAtrib = function(){ return null; }; return; }
  var CFG = {}, MONEDA = "MXN";
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  function script(src){ var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }

  function iniciar(c){
    CFG = c || {};
    var GTM = (CFG.gtm || "").trim(), GA4 = (CFG.ga4 || "").trim(), ADS = (CFG.ads_id || "").trim(), PIXEL = (CFG.pixel || "").trim();
    if (/^GTM-[A-Z0-9]+$/.test(GTM)) { window.dataLayer.push({"gtm.start": new Date().getTime(), event: "gtm.js"}); script("https://www.googletagmanager.com/gtm.js?id=" + GTM); }
    var ga = /^G-[A-Z0-9]+$/.test(GA4) ? GA4 : "", ads = /^AW-\d+$/.test(ADS) ? ADS : "";
    if (ga || ads) { window.gtag = window.gtag || gtag; script("https://www.googletagmanager.com/gtag/js?id=" + (ga || ads)); gtag("js", new Date()); if (ga) gtag("config", ga); if (ads) gtag("config", ads); }
    if (/^\d{10,20}$/.test(PIXEL)) {
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
      document,'script','https://connect.facebook.net/en_US/fbevents.js');
      fbq("init", PIXEL); fbq("track", "PageView");
    }
  }
  fetch("/api/?a=medicion", {credentials: "same-origin"}).then(function(r){ return r.ok ? r.json() : {}; }).then(iniciar).catch(function(){});

  function meta(ev, datos, id){ if (typeof window.fbq !== "function") return; try { id ? fbq("track", ev, datos, {eventID: id}) : fbq("track", ev, datos); } catch(e){} }

  window.cmgTrack = function(evento, d){
    d = d || {};
    try {
      if (evento === "turno_agendado") {
        var valor = Math.max(0, Math.round(+d.valor || 0));
        window.dataLayer.push({event: "turno_agendado", value: valor, currency: MONEDA, transaction_id: d.id || "", servicio: d.servicio || "", con_sena: !!d.conSena, canal: d.canal || "turnero"});
        if (window.gtag) {
          if (CFG.ga4) gtag("event", "turno_agendado", {value: valor, currency: MONEDA, transaction_id: d.id || "", servicio: d.servicio || "", canal: d.canal || "turnero"});
          if (CFG.ads_id && CFG.ads_label) gtag("event", "conversion", {send_to: CFG.ads_id + "/" + CFG.ads_label, value: valor, currency: MONEDA, transaction_id: d.id || ""});
        }
        meta("Schedule", {value: valor, currency: MONEDA, content_name: d.servicio || ""}, d.id);
      } else if (evento === "whatsapp_click") {
        window.dataLayer.push({event: "whatsapp_click", wa_motivo: d.motivo || "otro"});
        if (window.gtag && CFG.ga4) gtag("event", "whatsapp_click", {wa_motivo: d.motivo || "otro"});
        meta("Contact", {content_name: d.motivo || "otro"});
      }
    } catch(e){}
  };

  /* de dónde vino la clienta: se guarda 30 días; una visita nueva con datos de campaña reemplaza la anterior. No la identifica. */
  var ATR = "ryh_atrib";
  try {
    var u = new URL(location.href), p = u.searchParams, ref = "";
    try { var rh = document.referrer ? new URL(document.referrer).hostname : ""; if (rh && rh !== location.hostname) ref = rh; } catch(e){}
    var nuevo = {src: p.get("utm_source") || "", med: p.get("utm_medium") || "", camp: p.get("utm_campaign") || "",
      fbclid: !!p.get("fbclid"), gclid: !!(p.get("gclid") || p.get("gbraid") || p.get("wbraid")), ref: ref, ts: Date.now()};
    var hay = nuevo.src || nuevo.camp || nuevo.fbclid || nuevo.gclid;
    var prev = null; try { prev = JSON.parse(localStorage.getItem(ATR) || "null"); } catch(e){}
    if (prev && Date.now() - (prev.ts || 0) > 30 * 864e5) prev = null;
    if (hay || (!prev && ref)) localStorage.setItem(ATR, JSON.stringify(nuevo));
  } catch(e){}
  window.cmgAtrib = function(){
    try { var a = JSON.parse(localStorage.getItem(ATR) || "null"); if (!a || Date.now() - (a.ts || 0) > 30 * 864e5) return null;
      return {src: a.src, med: a.med, camp: a.camp, fbclid: a.fbclid, gclid: a.gclid, ref: a.ref}; } catch(e){ return null; }
  };

  /* cualquier link a WhatsApp del turnero cuenta como conversación (se escucha en captura: sirve para botones dibujados después) */
  document.addEventListener("click", function(e){
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null; if (!a) return;
    var href = a.getAttribute("href") || "";
    if (!/(?:wa\.me|api\.whatsapp\.com|web\.whatsapp\.com|whatsapp:)/i.test(href)) return;
    if (CFG.wa && href.indexOf(CFG.wa) === -1) return;
    var txt = (a.textContent || "").toLowerCase();
    window.cmgTrack("whatsapp_click", {motivo: /avisar/.test(txt) ? "aviso_reserva" : /cambiar|cancelar/.test(txt) ? "cambio_cita" : "consulta"});
  }, true);
})();
