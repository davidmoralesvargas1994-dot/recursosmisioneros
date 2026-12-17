/* T("Encuentra el camino") — square maze card with one way out.
   Draws the front, the back and a letter sheet (3 fold-over cards). Units: millimetres for the sheet. */
(function (global) {
  "use strict";
  var T = function (s) { return (window.RMI18N && RMI18N.en) ? RMI18N.t(s) : s; };
  var MUROS = "M63 40H362V362M339 362H40V40M40 63H63M63 63H86M86 63H109M132 40V63M178 40V63M201 63H224M247 40V63M247 63H270M270 63H293M316 63H339M339 63H362M86 63V86M109 63V86M109 86H132M155 63V86M132 86H155M155 86H178M201 63V86M178 86H201M247 63V86M224 86H247M293 63V86M316 86H339M63 86V109M86 86V109M109 86V109M132 109H155M155 109H178M178 109H201M224 86V109M201 109H224M224 109H247M270 86V109M293 86V109M316 86V109M293 109H316M339 109H362M63 109V132M63 132H86M109 109V132M86 132H109M109 132H132M155 109V132M178 109V132M247 109V132M270 109V132M270 132H293M316 109V132M40 155H63M63 155H86M132 132V155M109 155H132M155 132V155M201 132V155M178 155H201M224 132V155M224 155H247M270 132V155M247 155H270M316 132V155M293 155H316M339 132V155M316 155H339M86 155V178M86 178H109M132 155V178M155 155V178M178 155V178M201 155V178M201 178H224M224 178H247M270 155V178M270 178H293M293 178H316M316 178H339M63 178V201M63 201H86M86 201H109M132 178V201M155 178V201M178 178V201M201 178V201M247 178V201M270 178V201M316 178V201M293 201H316M339 201H362M63 201V224M63 224H86M132 201V224M109 224H132M155 201V224M178 201V224M201 201V224M224 201V224M247 201V224M270 201V224M293 201V224M339 201V224M316 224H339M40 247H63M86 224V247M109 224V247M86 247H109M155 224V247M132 247H155M178 224V247M201 224V247M224 224V247M224 247H247M270 224V247M247 247H270M316 224V247M293 247H316M339 247H362M86 247V270M132 247V270M109 270H132M132 270H155M155 270H178M201 247V270M178 270H201M247 247V270M270 247V270M293 247V270M293 270H316M316 270H339M63 270V293M86 270V293M63 293H86M86 293H109M109 293H132M132 293H155M155 293H178M201 270V293M224 270V293M201 293H224M247 270V293M270 270V293M270 293H293M293 293H316M316 293H339M63 316H86M109 293V316M178 293V316M178 316H201M201 316H224M247 293V316M224 316H247M293 293V316M293 316H316M339 293V316M40 339H63M86 316V339M86 339H109M132 316V339M109 339H132M155 316V339M155 339H178M201 316V339M178 339H201M270 316V339M247 339H270M270 339H293M293 339H316M339 316V339M316 339H339M132 339V362M224 339V362";   // maze walls in a 400×400 box
  var CAMINO = "M51.5 16L51.5 51.5L120.5 51.5L120.5 74.5L143.5 74.5L143.5 51.5L166.5 51.5L166.5 74.5L189.5 74.5L189.5 51.5L235.5 51.5L235.5 74.5L212.5 74.5L212.5 97.5L120.5 97.5L120.5 120.5L143.5 120.5L143.5 235.5L120.5 235.5L120.5 258.5L97.5 258.5L97.5 281.5L189.5 281.5L189.5 304.5L235.5 304.5L235.5 258.5L212.5 258.5L212.5 189.5L235.5 189.5L235.5 235.5L258.5 235.5L258.5 166.5L212.5 166.5L212.5 120.5L235.5 120.5L235.5 143.5L258.5 143.5L258.5 74.5L281.5 74.5L281.5 120.5L304.5 120.5L304.5 143.5L281.5 143.5L281.5 166.5L350.5 166.5L350.5 189.5L327.5 189.5L327.5 212.5L304.5 212.5L304.5 235.5L281.5 235.5L281.5 281.5L350.5 281.5L350.5 386";  // the only way through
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
  var MSG = T("Hola, vi la tarjeta «Encuentra el camino» y quiero conocer más");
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
    ctx.save(); redondo(ctx, x, y, s, s, 0); ctx.clip();
    ctx.fillStyle = t.cara; ctx.fillRect(x, y, s, s);
    ctx.translate(x, y); ctx.scale(s / 400, s / 400);
    ctx.strokeStyle = t.copa; ctx.lineWidth = 5; ctx.lineCap = "square"; ctx.stroke(muros);
    ctx.fillStyle = t.letra; ctx.font = "800 13px 'QV Sans', sans-serif"; ctx.textAlign = "center";
    ctx.fillText(T("ENTRADA"), 56, 28); ctx.fillText(T("SALIDA"), 344, 384);
    ctx.restore();
    if (t.cara === "#ffffff") { ctx.save(); redondo(ctx, x, y, s, s, 0); ctx.strokeStyle = "#c9cfdb"; ctx.lineWidth = s * 0.004; ctx.stroke(); ctx.restore(); }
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
    ctx.save(); redondo(ctx, x, y, s, s, 0); ctx.fillStyle = R.bg || t.fondo; ctx.fill(); if (R.borde) { ctx.strokeStyle = "#c9cfdb"; ctx.lineWidth = s * 0.004; ctx.stroke(); } ctx.clip();
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    var cx = x + s / 2, yy = y + p + 6.4 * u;
    ctx.fillStyle = (R.acc || t.acento); ctx.font = "800 " + 6.1 * u + "px 'QV Sans', sans-serif"; ctx.fillText(T("Encuentra el camino"), cx, yy);
    ctx.fillStyle = R.txt; ctx.font = "600 " + 3.9 * u + "px 'QV Sans', sans-serif"; yy += 1.2 * u;
    lineas(ctx, T("En la vida encontramos muchos caminos, pero Jesús nos muestra el camino al Padre."), w).forEach(function (l) { yy += 5 * u; ctx.fillText(l, cx, yy); });
    yy += 3.4 * u; ctx.fillStyle = (R.acc || t.acento); ctx.fillRect(cx - 7 * u, yy, 14 * u, 0.7 * u);
    ctx.fillStyle = R.vrs; ctx.font = "italic 500 " + 4.1 * u + "px 'QV Serif', Georgia, serif"; yy += 1.6 * u;
    lineas(ctx, T("«Yo soy el camino, y la verdad, y la vida: nadie viene al Padre, sino por mí»."), w).forEach(function (l) { yy += 5.2 * u; ctx.fillText(l, cx, yy); });
    yy += 5 * u; ctx.fillStyle = (R.acc || t.acento); ctx.font = "700 " + 3.4 * u + "px 'QV Sans', sans-serif"; ctx.fillText(T("JUAN 14:6"), cx, yy);
    ctx.fillStyle = R.txt; ctx.font = "700 " + 3.3 * u + "px 'QV Sans', sans-serif"; yy += 1 * u;
    lineas(ctx, T("Jesús es el camino que te lleva a casa."), w + 10 * u).forEach(function (l) { yy += 4.8 * u; ctx.fillText(l, cx, yy); });
    var conQR = false;
    var nom = (d.nombre || "").trim(), tel = (d.tel || "").trim(), q = 19 * u, by = y + s - 6.5 * u - q;
    if (digitos(tel).length >= 7) {
      qr(ctx, x + p, by, q, destino(d));
      ctx.textAlign = "left"; var tx = x + p + q + 4 * u, ty = by + 4.6 * u;
      ctx.fillStyle = R.lbl; ctx.font = "500 " + 2.8 * u + "px 'QV Sans', sans-serif"; ctx.fillText(T("Escanea el código para contactarnos"), tx, ty);
      ctx.fillStyle = R.txt; ctx.font = "700 " + 3.8 * u + "px 'QV Sans', sans-serif";
      if (nom) { ty += 5.6 * u; ctx.fillText(nom, tx, ty); }
      ty += 5.2 * u; ctx.fillText(tel, tx, ty);
      ty += 4.4 * u; ctx.fillStyle = R.url; ctx.font = "600 " + 2.6 * u + "px 'QV Sans', sans-serif"; ctx.fillText(T("www.RecursosMisioneros.org"), tx, ty); conQR = true;
    } else {
      ctx.fillStyle = R.lbl; ctx.font = "500 " + 3.2 * u + "px 'QV Sans', sans-serif";
      var c = nom ? ["Contáctanos para aprender más:", nom + (tel ? " · " + tel : "")] : [];
      c.forEach(function (l, i) { if (i) { ctx.fillStyle = R.txt; ctx.font = "700 " + 3.8 * u + "px 'QV Sans', sans-serif"; } ctx.fillText(l, cx, y + s - 9 * u - (c.length - 1 - i) * 5.4 * u); });
    }
    ctx.textAlign = "center"; ctx.fillStyle = R.url; ctx.font = "600 " + 2.7 * u + "px 'QV Sans', sans-serif"; if (!conQR) ctx.fillText(T("www.RecursosMisioneros.org"), cx, y + s - 3 * u);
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
    ctx.fillStyle = "#6b7488"; ctx.textAlign = "center"; ctx.font = "600 3px 'QV Sans', sans-serif"; ctx.fillText(T("recursosmisioneros.org · Material misionero gratuito"), PW / 2, PH - 4);
    ctx.restore();
  }
  function imagen(canvas, d, lado, px) {
    canvas.width = canvas.height = px; var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, px, px);
    (lado === "reverso" ? reverso : frente)(ctx, 0, 0, px, d);
  }
  global.Laberinto = { MUROS: MUROS, CAMINO: CAMINO, cargar: cargar, frente: frente, reverso: reverso, hoja: hoja, imagen: imagen, destino: destino, MSG: MSG, PW: PW, PH: PH };
})(window);
