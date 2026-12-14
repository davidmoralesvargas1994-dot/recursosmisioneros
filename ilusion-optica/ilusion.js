/* Optical-illusion cards (Jastrow): two identical arc-shaped cards that look different in size.
   Draws a letter-size sheet (front and mirrored back) on a canvas. Units: millimetres. */
(function (global) {
  "use strict";
  var PW = 215.9, PH = 279.4, R = 125, r = 72, D = 20 * Math.PI / 180;
  var PARES = {
    azul:   ["#0b2350", "#c94a0a"],
    morado: ["#4b1f7a", "#1d7a4a"],
    negro:  ["#151515", "#b3261e"]
  };
  var VERSOS = [
    { t: "Yo soy el camino, y la verdad, y la vida: nadie viene al Padre, sino por mí.", r: "Juan 14:6" },
    { t: "Y conoceréis la verdad, y la verdad os libertará.", r: "Juan 8:32" },
    { t: "No mirando nosotros a las cosas que se ven, sino a las que no se ven.", r: "2 Corintios 4:18" },
    { t: "No juzguéis según lo que parece, mas juzgad justo juicio.", r: "Juan 7:24" },
    { t: "Hay camino que al hombre parece derecho; empero su fin son caminos de muerte.", r: "Proverbios 14:12" }
  ];
  // centres of curvature of the four cards on the front page
  var CX = [172, 237], CY = [82, 212];
  var base = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, "");
  var listas = null;
  function cargar() {
    if (listas) return listas;
    listas = Promise.all([["500", "montserrat-latin-500-normal"], ["700", "montserrat-latin-700-normal"], ["800", "montserrat-latin-800-normal"]].map(function (x) {
      var f = new FontFace("IO Sans", "url(" + base + "fuentes/" + x[1] + ".woff2)", { weight: x[0] });
      return f.load().then(function (y) { document.fonts.add(y); }).catch(function () {});
    }));
    return listas;
  }
  // arc card with its centre of curvature at (cx, cy); dir 1 = card on the left of the centre, -1 = mirrored
  function forma(ctx, cx, cy, dir) {
    var a0 = dir > 0 ? Math.PI : 0;
    ctx.beginPath();
    if (dir > 0) { ctx.arc(cx, cy, R, a0 + D, a0 - D, true); ctx.arc(cx, cy, r, a0 - D, a0 + D, false); }
    else { ctx.arc(cx, cy, R, a0 - D, a0 + D, false); ctx.arc(cx, cy, r, a0 + D, a0 - D, true); }
    ctx.closePath();
  }
  function relleno(ctx, color) {
    ctx.fillStyle = color; ctx.fill();
    ctx.lineJoin = "round"; ctx.lineWidth = 3; ctx.strokeStyle = color; ctx.stroke();
  }
  function lineas(ctx, t, max) {
    var out = [], l = "";
    t.split(/\s+/).forEach(function (p) { var pr = l ? l + " " + p : p; if (ctx.measureText(pr).width > max && l) { out.push(l); l = p; } else l = pr; });
    if (l) out.push(l); return out;
  }
  function solo(n) { return (n || "").replace(/[^\d]/g, ""); }
  function qr(ctx, x, y, s, texto) {
    var q = qrcode(0, "M"); q.addData(texto); q.make();
    var n = q.getModuleCount(), m = s / (n + 2);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y, s, s); ctx.fillStyle = "#111111";
    for (var i = 0; i < n; i++) for (var k = 0; k < n; k++) if (q.isDark(i, k)) ctx.fillRect(x + (k + 1) * m, y + (i + 1) * m, m + 0.03, m + 0.03);
  }
  function reverso(ctx, x, y, datos) {   // text of the back of one card, centred at (x, y)
    var v = VERSOS[datos.verso || 0] || VERSOS[0], w = 40, n = solo(datos.tel);
    var conQR = datos.qr !== false && datos.qrwa && n.length >= 7;
    var bloques = [];
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillStyle = "#ffffff";
    ctx.font = "800 5.4px 'IO Sans', sans-serif"; bloques.push({ f: ctx.font, l: ["¡Son iguales!"], lh: 6 });
    ctx.font = "700 3.3px 'IO Sans', sans-serif"; bloques.push({ f: ctx.font, l: lineas(ctx, "Lo que ves no siempre es la verdad.", w), lh: 4 });
    ctx.font = "500 3px 'IO Sans', sans-serif"; bloques.push({ f: ctx.font, l: lineas(ctx, "«" + v.t + "»", w), lh: 3.7, gap: 2 });
    ctx.font = "800 2.8px 'IO Sans', sans-serif"; bloques.push({ f: ctx.font, l: [v.r.toUpperCase() + " · RVR 1909"], lh: 3.6 });
    var nom = (datos.nombre || "").trim(), tel = (datos.tel || "").trim();
    if (nom || tel) { ctx.font = "700 3.1px 'IO Sans', sans-serif"; var c = []; if (nom) c.push(nom); if (tel) c.push(tel); bloques.push({ f: ctx.font, l: c, lh: 3.8, gap: 2 }); }
    var alto = 0; bloques.forEach(function (b) { alto += (b.gap || 1) + b.l.length * b.lh; });
    var qs = conQR ? 17 : 0; alto += qs ? qs + 2 : 0;
    var yy = y - alto / 2;
    bloques.forEach(function (b) { yy += (b.gap || 1); ctx.font = b.f; b.l.forEach(function (l) { yy += b.lh; ctx.fillText(l, x, yy - 0.8); }); });
    if (conQR) qr(ctx, x - qs / 2, yy + 2, qs, "https://wa.me/" + n);
  }
  // one sheet: one pair (front) on top and its back below
  function pagina(canvas, lado, datos, k) {
    canvas.width = Math.round(PW * k); canvas.height = Math.round(PH * k);
    var ctx = canvas.getContext("2d"), par = PARES[datos.color] || PARES.azul;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.scale(k, k);
    function etiqueta(t, y) {
      ctx.fillStyle = "#8a90a0"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      ctx.font = "700 3.4px 'IO Sans', sans-serif"; ctx.fillText(t, PW / 2, y);
    }
    etiqueta("FRENTE", 22);
    CX.forEach(function (cx, i) { forma(ctx, cx, CY[0], 1); relleno(ctx, par[i]); });
    etiqueta("REVERSO", 152);
    CX.forEach(function (cx, i) { var mx = PW - cx; forma(ctx, mx, CY[1], -1); relleno(ctx, par[i]); reverso(ctx, mx + (R + r) / 2, CY[1], datos); });
    ctx.fillStyle = "#8a90a0"; ctx.font = "500 3px 'IO Sans', sans-serif";
    ctx.fillText("Recorta cada tarjeta por su borde · recursosmisioneros.org", PW / 2, PH - 8);
    ctx.restore();
  }
  global.Ilusion = { PW: PW, PH: PH, PARES: PARES, VERSOS: VERSOS, cargar: cargar, pagina: pagina };
})(window);
