/* "Encuentra el camino" — square maze card with one way out.
   Draws the front, the back and a letter sheet (3 fold-over cards). Units: millimetres for the sheet. */
(function (global) {
  "use strict";
  var MUROS = "M72 40H360V360M328 360H40V40M72 40V72M72 72H104M136 72H168M200 72H232M264 40V72M232 72H264M296 72H328M40 104H72M104 72V104M136 72V104M168 72V104M168 104H200M232 72V104M296 72V104M264 104H296M328 104H360M104 104V136M72 136H104M104 136H136M168 104V136M200 104V136M200 136H232M264 104V136M232 136H264M296 104V136M296 136H328M40 168H72M72 168H104M136 136V168M136 168H168M168 168H200M200 168H232M232 168H264M328 136V168M296 168H328M72 168V200M136 168V200M104 200H136M168 200H200M200 200H232M232 200H264M296 168V200M264 200H296M104 200V232M72 232H104M104 232H136M136 232H168M200 200V232M168 232H200M232 232H264M264 232H296M328 200V232M296 232H328M40 264H72M72 264H104M136 232V264M168 264H200M232 232V264M200 264H232M264 264H296M328 232V264M104 264V296M136 264V296M136 296H168M168 296H200M232 264V296M296 264V296M328 264V296M296 296H328M72 296V328M104 296V328M104 328H136M136 328H168M168 328H200M232 296V328M200 328H232M264 296V328M264 328H296M296 328H328M328 328H360M72 328V360";   // maze walls in a 400×400 box
  var CAMINO = "M56.0 16L56.0 56.0L56.0 88.0L88.0 88.0L88.0 120.0L56.0 120.0L56.0 152.0L88.0 152.0L120.0 152.0L120.0 184.0L88.0 184.0L88.0 216.0L56.0 216.0L56.0 248.0L88.0 248.0L120.0 248.0L120.0 280.0L120.0 312.0L152.0 312.0L184.0 312.0L216.0 312.0L216.0 280.0L184.0 280.0L152.0 280.0L152.0 248.0L184.0 248.0L216.0 248.0L216.0 216.0L248.0 216.0L280.0 216.0L312.0 216.0L312.0 184.0L344.0 184.0L344.0 216.0L344.0 248.0L344.0 280.0L344.0 312.0L312.0 312.0L280.0 312.0L280.0 280.0L248.0 280.0L248.0 312.0L248.0 344.0L280.0 344.0L312.0 344.0L344.0 344.0L344.0 384";  // the only way through
  var PW = 215.9, PH = 279.4, S = 82;
  var TEMAS = {
    clasico: { cara: "#ffffff", copa: "#111111", letra: "#8a93a6", fondo: "#111111", acento: "#F5C518" },
    azul:    { cara: "#0d1830", copa: "#ffffff", letra: "#9fb0d0", fondo: "#0d1830", acento: "#F5C518" },
    dorado:  { cara: "#fbf5e2", copa: "#0d1830", letra: "#a3884a", fondo: "#0d1830", acento: "#F2C230" }
  };
  var REV = {   // back colours
    azul:   { bg: null, txt: "#ffffff", vrs: "#e9edf7", lbl: "#c9d2e6", url: "#9fb0d0" },
    blanco: { bg: "#ffffff", acc: "#b8860b", txt: "#0d1830", vrs: "#2a3550", lbl: "#4a556b", url: "#6b7488", borde: true },
    crema:  { bg: "#fbf5e2", acc: "#a8760a", txt: "#0d1830", vrs: "#2a3550", lbl: "#5a5f6e", url: "#7a7468", borde: true }
  };
  var MSG = "Hola, vi la tarjeta «Encuentra el camino» y quiero conocer más";
  var base = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, "");
  var listas = null;
  function cargar() {
    if (listas) return listas;
    var f = [["500", "montserrat-latin-500-normal", "normal", "QV Sans"], ["700", "montserrat-latin-700-normal", "normal", "QV Sans"],
             ["800", "montserrat-latin-800-normal", "normal", "QV Sans"], ["500", "playfair-display-latin-500-italic", "italic", "QV Serif"]];
    listas = Promise.all(f.map(function (x) {
      var ff = new FontFace(x[3], "url(" + base + "fuentes/" + x[1] + ".woff2)", { weight: x[0], style: x[2] });
      return ff.load().then(function (y) { document.fonts.add(y); }).catch(function () {});
    }));
    return listas;
  }
  function tema(d) { return TEMAS[d && d.color] || TEMAS.clasico; }
  function redondo(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  var muros = null;
  function frente(ctx, x, y, s, d) {
    var t = tema(d); muros = muros || new Path2D(MUROS);
    ctx.save(); redondo(ctx, x, y, s, s, s * 0.085); ctx.clip();
    ctx.fillStyle = t.cara; ctx.fillRect(x, y, s, s);
    ctx.translate(x, y); ctx.scale(s / 400, s / 400);
    ctx.strokeStyle = t.copa; ctx.lineWidth = 7; ctx.lineCap = "square"; ctx.stroke(muros);
    ctx.fillStyle = t.letra; ctx.font = "800 13px 'QV Sans', sans-serif"; ctx.textAlign = "center";
    ctx.fillText("ENTRADA", 56, 28); ctx.fillText("SALIDA", 344, 384);
    ctx.restore();
    if (t.cara === "#ffffff") { ctx.save(); redondo(ctx, x, y, s, s, s * 0.085); ctx.strokeStyle = "#c9cfdb"; ctx.lineWidth = s * 0.004; ctx.stroke(); ctx.restore(); }
  }
  function lineas(ctx, txt, max) {
    var out = [], l = "";
    txt.split(/\s+/).forEach(function (p) { var pr = l ? l + " " + p : p; if (ctx.measureText(pr).width > max && l) { out.push(l); l = p; } else l = pr; });
    if (l) out.push(l); return out;
  }
  function digitos(n) { return (n || "").replace(/\D/g, ""); }
  function destino(d) {
    var n = digitos(d.tel);
    if (n.length >= 7) return "https://wa.me/" + n + "?text=" + encodeURIComponent((d.msg || "").trim() || MSG);
    return "https://www.recursosmisioneros.org/";
  }
  function qr(ctx, x, y, s, texto) {
    var q = qrcode(0, "M"); q.addData(unescape(encodeURIComponent(texto))); q.make();
    var n = q.getModuleCount(), m = s / (n + 2);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y, s, s); ctx.fillStyle = "#0d1830";
    for (var i = 0; i < n; i++) for (var k = 0; k < n; k++) if (q.isDark(i, k)) ctx.fillRect(x + (k + 1) * m, y + (i + 1) * m, m * 1.02, m * 1.02);
  }
  function reverso(ctx, x, y, s, d) {
    var t = tema(d), R = REV[d.rev] || REV.azul, u = s / 100, p = 9 * u, w = s - 2 * p;
    ctx.save(); redondo(ctx, x, y, s, s, s * 0.085); ctx.fillStyle = R.bg || t.fondo; ctx.fill(); if (R.borde) { ctx.strokeStyle = "#c9cfdb"; ctx.lineWidth = s * 0.004; ctx.stroke(); } ctx.clip();
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    var cx = x + s / 2, yy = y + p + 6.4 * u;
    ctx.fillStyle = (R.acc || t.acento); ctx.font = "800 " + 6.1 * u + "px 'QV Sans', sans-serif"; ctx.fillText("Encuentra el camino", cx, yy);
    ctx.fillStyle = R.txt; ctx.font = "600 " + 3.9 * u + "px 'QV Sans', sans-serif"; yy += 1.2 * u;
    lineas(ctx, "En la vida encontramos muchos caminos, pero Jesús nos muestra el camino al Padre.", w).forEach(function (l) { yy += 5 * u; ctx.fillText(l, cx, yy); });
    yy += 3.4 * u; ctx.fillStyle = (R.acc || t.acento); ctx.fillRect(cx - 7 * u, yy, 14 * u, 0.7 * u);
    ctx.fillStyle = R.vrs; ctx.font = "italic 500 " + 4.1 * u + "px 'QV Serif', Georgia, serif"; yy += 1.6 * u;
    lineas(ctx, "«Yo soy el camino, y la verdad, y la vida: nadie viene al Padre, sino por mí».", w).forEach(function (l) { yy += 5.2 * u; ctx.fillText(l, cx, yy); });
    yy += 5 * u; ctx.fillStyle = (R.acc || t.acento); ctx.font = "700 " + 3.4 * u + "px 'QV Sans', sans-serif"; ctx.fillText("JUAN 14:6", cx, yy);
    ctx.fillStyle = R.txt; ctx.font = "700 " + 3.3 * u + "px 'QV Sans', sans-serif"; yy += 1 * u;
    lineas(ctx, "Jesús es el camino que te lleva a casa.", w + 10 * u).forEach(function (l) { yy += 4.8 * u; ctx.fillText(l, cx, yy); });
    var conQR = false;
    var nom = (d.nombre || "").trim(), tel = (d.tel || "").trim(), q = 19 * u, by = y + s - 6.5 * u - q;
    if (digitos(tel).length >= 7) {
      qr(ctx, x + p, by, q, destino(d));
      ctx.textAlign = "left"; var tx = x + p + q + 4 * u, ty = by + 4.6 * u;
      ctx.fillStyle = R.lbl; ctx.font = "500 " + 2.8 * u + "px 'QV Sans', sans-serif"; ctx.fillText("Escanea el código para contactarnos", tx, ty);
      ctx.fillStyle = R.txt; ctx.font = "700 " + 3.8 * u + "px 'QV Sans', sans-serif";
      if (nom) { ty += 5.6 * u; ctx.fillText(nom, tx, ty); }
      ty += 5.2 * u; ctx.fillText(tel, tx, ty);
      ty += 4.4 * u; ctx.fillStyle = R.url; ctx.font = "600 " + 2.6 * u + "px 'QV Sans', sans-serif"; ctx.fillText("www.RecursosMisioneros.org", tx, ty); conQR = true;
    } else {
      ctx.fillStyle = R.lbl; ctx.font = "500 " + 3.2 * u + "px 'QV Sans', sans-serif";
      var c = nom ? ["Contáctanos para aprender más:", nom + (tel ? " · " + tel : "")] : [];
      c.forEach(function (l, i) { if (i) { ctx.fillStyle = R.txt; ctx.font = "700 " + 3.8 * u + "px 'QV Sans', sans-serif"; } ctx.fillText(l, cx, y + s - 9 * u - (c.length - 1 - i) * 5.4 * u); });
    }
    ctx.textAlign = "center"; ctx.fillStyle = R.url; ctx.font = "600 " + 2.7 * u + "px 'QV Sans', sans-serif"; if (!conQR) ctx.fillText("www.RecursosMisioneros.org", cx, y + s - 3 * u);
    ctx.restore();
  }
  // letter sheet: 3 rows, each a front and its back side by side; cut around the row and fold on the dashed line
  function hoja(canvas, d, k) {
    canvas.width = Math.round(PW * k); canvas.height = Math.round(PH * k);
    var ctx = canvas.getContext("2d"); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.scale(k, k);
    var g = 9, x0 = (PW - 2 * S) / 2, y0 = (PH - 3 * S - 2 * g) / 2;
    for (var i = 0; i < 3; i++) {
      var y = y0 + i * (S + g);
      frente(ctx, x0, y, S, d); reverso(ctx, x0 + S, y, S, d);
      ctx.strokeStyle = "#9aa3b5"; ctx.lineWidth = 0.25; ctx.setLineDash([1.2, 1.2]);
      ctx.beginPath(); ctx.moveTo(x0 + S, y - 3); ctx.lineTo(x0 + S, y - 0.8); ctx.moveTo(x0 + S, y + S + 0.8); ctx.lineTo(x0 + S, y + S + 3); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = "#6b7488"; ctx.textAlign = "center"; ctx.font = "600 3px 'QV Sans', sans-serif"; ctx.fillText("recursosmisioneros.org · Material misionero gratuito", PW / 2, PH - 4);
    ctx.restore();
  }
  function imagen(canvas, d, lado, px) {
    canvas.width = canvas.height = px; var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, px, px);
    (lado === "reverso" ? reverso : frente)(ctx, 0, 0, px, d);
  }
  global.Laberinto = { MUROS: MUROS, CAMINO: CAMINO, cargar: cargar, frente: frente, reverso: reverso, hoja: hoja, imagen: imagen, destino: destino, MSG: MSG, PW: PW, PH: PH };
})(window);
