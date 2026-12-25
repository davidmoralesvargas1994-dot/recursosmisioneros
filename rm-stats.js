/* Recursos Misioneros — anonymous usage counter (no cookies, nothing personal).
   Counts: each page view with its language, homepage sections that stay on screen
   for 2 seconds, and file downloads. Totals are kept per day and country in Cloudflare. */
(function () {
  "use strict";
  if (navigator.webdriver || /bot|crawl|spider|preview/i.test(navigator.userAgent)) return;
  var cola = [];
  function enviar() {
    if (!cola.length) return;
    var datos = JSON.stringify(cola.splice(0, 20));
    try {
      if (navigator.sendBeacon) navigator.sendBeacon("/api/evento", new Blob([datos], { type: "application/json" }));
      else fetch("/api/evento", { method: "POST", body: datos, headers: { "Content-Type": "application/json" }, keepalive: true });
    } catch (e) { /* ignore */ }
  }
  function contar(t, v) { cola.push({ t: t, v: v }); clearTimeout(contar.reloj); contar.reloj = setTimeout(enviar, 1500); }
  function idioma() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q === "en" || q === "es") return q;
    try { return localStorage.getItem("rm-lang") === "en" ? "en" : "es"; } catch (e) { return "es"; }
  }
  var ruta = location.pathname.replace(/index\.html$/, "").replace(/\.html$/, "").replace(/\/+$/, "") || "/";
  contar("pagina", ruta.slice(0, 80));
  contar("idioma", idioma());
  // Language switched on this page
  var ultimo = idioma();
  setInterval(function () { var ahora = idioma(); if (ahora !== ultimo) { ultimo = ahora; contar("idioma", ahora); } }, 3000);
  // Homepage sections seen for at least 2 seconds (once per visit)
  if ("IntersectionObserver" in window) {
    var vistos = {}, relojes = {};
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        var id = e.target.id;
        if (e.isIntersecting && e.intersectionRatio >= 0.35) {
          if (!vistos[id] && !relojes[id]) relojes[id] = setTimeout(function () { vistos[id] = true; contar("seccion", id); obs.unobserve(e.target); }, 2000);
        } else if (relojes[id]) { clearTimeout(relojes[id]); relojes[id] = null; }
      });
    }, { threshold: [0, 0.35] });
    var iniciar = function () { document.querySelectorAll("main section[id], body > section[id], section[id]").forEach(function (s) { if (/^[a-z0-9-]{2,60}$/.test(s.id)) obs.observe(s); }); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
  }
  // Downloads (PDF, PowerPoint, images marked as download)
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (/\.(pdf|pptx?|zip|docx?)(\?|#|$)/i.test(href) || a.hasAttribute("download") || /descargar=1/.test(href)) {
      var nombre = decodeURIComponent(href.split("?")[0].split("/").pop() || "archivo").toLowerCase().normalize("NFD").replace(/[^a-z0-9._ -]/g, "").slice(0, 80) || "archivo";
      contar("descarga", nombre);
    }
  }, true);
  addEventListener("pagehide", enviar);
})();
