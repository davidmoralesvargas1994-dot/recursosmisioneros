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
    var a = get("rm-avisos") === "1" && Notification.permission === "granted"; sw.setAttribute("aria-checked", a); sw.disabled = busy;
    msg.textContent = t || (a ? T("Activadas. Te avisaremos cuando haya material nuevo.", "On. We will let you know when there is new material.") : T("Desactivadas. Tú decides: puedes cambiarlo cuando quieras.", "Off. It is up to you: you can change it at any time."));
  }
  function blocked() { return T("Están bloqueadas en tu teléfono. Abre Ajustes → Aplicaciones → Recursos Misioneros (o Chrome) → Notificaciones y permítelas.", "They are blocked on your phone. Open Settings → Apps → Recursos Misioneros (or Chrome) → Notifications and allow them."); }
  function tap() {
    if (busy) return; busy = true;
    if (sw.getAttribute("aria-checked") === "true") { draw(T("Desactivando…", "Turning off…")); off().then(function () { busy = false; draw(); }, function () { busy = false; draw(T("No se pudo cambiar. Intenta de nuevo.", "Could not change it. Try again.")); }); return; }
    draw(T("Activando…", "Turning on…"));
    Promise.resolve(Notification.permission === "default" ? new Promise(function (y) { var p = Notification.requestPermission(y); if (p) p.then(y); }) : Notification.permission).then(function (p) {
      if (p === "denied") throw new Error("no"); if (p !== "granted") throw new Error("later"); return on();
    }).then(function () { busy = false; draw(); }, function (e) { busy = false; draw(e.message === "no" ? blocked() : e.message === "later" ? "" : T("No se pudo activar. Revisa tu conexión a internet e intenta de nuevo.", "Could not turn it on. Check your internet connection and try again.")); });
  }
  function build() {
    var at = document.querySelector("[data-avisos]"); if (!at) return;
    var st = document.createElement("style");
    st.textContent = ".rmav-w{background:#fff;padding:22px 16px 4px}.rmav{box-sizing:border-box;display:grid;grid-template-columns:auto 1fr auto;gap:4px 14px;align-items:center;max-width:720px;margin:0 auto;padding:16px 18px;border-radius:20px;background:#fff;border:1.5px solid #ecd27f;box-shadow:0 18px 36px -24px rgba(13,24,48,.5);font-family:Outfit,system-ui,sans-serif;color:#0d1830;text-align:left}" +
      ".rmav svg{width:44px;height:44px;padding:10px;border-radius:14px;background:#0f182e;color:#F5C518}.rmav b{font-size:17px;line-height:1.25;font-weight:700}.rmav p{grid-column:1/-1;margin:6px 0 0;font-size:14.5px;line-height:1.4;color:#56607a}" +
      ".rmav button{position:relative;width:58px;height:44px;border:0;background:none;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}.rmav button:before{content:'';position:absolute;left:0;top:6px;width:58px;height:32px;border-radius:99px;background:#8a93a6;transition:background .2s}.rmav button:after{content:'';position:absolute;left:4px;top:10px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.35);transition:left .2s}" +
      ".rmav button[aria-checked=true]:before{background:#1f8a4c}.rmav button[aria-checked=true]:after{left:30px}.rmav button:focus-visible{outline:3px solid #2b4c9b;outline-offset:3px;border-radius:12px}.rmav button:disabled{opacity:.6}@media (prefers-reduced-motion:reduce){.rmav button:before,.rmav button:after{transition:none}}";
    document.head.appendChild(st);
    var d = document.createElement("section"); d.className = "rmav"; d.setAttribute("data-no-i18n", ""); d.setAttribute("aria-labelledby", "rmav-t");
    d.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a2 2 0 0 0 3.4 0"/></svg><b id="rmav-t">' + T("Avísame cuando haya material nuevo", "Tell me when there is new material") + '</b><button type="button" role="switch" aria-labelledby="rmav-t" aria-describedby="rmav-m"></button><p id="rmav-m" role="status"></p>';
    var w = document.createElement("div"); w.className = "rmav-w"; w.appendChild(d); at.replaceWith(w); sw = d.querySelector("button"); msg = d.querySelector("p"); sw.onclick = tap;
    draw(Notification.permission === "denied" && get("rm-avisos") === "1" ? blocked() : ""); document.addEventListener("visibilitychange", function () { if (!document.hidden && !busy) draw(); });
  }
  if (!ok) return;
  function go() {
    build();
    // Keep the address and the language up to date (the phone may renew it)
    if (get("rm-avisos") === "1" && Notification.permission === "granted") { var t = get("rm-avisos-t") || ""; if (t.slice(0, 2) !== IDI || Date.now() - (+t.slice(2) || 0) > 7 * 864e5) on().catch(function () {}); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
})();
