/* Rock Your Hair · app instalable. No guarda datos: todo viene siempre del servidor (así nunca se ve información vieja). */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => new Response(
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rock Your Hair</title>' +
    '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#111;color:#fff;font:16px system-ui;text-align:center;padding:24px">' +
    '<div><div style="font:700 28px Oswald,Arial,sans-serif;letter-spacing:.04em;margin-bottom:8px">ROCK <span style=\"color:#D0021B\">your</span> HAIR</div><p>Sin conexión a internet.</p><p style="opacity:.7">Revisa el wifi o los datos y vuelve a intentar.</p>' +
    '<button onclick="location.reload()" style="margin-top:12px;padding:12px 22px;border-radius:999px;border:0;font-weight:600">Reintentar</button></div>',
    { headers: { "Content-Type": "text/html; charset=utf-8" } })));
});

/* avisos: reservas, cambios y cancelaciones online */
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { b: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.t || "Rock Your Hair", {
    body: d.b || "", icon: "/app/icons/icon-192.png", badge: "/app/icons/icon-192.png",
    tag: d.tag || undefined, renotify: !!d.tag, data: { url: d.u || "/sistema/" }
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/sistema/", self.location.origin);
  const turno = url.searchParams.get("turno");
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    const w = ws.find(c => new URL(c.url).pathname.startsWith("/sistema"));
    if (w) { if (turno) w.postMessage({ turno }); return w.focus(); }
    return self.clients.openWindow(url.href);
  }));
});
