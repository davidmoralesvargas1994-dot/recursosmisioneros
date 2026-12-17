/* T("La pieza que falta") — square jigsaw card with one missing piece.
   Draws the front, the back and a letter sheet (3 fold-over cards). Units: millimetres for the sheet. */
(function (global) {
  "use strict";
  var T = function (s) { return (window.RMI18N && RMI18N.en) ? RMI18N.t(s) : s; };
  var CORTES = "M30.0 115.0L58.9 115.0C64.8 115.0 51.2 138.8 72.5 140.5C93.8 138.8 80.2 115.0 86.1 115.0L115.0 115.0M115.0 115.0L143.9 115.0C149.8 115.0 136.2 138.8 157.5 140.5C178.8 138.8 165.2 115.0 171.1 115.0L200.0 115.0M200.0 115.0L228.9 115.0C234.8 115.0 221.2 91.2 242.5 89.5C263.8 91.2 250.2 115.0 256.1 115.0L285.0 115.0M285.0 115.0L313.9 115.0C319.9 115.0 306.2 91.2 327.5 89.5C348.8 91.2 335.1 115.0 341.1 115.0L370.0 115.0M30.0 200.0L58.9 200.0C64.8 200.0 51.2 223.8 72.5 225.5C93.8 223.8 80.2 200.0 86.1 200.0L115.0 200.0M115.0 200.0L143.9 200.0C149.8 200.0 136.2 223.8 157.5 225.5C178.8 223.8 165.2 200.0 171.1 200.0L200.0 200.0M200.0 200.0L228.9 200.0C234.8 200.0 221.2 176.2 242.5 174.5C263.8 176.2 250.2 200.0 256.1 200.0L285.0 200.0M285.0 200.0L313.9 200.0C319.9 200.0 306.2 176.2 327.5 174.5C348.8 176.2 335.1 200.0 341.1 200.0L370.0 200.0M30.0 285.0L58.9 285.0C64.8 285.0 51.2 308.8 72.5 310.5C93.8 308.8 80.2 285.0 86.1 285.0L115.0 285.0M115.0 285.0L143.9 285.0C149.8 285.0 136.2 308.8 157.5 310.5C178.8 308.8 165.2 285.0 171.1 285.0L200.0 285.0M200.0 285.0L228.9 285.0C234.8 285.0 221.2 261.2 242.5 259.5C263.8 261.2 250.2 285.0 256.1 285.0L285.0 285.0M285.0 285.0L313.9 285.0C319.9 285.0 306.2 261.2 327.5 259.5C348.8 261.2 335.1 285.0 341.1 285.0L370.0 285.0M115.0 30.0L115.0 58.9C115.0 64.8 91.2 51.2 89.5 72.5C91.2 93.8 115.0 80.2 115.0 86.1L115.0 115.0M200.0 30.0L200.0 58.9C200.0 64.8 223.8 51.2 225.5 72.5C223.8 93.8 200.0 80.2 200.0 86.1L200.0 115.0M285.0 30.0L285.0 58.9C285.0 64.8 308.8 51.2 310.5 72.5C308.8 93.8 285.0 80.2 285.0 86.1L285.0 115.0M115.0 115.0L115.0 143.9C115.0 149.8 138.8 136.2 140.5 157.5C138.8 178.8 115.0 165.2 115.0 171.1L115.0 200.0M200.0 115.0L200.0 143.9C200.0 149.8 176.2 136.2 174.5 157.5C176.2 178.8 200.0 165.2 200.0 171.1L200.0 200.0M285.0 115.0L285.0 143.9C285.0 149.8 308.8 136.2 310.5 157.5C308.8 178.8 285.0 165.2 285.0 171.1L285.0 200.0M115.0 200.0L115.0 228.9C115.0 234.8 138.8 221.2 140.5 242.5C138.8 263.8 115.0 250.2 115.0 256.1L115.0 285.0M200.0 200.0L200.0 228.9C200.0 234.8 223.8 221.2 225.5 242.5C223.8 263.8 200.0 250.2 200.0 256.1L200.0 285.0M285.0 200.0L285.0 228.9C285.0 234.8 308.8 221.2 310.5 242.5C308.8 263.8 285.0 250.2 285.0 256.1L285.0 285.0M115.0 285.0L115.0 313.9C115.0 319.9 91.2 306.2 89.5 327.5C91.2 348.8 115.0 335.1 115.0 341.1L115.0 370.0M200.0 285.0L200.0 313.9C200.0 319.9 223.8 306.2 225.5 327.5C223.8 348.8 200.0 335.1 200.0 341.1L200.0 370.0M285.0 285.0L285.0 313.9C285.0 319.9 261.2 306.2 259.5 327.5C261.2 348.8 285.0 335.1 285.0 341.1L285.0 370.0";
  var BORDE = "M30 30H370V370H30Z";
  var HUECO = "M115 115L143.9 115.0C149.8 115.0 136.2 138.8 157.5 140.5C178.8 138.8 165.2 115.0 171.1 115.0L200.0 115.0L200.0 143.9C200.0 149.8 176.2 136.2 174.5 157.5C176.2 178.8 200.0 165.2 200.0 171.1L200.0 200.0L171.1 200.0C165.2 200.0 178.8 223.8 157.5 225.5C136.2 223.8 149.8 200.0 143.9 200.0L115.0 200.0L115.0 171.1C115.0 165.2 138.8 178.8 140.5 157.5C138.8 136.2 115.0 149.8 115.0 143.9L115.0 115.0Z";   // the missing piece
  var PW = 215.9, PH = 279.4, S = 82;
  var TEMAS = {
    clasico: { cara: "#ffffff", copa: "#b9c1d0", hueco: "#1f47c8", fondo: "#111111", acento: "#F5C518" },
    azul:    { cara: "#16264d", copa: "#4a5f90", hueco: "#F5C518", fondo: "#0d1830", acento: "#F5C518" },
    dorado:  { cara: "#fbf5e2", copa: "#d8c79a", hueco: "#0d1830", fondo: "#0d1830", acento: "#F2C230" }
  };

  var REV = {   // back colours
    azul:   { bg: null, txt: "#ffffff", vrs: "#e9edf7", lbl: "#c9d2e6", url: "#9fb0d0" },
    blanco: { bg: "#ffffff", acc: "#b8860b", txt: "#0d1830", vrs: "#2a3550", lbl: "#4a556b", url: "#6b7488", borde: true },
    crema:  { bg: "#fbf5e2", acc: "#a8760a", txt: "#0d1830", vrs: "#2a3550", lbl: "#5a5f6e", url: "#7a7468", borde: true }
  };
  var MSG = T("Hola, vi la tarjeta «La pieza que falta» y quiero conocer más");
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
  var pc = null;
  function frente(ctx, x, y, s, d) {
    var t = tema(d); pc = pc || { c: new Path2D(CORTES), b: new Path2D(BORDE), h: new Path2D(HUECO) };
    ctx.save(); redondo(ctx, x, y, s, s, 0); ctx.clip();
    ctx.fillStyle = t.cara; ctx.fillRect(x, y, s, s);
    ctx.translate(x, y); ctx.scale(s / 400, s / 400);
    ctx.fillStyle = t.hueco; ctx.fill(pc.h);
    ctx.strokeStyle = t.copa; ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.stroke(pc.c); ctx.stroke(pc.b);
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
    ctx.fillStyle = (R.acc || t.acento); ctx.font = "800 " + 6.6 * u + "px 'QV Sans', sans-serif"; ctx.fillText(T("La pieza que falta"), cx, yy);
    ctx.fillStyle = R.txt; ctx.font = "600 " + 3.9 * u + "px 'QV Sans', sans-serif"; yy += 1.2 * u;
    lineas(ctx, T("Las posesiones y los logros no siempre satisfacen nuestras necesidades espirituales. En Cristo encontramos plenitud."), w).forEach(function (l) { yy += 5 * u; ctx.fillText(l, cx, yy); });
    yy += 3.4 * u; ctx.fillStyle = (R.acc || t.acento); ctx.fillRect(cx - 7 * u, yy, 14 * u, 0.7 * u);
    ctx.fillStyle = R.vrs; ctx.font = "italic 500 " + 4.1 * u + "px 'QV Serif', Georgia, serif"; yy += 1.6 * u;
    lineas(ctx, T("«Y en él estáis cumplidos, el cual es la cabeza de todo principado y potestad»."), w).forEach(function (l) { yy += 5.2 * u; ctx.fillText(l, cx, yy); });
    yy += 5 * u; ctx.fillStyle = (R.acc || t.acento); ctx.font = "700 " + 3.4 * u + "px 'QV Sans', sans-serif"; ctx.fillText(T("COLOSENSES 2:10"), cx, yy);
    ctx.fillStyle = R.txt; ctx.font = "700 " + 3.3 * u + "px 'QV Sans', sans-serif"; yy += 1 * u;
    lineas(ctx, T("Jesús es la pieza que completa tu vida."), w + 10 * u).forEach(function (l) { yy += 4.8 * u; ctx.fillText(l, cx, yy); });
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
  global.PiezaFalta = { CORTES: CORTES, BORDE: BORDE, HUECO: HUECO, cargar: cargar, frente: frente, reverso: reverso, hoja: hoja, imagen: imagen, destino: destino, MSG: MSG, PW: PW, PH: PH };
})(window);
