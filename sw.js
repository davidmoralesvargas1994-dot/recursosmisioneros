/* Recursos Misioneros — service worker (app instalable).
   - Pages: network first, the saved copy when offline.
   - Songbook (songs, chords, scripts, images): saved at install, works offline.
   - PDFs: saved the first time they are opened, then open offline.
   - PowerPoint, video, zip, stats and contact: always online (too heavy / live data). */
var V = "rm-2027-01-01p";
var CORE = "rm-core-" + V, RUN = "rm-run-" + V, PDF = "rm-pdf", CFG = "rm-cfg";
var PRE = [
  "/", "/cancionero", "/bosquejos", "/articulos", "/cursos",
  "/presentaciones", "/colportaje", "/offline", "/privacidad",
  "/i18n.js", "/avisos.js?v=3", "/img/aviso-icono.png", "/manifest.webmanifest",
  "/cancionero/canciones.js", "/cancionero/canciones-2.js", "/cancionero/cancionero.js", "/cancionero/acordes-sonido.js", "/cancionero/afinador.js", "/visor/visor-pdf.js?v=2", "/cancionero/coros-ppt.js?v=1", "/cancionero/coros-ppt-2.js?v=1", "/cancionero/coros-ppt-ui.js?v=20", "/cancionero/coros-diapos.js?v=1", "/img/coros-logo-oscuro.webp", "/img/coros-logo-claro.webp", "/cancionero/jspdf.umd.min.js",
  "/img/logo-rm.webp", "/img/icon-192.png", "/img/icon-512.png",
  "/img/guitarra-flotante.webp", "/img/cuatro-flotante.webp", "/img/ukelele-flotante.webp", "/img/violin-flotante.webp", "/img/afinador-guitarra.webp?v=2", "/img/afinador-cuatro.webp?v=1", "/img/afinador-ukelele.webp?v=1", "/img/afinador-violin.webp?v=1",
  "/img/cancionero-hero-2.webp", "/img/cancionero-hero-2-m.webp", "/img/cancionero-portada.webp?v=2"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CORE).then(function (c) {
    return Promise.all(PRE.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CORE && k !== RUN && k !== PDF && k !== CFG; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function fromCache(req) { return caches.match(req, { ignoreSearch: true }); }
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  var fonts = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (u.origin !== location.origin && !fonts) return;
  var p = u.pathname.toLowerCase();
  // Always online
  if (/\.(pptx?|mp4|mov|zip|docx?)$/.test(p) || /^\/(api|data|functions)\//.test(p) || /\.php$/.test(p) || p === "/sw.js") return;
  // PDFs: save on first open (exact version), any saved version when offline
  if (/\.pdf$/.test(p)) {
    if (req.headers.has("range")) { e.respondWith(fetch(req).catch(function () { return fromCache(req); })); return; }
    e.respondWith(caches.open(PDF).then(function (c) {
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (r) { if (r.ok && r.status === 200) c.put(req, r.clone()); return r; })
          .catch(function () { return fromCache(req); });
      });
    }));
    return;
  }
  // Admin area: always network, never cached
  if (/^\/admin/.test(p)) return;
  // Pages: network first
  if (req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") > -1) {
    e.respondWith(fetch(req).then(function (r) {
      if (r.ok) { var cp = r.clone(); caches.open(RUN).then(function (c) { c.put(u.pathname === "/" ? "/" : u.pathname, cp); }); }
      return r;
    }).catch(function () {
      // Saved copies use the clean address (/cursos); old links may still say /cursos.html
      var limpia = u.pathname.replace(/index\.html$/, "").replace(/\.html$/, "") || "/";
      return fromCache(req).then(function (hit) { return hit || caches.match(limpia); })
        .then(function (hit) { return hit || caches.match("/offline"); });
    }));
    return;
  }
  // Everything else (scripts, images, fonts): exact saved copy, else network, else any saved version
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return fetch(req).then(function (r) {
      if (r && (r.ok || r.type === "opaque")) { var cp = r.clone(); caches.open(/^\/visor\/pdf\./.test(p) ? PDF : fonts || /^\/(cancionero|img)\//.test(p) || /\.js$/.test(p) ? CORE : RUN).then(function (c) { c.put(req, cp); }); }
      return r;
    }).catch(function () { return fromCache(req); });
  }));
});

/* Optional notifications: the push only says "there is something new"; the text is read from the site */
self.addEventListener("push", function (e) {
  e.waitUntil(Promise.all([
    caches.open(CFG).then(function (c) { return c.match("/idioma"); }).then(function (r) { return r ? r.text() : "es"; }).catch(function () { return "es"; }),
    fetch("/api/avisos?ultimo=1", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
  ]).then(function (x) {
    var en = x[0] === "en", a = x[1].aviso || {};
    return self.registration.showNotification(en ? "New missionary material" : "Nuevo material misionero", {
      body: (en ? a.en : a.es) || (en ? "Open the app to see it." : "Abre la app para verlo."), icon: "/img/icon-192.png", badge: "/img/aviso-icono.png",
      tag: "rm-aviso-" + (a.id || 0), lang: x[0], data: { url: a.url || "/" }
    });
  }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var u = new URL((e.notification.data && e.notification.data.url) || "/", location.origin); if (u.origin !== location.origin) u = new URL("/", location.origin);
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    var c = cs[0]; if (!c || !c.navigate) return self.clients.openWindow(u.href);
    return c.navigate(u.href).then(function (n) { return (n || c).focus(); }).catch(function () { return self.clients.openWindow(u.href); });
  }));
});
self.addEventListener("pushsubscriptionchange", function (e) {
  if (!e.oldSubscription) return;   // the app signs up again by itself the next time it is opened
  e.waitUntil(Promise.all([Promise.resolve(e.newSubscription || self.registration.pushManager.subscribe(e.oldSubscription.options)), caches.open(CFG).then(function (c) { return c.match("/idioma"); }).then(function (r) { return r ? r.text() : "es"; })]).then(function (x) {
    return fetch("/api/avisos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: x[0].endpoint, anterior: e.oldSubscription.endpoint, idioma: x[1] }) });
  }).catch(function () {}));
});
