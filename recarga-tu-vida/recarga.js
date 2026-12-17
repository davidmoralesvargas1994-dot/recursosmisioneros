/* T("Recarga tu vida") — square card: an empty phone battery on the front, a full one on the back.
   Draws the front, the back and a letter sheet (3 fold-over cards). Units: millimetres for the sheet. */
(function (global) {
  "use strict";
  var T = function (s) { return (window.RMI18N && RMI18N.en) ? RMI18N.t(s) : s; };
  var CARGA = 0.12;
  var PW = 215.9, PH = 279.4, S = 82;
  var TEMAS = {
    clasico: { cara: "#f2f4f8", copa: "#1c2333", letra: "#6b7488", fondo: "#0d1830", acento: "#4cc46a" },
    azul:    { cara: "#0d1830", copa: "#26365f", tel: ["#e3e8f1", "#2a3a63", "#9aa3b5"], letra: "#9fb0d0", fondo: "#0d1830", acento: "#4cc46a" },
    dorado:  { cara: "#fbf5e2", copa: "#1c2333", letra: "#a3884a", fondo: "#0d1830", acento: "#F2C230" }
  };

  var REV = {   // back colours
    azul:   { bg: null, txt: "#ffffff", vrs: "#e9edf7", lbl: "#c9d2e6", url: "#9fb0d0" },
    blanco: { bg: "#ffffff", acc: "#b8860b", txt: "#0d1830", vrs: "#2a3550", lbl: "#4a556b", url: "#6b7488", borde: true },
    crema:  { bg: "#fbf5e2", acc: "#a8760a", txt: "#0d1830", vrs: "#2a3550", lbl: "#5a5f6e", url: "#7a7468", borde: true }
  };
  var MSG = T("Hola, recibí la tarjeta «Recarga tu vida» y quiero conocer más");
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
  // phone with a battery icon; nivel 0..1, colour of the charge
  function telefono(ctx, nivel, color, t) {
    var k = (t && t.tel) || ["#1c2333", "#4a5266", "#7d859a"];
    ctx.fillStyle = k[0]; redondo(ctx, 125, 40, 150, 290, 26); ctx.fill();
    ctx.fillStyle = k[1]; redondo(ctx, 137, 66, 126, 236, 8); ctx.fill();
    ctx.fillStyle = k[2]; redondo(ctx, 182, 50, 36, 6, 3); ctx.fill();
    ctx.beginPath(); ctx.arc(200, 316, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 8; redondo(ctx, 152, 157, 86, 52, 9); ctx.stroke();
    ctx.fillStyle = "#ffffff"; redondo(ctx, 240, 172, 10, 22, 3); ctx.fill();
    ctx.fillStyle = color; redondo(ctx, 162, 167, Math.max(8, 66 * nivel), 32, 4); ctx.fill();
  }
  function frente(ctx, x, y, s, d) {
    var t = tema(d);
    ctx.save(); redondo(ctx, x, y, s, s, 0); ctx.clip();
    ctx.fillStyle = t.cara; ctx.fillRect(x, y, s, s);
    ctx.translate(x, y); ctx.scale(s / 400, s / 400);
    telefono(ctx, CARGA, "#e0452b", t);
    ctx.strokeStyle = "#e0452b"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(176, 18); ctx.lineTo(183, 30); ctx.moveTo(200, 12); ctx.lineTo(200, 28); ctx.moveTo(224, 18); ctx.lineTo(217, 30); ctx.stroke();
    ctx.fillStyle = t.cara === "#0d1830" ? "#ffffff" : "#0d1830"; ctx.textAlign = "center";
    ctx.font = "800 27px 'QV Sans', sans-serif"; ctx.fillText(T("¿Sin batería?"), 200, 372);
    ctx.restore();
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
    ctx.fillStyle = (R.acc || t.acento); var tz = 7.2, tt = T("Recarga tu vida"); ctx.font = "800 " + tz * u + "px 'QV Sans', sans-serif";
    while (ctx.measureText(tt).width > s - 48 * u && tz > 5) { tz -= 0.2; ctx.font = "800 " + tz * u + "px 'QV Sans', sans-serif"; }
    ctx.fillText(tt, cx, yy);
    ctx.fillStyle = R.txt; ctx.font = "600 " + 3.9 * u + "px 'QV Sans', sans-serif"; yy += 1.2 * u;
    lineas(ctx, T("Cuando te quedas sin fuerzas, Dios te da nuevas fuerzas."), w).forEach(function (l) { yy += 5 * u; ctx.fillText(l, cx, yy); });
    yy += 3.4 * u; ctx.fillStyle = (R.acc || t.acento); ctx.fillRect(cx - 7 * u, yy, 14 * u, 0.7 * u);
    ctx.fillStyle = R.vrs; ctx.font = "italic 500 " + 4.1 * u + "px 'QV Serif', Georgia, serif"; yy += 1.6 * u;
    lineas(ctx, T("«Mas los que esperan a Jehová tendrán nuevas fuerzas; levantarán las alas como águilas, correrán, y no se cansarán, caminarán, y no se fatigarán»."), w).forEach(function (l) { yy += 5.2 * u; ctx.fillText(l, cx, yy); });
    yy += 5 * u; ctx.fillStyle = (R.acc || t.acento); ctx.font = "700 " + 3.4 * u + "px 'QV Sans', sans-serif"; ctx.fillText(T("ISAÍAS 40:31"), cx, yy);
    ctx.fillStyle = R.txt; ctx.font = "700 " + 3.3 * u + "px 'QV Sans', sans-serif"; yy += 1 * u;
    lineas(ctx, T("Conéctate a Jesús: Él recarga tu vida."), w + 10 * u).forEach(function (l) { yy += 4.8 * u; ctx.fillText(l, cx, yy); });
    ctx.fillStyle = R.txt; ctx.strokeStyle = R.txt; ctx.lineWidth = 0.9 * u; redondo(ctx, x + s - 19 * u, y + 5 * u, 11 * u, 6 * u, 1.2 * u); ctx.stroke();
    ctx.fillRect(x + s - 7.6 * u, y + 6.8 * u, 1.2 * u, 2.4 * u); ctx.fillStyle = (R.acc || t.acento); ctx.fillRect(x + s - 17.6 * u, y + 6.4 * u, 8.2 * u, 3.2 * u);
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
  global.RecargaVida = { telefono: telefono, cargar: cargar, frente: frente, reverso: reverso, hoja: hoja, imagen: imagen, destino: destino, MSG: MSG, PW: PW, PH: PH };
})(window);
