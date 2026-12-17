/* T("La llave maestra") — four card designs (three square, one vertical), front and back.
   Draws the front, the back, a phone image and a letter sheet (3 fold-over cards). Units: millimetres for the sheet.
   Every drawing works in a virtual space 400 units wide (400×400 square, 400×646 vertical). */
(function (global) {
  "use strict";
  var T = function (s) { return (window.RMI18N && RMI18N.en) ? RMI18N.t(s) : s; };
  var KEY = "M75 10a65 65 0 1 1 0 130a65 65 0 0 1 0-130zM75 48a27 27 0 1 0 0 54a27 27 0 0 0 0-54zM132 58H330a10 10 0 0 1 10 10v14a10 10 0 0 1-10 10H318v26a8 8 0 0 1-8 8h-12a8 8 0 0 1-8-8V92H272v18a8 8 0 0 1-8 8h-12a8 8 0 0 1-8-8V92H132z";
  var PW = 215.9, PH = 279.4, S = 82, VW = 52, VH = 84, VR = 646, HW = 88, HR = 242;
  var VERSO = T("«Todo lo puedo en Cristo que me fortalece».");
  var DISENOS = {
    dorada:   { nombre: T("Clásica dorada"), vertical: false, rev: { bg: "#fbf5e2", acc: "#a8760a", txt: "#0d1830", lbl: "#5a5f6e", url: "#7a7468", borde: "#e3d9bd" } },
    crema:    { nombre: T("Elegante crema"), vertical: false, rev: { bg: "#0d1830", acc: "#F2C230", txt: "#ffffff", lbl: "#c9d2e6", url: "#9fb0d0" } },
    amarilla: { nombre: T("Moderna amarilla"), vertical: false, rev: { bg: "#ffffff", acc: "#0d1830", txt: "#0d1830", lbl: "#4a556b", url: "#6b7488", borde: "#0d1830" } },
    vertical: { nombre: T("Vertical dorada"), vertical: true, rev: { bg: "#0d1830", acc: "#F2C230", txt: "#ffffff", lbl: "#c9d2e6", url: "#9fb0d0" } },
    plata:    { nombre: T("Llave de plata"), horizontal: true, rev: { bg: "#ececee", acc: "#1d1d1f", txt: "#1d1d1f", lbl: "#55585f", url: "#6b6f78", borde: "#c9cbd1" } }
  };
  var MSG = T("Hola, recibí «La llave maestra» y quiero conocer más");
  var base = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, "");
  var listas = null, foto = null;
  function cargar() {
    if (listas) return listas;
    var f = [["500", "montserrat-latin-500-normal", "normal", "QV Sans"], ["700", "montserrat-latin-700-normal", "normal", "QV Sans"],
             ["800", "montserrat-latin-800-normal", "normal", "QV Sans"], ["500", "playfair-display-latin-500-italic", "italic", "QV Serif"]];
    var fondo = new Promise(function (ok) { foto = new Image(); foto.onload = foto.onerror = function () { ok(); }; foto.src = base + "plata.webp"; });
    listas = Promise.all([fondo].concat(f.map(function (x) {
      var ff = new FontFace(x[3], "url(" + base + "fuentes/" + x[1] + ".woff2)", { weight: x[0], style: x[2] });
      return ff.load().then(function (y) { document.fonts.add(y); }).catch(function () {});
    })));
    return listas;
  }
  function diseno(d) { return DISENOS[d && d.color] || DISENOS.dorada; }
  function esVertical(d) { return !!diseno(d).vertical; }
  function alto(d) { var z = diseno(d); return z.vertical ? VR : z.horizontal ? HR : 400; }
  var llave = null;
  // key path is 360×150; cx,cy = centre, w = width, ang in radians, flip = mirror (teeth up, bow on the right)
  function ponLlave(ctx, cx, cy, w, ang, flip) {
    llave = llave || new Path2D(KEY);
    var k = w / 360;
    ctx.translate(cx, cy); if (ang) ctx.rotate(ang); ctx.scale(k, k);
    if (flip) ctx.scale(-1, -1);
    ctx.translate(-180, -75);
    return k;
  }
  function llaveOro(ctx, cx, cy, w, ang, flip) {
    ctx.save(); var T = ctx.getTransform(), s0 = Math.hypot(T.a, T.b); ponLlave(ctx, cx, cy, w, ang, flip);
    ctx.shadowColor = "rgba(13,24,48,.30)"; ctx.shadowBlur = 12 * s0; ctx.shadowOffsetY = 6 * s0;
    var g = ctx.createLinearGradient(0, 10, 0, 140);
    g.addColorStop(0, "#fff1a8"); g.addColorStop(0.22, "#f7d354"); g.addColorStop(0.5, "#e0a91e"); g.addColorStop(0.72, "#b9800f"); g.addColorStop(1, "#f0c445");
    ctx.fillStyle = g; ctx.fill(llave, "evenodd");
    ctx.shadowColor = "transparent";
    ctx.lineJoin = "round"; ctx.strokeStyle = "#8a5f08"; ctx.lineWidth = 2.2; ctx.stroke(llave);
    ctx.save(); ctx.clip(llave, "evenodd"); ctx.translate(0, 4); ctx.strokeStyle = "rgba(255,250,220,.75)"; ctx.lineWidth = 3; ctx.stroke(llave); ctx.restore();
    ctx.restore();
  }
  function llaveLisa(ctx, cx, cy, w, ang, flip, color, trazo) {
    ctx.save(); ponLlave(ctx, cx, cy, w, ang, flip);
    if (trazo) { ctx.lineJoin = "round"; ctx.strokeStyle = color; ctx.lineWidth = trazo; ctx.stroke(llave); }
    else { ctx.fillStyle = color; ctx.fill(llave, "evenodd"); }
    ctx.restore();
  }
  function lineas(ctx, txt, max) {
    var out = [], l = "";
    txt.split(/\s+/).forEach(function (p) { var pr = l ? l + " " + p : p; if (ctx.measureText(pr).width > max && l) { out.push(l); l = p; } else l = pr; });
    if (l) out.push(l); return out;
  }
  function f(peso, px, serif) { return (serif ? "italic 500 " : peso + " ") + px + "px " + (serif ? "'QV Serif', Georgia, serif" : "'QV Sans', sans-serif"); }
  function espaciado(ctx, txt, x, y, sp) {   // centred text with letter spacing
    var w = 0, i; for (i = 0; i < txt.length; i++) w += ctx.measureText(txt[i]).width + sp; w -= sp;
    var a = ctx.textAlign; ctx.textAlign = "left"; var px = x - w / 2;
    for (i = 0; i < txt.length; i++) { ctx.fillText(txt[i], px, y); px += ctx.measureText(txt[i]).width + sp; }
    ctx.textAlign = a;
  }
  function marco(ctx, x, y, w, h, color) { if (!color) return; ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.strokeRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6); }
  // --- fronts (virtual space) ---
  function frenteDorada(ctx) {
    ctx.fillStyle = "#0d1830"; ctx.fillRect(0, 0, 400, 400);
    ctx.textAlign = "center"; ctx.fillStyle = "#9fb0d0"; ctx.font = f(700, 11); espaciado(ctx, T("¿SABES CUÁL ES?"), 200, 54, 3);
    llaveOro(ctx, 200, 146, 262, 0, false);
    ctx.font = f(800, 40); ctx.fillStyle = "#ffffff"; ctx.fillText(T("LA LLAVE"), 200, 268); ctx.fillStyle = "#F2C230"; ctx.fillText(T("MAESTRA"), 200, 309);
    ctx.fillStyle = "#c9d2e6"; ctx.font = f(500, 14); ctx.fillText(T("La que abre todas las puertas"), 200, 340);
    ctx.fillStyle = "#7f8fb3"; ctx.font = f(700, 9); ctx.fillText(T("recursosmisioneros.org"), 200, 382);
  }
  function frenteCrema(ctx) {
    ctx.fillStyle = "#fbf5e2"; ctx.fillRect(0, 0, 400, 400);
    ctx.fillStyle = "#b8860b"; ctx.fillRect(178, 40, 44, 2.5);
    ctx.textAlign = "center"; ctx.fillStyle = "#0d1830"; ctx.font = f(500, 46, true);
    ctx.fillText(T("La llave"), 200, 100); ctx.fillText(T("maestra"), 200, 146);
    llaveLisa(ctx, 200, 224, 236, 0, false, "#b8860b", 7);
    ctx.fillStyle = "#2a3550"; ctx.font = f(700, 14); ctx.fillText(T("¿Qué puerta de tu vida"), 200, 316); ctx.fillText(T("necesita abrirse hoy?"), 200, 336);
    ctx.fillStyle = "#7a7468"; ctx.font = f(700, 9); ctx.fillText(T("recursosmisioneros.org"), 200, 382);
  }
  function frenteAmarilla(ctx) {
    ctx.fillStyle = "#F5C518"; ctx.fillRect(0, 0, 400, 400);
    llaveLisa(ctx, 290, 286, 300, -0.31, false, "#0d1830");
    ctx.textAlign = "left"; ctx.fillStyle = "#0d1830";
    ctx.font = f(800, 52); ctx.fillText(T("LA LLAVE"), 30, 84); ctx.fillText(T("MAESTRA"), 30, 133);
    ctx.font = f(700, 15); lineas(ctx, T("Hay una llave que abre todas las puertas."), 230).forEach(function (l, i) { ctx.fillText(l, 32, 166 + i * 20); });
    ctx.font = f(700, 9); ctx.fillText(T("recursosmisioneros.org"), 32, 382);
  }
  function frenteVertical(ctx) {
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 400, VR);
    llaveOro(ctx, 200, 128, 330, 0, true);
    ctx.textAlign = "center"; ctx.fillStyle = "#0d1830"; ctx.font = f(800, 56);
    ctx.fillText(T("LA LLAVE"), 200, 286); ctx.fillText(T("MAESTRA"), 200, 344);
    ctx.fillStyle = "#d4a017"; ctx.fillRect(170, 370, 60, 3);
    ctx.fillStyle = "#0d1830"; ctx.font = f(700, 18); ctx.fillText(T("Filipenses 4:13 dice:"), 200, 414);
    ctx.font = f(500, 25, true); lineas(ctx, VERSO, 330).forEach(function (l, i) { ctx.fillText(l, 200, 452 + i * 32); });
    ctx.fillStyle = "#4a556b"; ctx.font = f(700, 14); ctx.fillText(T("Jesús es la llave que abre todas las puertas."), 200, 560);
    ctx.fillStyle = "#6b7488"; ctx.font = f(700, 11); ctx.fillText(T("recursosmisioneros.org"), 200, 620);
  }
  function frentePlata(ctx) {
    ctx.fillStyle = "#e9e9eb"; ctx.fillRect(0, 0, 400, HR);
    if (foto && foto.naturalWidth) ctx.drawImage(foto, 0, 0, 400, HR);
    ctx.textAlign = "left"; ctx.fillStyle = "#1d1d1f"; ctx.font = f(800, 14.5);
    ctx.fillText(T("¿SABES CUÁL ES LA"), 214, 38); ctx.fillText(T("LLAVE MAESTRA?"), 214, 56);
    ctx.font = f(500, 13); var a = T("Todo lo puedo en "), b = T("Cristo"), c = T(" que me"), w1 = ctx.measureText(a).width + ctx.measureText(c).width;
    ctx.font = f(800, 13); w1 += ctx.measureText(b).width; var x = 200 - w1 / 2;
    ctx.font = f(500, 13); ctx.fillText(a, x, 180); x += ctx.measureText(a).width;
    ctx.font = f(800, 13); ctx.fillText(b, x, 180); x += ctx.measureText(b).width;
    ctx.font = f(500, 13); ctx.fillText(c, x, 180);
    ctx.textAlign = "center"; ctx.fillText(T("fortalece - Filipenses 4:13"), 200, 198);
    ctx.fillStyle = "#6b6f78"; ctx.font = f(700, 7.5); ctx.fillText(T("recursosmisioneros.org"), 200, 230);
  }
  var FRENTES = { dorada: frenteDorada, crema: frenteCrema, amarilla: frenteAmarilla, vertical: frenteVertical, plata: frentePlata };
  // --- back (shared, coloured per design) ---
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
  function reversoH(ctx, d) {   // landscape back: message left, contact right
    var R = diseno(d).rev, H = HR;
    ctx.fillStyle = R.bg; ctx.fillRect(0, 0, 400, H);
    ctx.textAlign = "left"; ctx.fillStyle = R.acc; ctx.font = f(800, 20); ctx.fillText(T("Jesús es la llave"), 24, 44);
    ctx.fillStyle = R.txt; ctx.font = f(700, 10.5); var yy = 50;
    lineas(ctx, T("Abre la puerta de la esperanza, del perdón y de una vida nueva."), 200).forEach(function (l) { yy += 14; ctx.fillText(l, 24, yy); });
    yy += 12; ctx.fillStyle = R.acc; ctx.fillRect(24, yy, 40, 2); yy += 4;
    ctx.fillStyle = R.txt; ctx.font = f(500, 14, true);
    lineas(ctx, VERSO, 180).forEach(function (l) { yy += 19; ctx.fillText(l, 24, yy); });
    yy += 17; ctx.fillStyle = R.acc; ctx.font = f(800, 9); ctx.fillText(T("FILIPENSES 4:13"), 24, yy);
    ctx.fillStyle = R.url; ctx.font = f(700, 7.5); ctx.fillText(T("www.RecursosMisioneros.org"), 24, H - 18);
    var nom = (d.nombre || "").trim(), tel = (d.tel || "").trim();
    ctx.textAlign = "center";
    if (digitos(tel).length >= 7) {
      var q = 96; qr(ctx, 300 - q / 2, 32, q, destino(d));
      var ty = 32 + q + 16; ctx.fillStyle = R.lbl; ctx.font = f(500, 8); ctx.fillText(T("Escanea el código para contactarnos"), 300, ty);
      ctx.fillStyle = R.txt; ctx.font = f(800, 12); if (nom) { ty += 17; ctx.fillText(nom, 300, ty); } ty += 16; ctx.fillText(tel, 300, ty);
    } else if (nom || tel) { ctx.fillStyle = R.txt; ctx.font = f(800, 12); ctx.fillText([nom, tel].filter(Boolean).join(" · "), 300, H / 2); }
    ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(226, 30, 1, H - 60);
  }
  function reversoV(ctx, d, H) {
    var R = diseno(d).rev, v = H > 400, sc = v ? 1.18 : 1, yy = v ? 70 : 52, p = 34, w = 400 - 2 * p;
    ctx.fillStyle = R.bg; ctx.fillRect(0, 0, 400, H);
    ctx.textAlign = "center"; ctx.fillStyle = R.acc; ctx.font = f(800, 27 * sc); ctx.fillText(T("Jesús es la llave"), 200, yy);
    ctx.fillStyle = R.txt; ctx.font = f(700, 13 * sc); yy += 6;
    lineas(ctx, T("Abre la puerta de la esperanza, del perdón y de una vida nueva."), w).forEach(function (l) { yy += 18 * sc; ctx.fillText(l, 200, yy); });
    yy += 16 * sc; ctx.fillStyle = R.acc; ctx.fillRect(173, yy, 54, 2.5); yy += 6;
    ctx.fillStyle = R.txt; ctx.font = f(500, 19 * sc, true);
    lineas(ctx, VERSO, w).forEach(function (l) { yy += 25 * sc; ctx.fillText(l, 200, yy); });
    yy += 22 * sc; ctx.fillStyle = R.acc; ctx.font = f(800, 11 * sc); espaciado(ctx, T("FILIPENSES 4:13"), 200, yy, 2);
    if (v) { yy += 44; ctx.fillStyle = R.txt; ctx.font = f(700, 16); lineas(ctx, T("¿Qué puerta te gustaría que Dios abriera en tu vida?"), 300).forEach(function (l) { ctx.fillText(l, 200, yy); yy += 21; }); }
    var nom = (d.nombre || "").trim(), tel = (d.tel || "").trim();
    if (digitos(tel).length >= 7) {
      var q = v ? 104 : 74, by = H - (v ? 44 : 30) - q;
      if (v) {   // vertical: QR centred, details under it
        qr(ctx, 200 - q / 2, by - 60, q, destino(d));
        var ty = by - 60 + q + 22; ctx.fillStyle = R.lbl; ctx.font = f(500, 11); ctx.fillText(T("Escanea el código para contactarnos"), 200, ty);
        ctx.fillStyle = R.txt; ctx.font = f(800, 16); if (nom) { ty += 22; ctx.fillText(nom, 200, ty); } ty += 21; ctx.fillText(tel, 200, ty);
        ty += 19; ctx.fillStyle = R.url; ctx.font = f(700, 10); ctx.fillText(T("www.RecursosMisioneros.org"), 200, ty);
      } else {
        qr(ctx, p, by, q, destino(d)); ctx.textAlign = "left";
        var tx = p + q + 14, t2 = by + 15; ctx.fillStyle = R.lbl; ctx.font = f(500, 10); ctx.fillText(T("Escanea el código para contactarnos"), tx, t2);
        ctx.fillStyle = R.txt; ctx.font = f(800, 14); if (nom) { t2 += 19; ctx.fillText(nom, tx, t2); } t2 += 18; ctx.fillText(tel, tx, t2);
        t2 += 15; ctx.fillStyle = R.url; ctx.font = f(700, 9); ctx.fillText(T("www.RecursosMisioneros.org"), tx, t2);
      }
    } else {
      if (nom || tel) { ctx.fillStyle = R.txt; ctx.font = f(800, 14 * sc); ctx.fillText([nom, tel].filter(Boolean).join(" · "), 200, H - (v ? 76 : 52)); }
      ctx.fillStyle = R.url; ctx.font = f(700, 10 * sc); ctx.fillText(T("www.RecursosMisioneros.org"), 200, H - (v ? 40 : 26));
    }
  }
  // --- public drawing API: w = card width in the target units ---
  function dibuja(ctx, x, y, w, d, lado) {
    var H = alto(d), k = w / 400;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.rect(0, 0, 400, H); ctx.clip();
    if (lado === "reverso") { if (diseno(d).horizontal) reversoH(ctx, d); else reversoV(ctx, d, H); } else FRENTES[d.color in FRENTES ? d.color : "dorada"](ctx);
    ctx.restore();
    var bd = lado === "reverso" ? diseno(d).rev.borde : (d.color === "vertical" || d.color === "crema" ? "#c9cfdb" : null);
    if (bd) { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); marco(ctx, 0, 0, 400, H, bd); ctx.restore(); }
  }
  function frente(ctx, x, y, w, d) { dibuja(ctx, x, y, w, d, "frente"); }
  function reverso(ctx, x, y, w, d) { dibuja(ctx, x, y, w, d, "reverso"); }
  // letter sheet: 3 rows (4 for landscape cards), each a front and its back side by side; cut around the row and fold on the middle line
  function hoja(canvas, d, k) {
    canvas.width = Math.round(PW * k); canvas.height = Math.round(PH * k);
    var ctx = canvas.getContext("2d"); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.scale(k, k);
    var v = esVertical(d), hz = !!diseno(d).horizontal, W = v ? VW : hz ? HW : S, H = v ? VH : hz ? HW * HR / 400 : S, g = v ? 6 : 9, n = hz ? 4 : 3;
    var x0 = (PW - 2 * W) / 2, y0 = (PH - n * H - (n - 1) * g) / 2;
    for (var i = 0; i < n; i++) {
      var y = y0 + i * (H + g);
      frente(ctx, x0, y, W, d); reverso(ctx, x0 + W, y, W, d);
      ctx.strokeStyle = "#9aa3b5"; ctx.lineWidth = 0.25; ctx.setLineDash([1.2, 1.2]);
      ctx.beginPath(); ctx.moveTo(x0 + W, y - 3); ctx.lineTo(x0 + W, y - 0.8); ctx.moveTo(x0 + W, y + H + 0.8); ctx.lineTo(x0 + W, y + H + 3); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = "#6b7488"; ctx.textAlign = "center"; ctx.font = "600 3px 'QV Sans', sans-serif"; ctx.fillText(T("recursosmisioneros.org · Material misionero gratuito"), PW / 2, PH - 4);
    ctx.restore();
  }
  // px = image height; vertical cards keep their 52:84 shape
  function imagen(canvas, d, lado, px) {
    var w = Math.round(px * 400 / alto(d)); if (w > px) { w = px; px = Math.round(px * alto(d) / 400); }
    canvas.width = w; canvas.height = px; var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, px);
    dibuja(ctx, 0, 0, w, d, lado);
  }
  global.LlaveEsperanza = { DISENOS: DISENOS, cargar: cargar, frente: frente, reverso: reverso, hoja: hoja, imagen: imagen, destino: destino, esVertical: esVertical, MSG: MSG, PW: PW, PH: PH };
})(window);
