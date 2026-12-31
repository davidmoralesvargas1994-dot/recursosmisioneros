/* App only: optional notifications when new missionary material is published.
   Off until the person turns the switch on, and it can be turned off at any time. */
(function () {
  if (window.RMAvisos) return; window.RMAvisos = 1;
  var EN = !!(window.RMI18N && window.RMI18N.en), T = function (a, b) { return EN ? b : a; }, IDI = EN ? "en" : "es";
  var ok = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window, busy = false, sw, msg;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function post(o) { return fetch("/api/avisos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(o) }).then(function (r) { if (!r.ok) throw new Error("srv"); }); }
  function bytes(s) { s = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)); var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; }
  function lang() { if (window.caches) caches.open("rm-cfg").then(function (c) { return c.put("/idioma", new Response(IDI)); }).catch(function () {}); }
  function on() {
    return navigator.serviceWorker.ready.then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        return s || fetch("/api/avisos", { cache: "no-store" }).then(function (r) { if (!r.ok) throw new Error("srv"); return r.json(); }).then(function (d) { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(d.clave) }); });
      });
    }).then(function (s) { return post({ endpoint: s.endpoint, idioma: IDI }); }).then(function () { lang(); set("rm-avisos", "1"); set("rm-avisos-t", IDI + Date.now()); });
  }
  function off() {
    return navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) {
      if (!s) return; var e = s.endpoint; return s.unsubscribe().then(function () { return post({ endpoint: e, baja: true }).catch(function () {}); });   // a dead address is removed by the server on the next notice
    }).then(function () { set("rm-avisos", null); });
  }
  function draw(t) {
    var a = get("rm-avisos") === "1" && Notification.permission === "granted"; sw.setAttribute("aria-checked", a); sw.setAttribute("aria-busy", busy);
    clearTimeout(draw.t); msg.textContent = t || ""; msg.hidden = !t; if (t && !busy) draw.t = setTimeout(function () { msg.hidden = true; }, t.length > 90 ? 20000 : 6000);
  }
  function done() { return get("rm-avisos") === "1" ? T("Listo. Te avisaremos cuando haya material nuevo.", "Done. We will let you know when there is new material.") : T("Avisos desactivados. Puedes activarlos cuando quieras.", "Notices are off. You can turn them on at any time."); }
  var IOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function blocked() { return IOS ? T("Están bloqueadas. En tu iPhone abre Ajustes → Notificaciones → Recursos Misioneros y permítelas. Si no aparece ahí, borra el ícono de la app, abre recursosmisioneros.org en Safari y agrégalo otra vez a la pantalla de inicio.", "They are blocked. On your iPhone open Settings → Notifications → Recursos Misioneros and allow them. If it is not listed there, delete the app icon, open recursosmisioneros.org in Safari and add it to the Home Screen again.") : T("Están bloqueadas en tu teléfono. Abre Ajustes → Aplicaciones → Recursos Misioneros (o Chrome) → Notificaciones y permítelas.", "They are blocked on your phone. Open Settings → Apps → Recursos Misioneros (or Chrome) → Notifications and allow them."); }
  function tap() {
    if (busy) return; busy = true;
    if (sw.getAttribute("aria-checked") === "true") { draw(T("Desactivando…", "Turning off…")); off().then(function () { busy = false; draw(done()); }, function () { busy = false; draw(T("No se pudo cambiar. Intenta de nuevo.", "Could not change it. Try again.")); }); return; }
    draw(T("Activando…", "Turning on…"));
    Promise.resolve(Notification.permission === "default" ? new Promise(function (y) { var p = Notification.requestPermission(y); if (p) p.then(y); }) : Notification.permission).then(function (p) {
      if (p === "denied") throw new Error("no"); if (p !== "granted") throw new Error("later"); return on();
    }).then(function () { busy = false; draw(done()); }, function (e) { busy = false; draw(e.message === "no" ? blocked() : e.message === "later" ? "" : T("No se pudo activar. Revisa tu conexión a internet e intenta de nuevo.", "Could not turn it on. Check your internet connection and try again.")); });
  }
  function build() {
    var at = document.querySelector("[data-avisos]"); if (!at) return;
    var st = document.createElement("style");
    st.textContent = ".rmav{display:flex;flex-direction:column;align-items:center;margin:26px auto 0;font-family:Outfit,system-ui,sans-serif;letter-spacing:0}" +
      ".rmav button{display:flex;align-items:center;min-height:48px;padding:0;border:0;background:none;cursor:pointer;color:#fff;font:600 15px/1 Outfit,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}.rmav button>span{display:flex;align-items:center;gap:9px;height:44px;padding:0 10px 0 16px;border-radius:99px;background:#0d1830;border:1.5px solid #F5C518;box-shadow:0 14px 28px -16px rgba(13,24,48,.7)}" +
      ".rmav svg{width:18px;height:18px;color:#F5C518}.rmav i{position:relative;width:42px;height:24px;margin-left:4px;border-radius:99px;background:#7d879c;transition:background .2s}.rmav i:after{content:'';position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#fff;transition:left .2s}.rmav [aria-checked=true] i{background:#22a45d}.rmav [aria-checked=true] i:after{left:21px}.rmav [aria-busy=true] i{opacity:.6}" +
      ".rmav button:focus-visible{outline:0}.rmav button:focus-visible>span{outline:3px solid #2b4c9b;outline-offset:3px}.rmav p{max-width:360px;margin:10px 0 0;color:#33405a;font-size:14.5px;line-height:1.45;text-align:center}.rmav p[hidden]{display:none}@media (prefers-reduced-motion:reduce){.rmav i,.rmav i:after{transition:none}}";
    document.head.appendChild(st);
    var d = document.createElement("div"); d.className = "rmav"; d.setAttribute("data-no-i18n", "");
    d.innerHTML = '<button type="button" role="switch"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a2 2 0 0 0 3.4 0"/></svg>' + T("Avísame de material nuevo", "Tell me about new material") + '<i aria-hidden="true"></i></span></button><p role="status" hidden></p>';
    at.replaceWith(d); sw = d.querySelector("button"); msg = d.querySelector("p"); sw.onclick = tap;
    draw(); document.addEventListener("click", function (e) { if (!busy && !d.contains(e.target)) msg.hidden = true; });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && !busy) draw(); });
  }
  if (!ok) return;
  function go() {
    build();
    // Keep the address and the language up to date (the phone may renew it)
    if (get("rm-avisos") === "1" && Notification.permission === "granted") { var t = get("rm-avisos-t") || ""; if (t.slice(0, 2) !== IDI || Date.now() - (+t.slice(2) || 0) > 7 * 864e5) on().catch(function () {}); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
