/* "La llave de la esperanza" — key-shaped card: print the row, fold it on the middle line and cut out the key through both layers.
   Draws the front, the back and a letter sheet (3 fold-over cards). Units: millimetres for the sheet. */
(function (global) {
  "use strict";
  var LLAVE = "M200 25A105 105 0 1 1 199.9 25ZM170 228H230V292H272V318H230V338H262V362H230V372Q230 390 200 390Q170 390 170 372Z";
  var PW = 215.9, PH = 279.4, S = 82;
  var TEMAS = {
    clasico: { cara: "#d4a62a", copa: "#8a6410", letra: "#ffffff", fondo: "#0d1830", acento: "#F5C518" },
    azul:    { cara: "#1d3a7a", copa: "#0d1830", letra: "#ffffff", fondo: "#0d1830", acento: "#F5C518" },
    dorado:  { cara: "#0d1830", copa: "#F2C230", letra: "#F2C230", fondo: "#0d1830", acento: "#F2C230" }
  };

  var MSG = "Hola, recibí «La llave de la esperanza» y quiero conocer más";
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
  var llave = null;
  function silueta(ctx, x, y, s, espejo) {
    llave = llave || new Path2D(LLAVE);
    ctx.translate(x, y); ctx.scale(s / 400, s / 400);
    if (espejo) { ctx.translate(400, 0); ctx.scale(-1, 1); }
    return llave;
  }
  function frente(ctx, x, y, s, d) {
    var t = tema(d);
    ctx.save(); var p = silueta(ctx, x, y, s, false);
    ctx.fillStyle = t.cara; ctx.fill(p);
    ctx.setLineDash([6, 5]); ctx.strokeStyle = "#9aa3b5"; ctx.lineWidth = 2; ctx.stroke(p); ctx.setLineDash([]);
    ctx.strokeStyle = t.copa; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(200, 130, 90, 0, 7); ctx.stroke();
    ctx.fillStyle = t.letra; ctx.textAlign = "center";
    ctx.font = "800 10px 'QV Sans', sans-serif"; ctx.fillText("LA LLAVE DE LA ESPERANZA", 200, 72);
    ctx.font = "600 14px 'QV Sans', sans-serif";
    var m = lineas(ctx, "Cuando todas las puertas parecen cerradas, Jesús sigue siendo el camino.", 138);
    m.forEach(function (l, i) { ctx.fillText(l, 200, 136 - (m.length - 1) * 9 + i * 19); });
    ctx.save(); ctx.translate(200, 300); ctx.rotate(-Math.PI / 2); ctx.font = "800 15px 'QV Sans', sans-serif"; ctx.fillText("JUAN 10:9", 0, 6); ctx.restore();
    ctx.restore();
  }
  function reverso(ctx, x, y, s, d) {
    var t = tema(d);
    ctx.save(); var p = silueta(ctx, x, y, s, true);
    ctx.fillStyle = t.cara; ctx.fill(p);
    ctx.setLineDash([6, 5]); ctx.strokeStyle = "#9aa3b5"; ctx.lineWidth = 2; ctx.stroke(p); ctx.setLineDash([]);
    ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.scale(s / 400, s / 400);
    ctx.fillStyle = t.letra; ctx.textAlign = "center";
    ctx.font = "italic 500 15px 'QV Serif', Georgia, serif";
    var v = lineas(ctx, "«Yo soy la puerta: el que por mí entrare, será salvo».", 140), yy = 82;
    v.forEach(function (l) { ctx.fillText(l, 200, yy); yy += 19; });
    ctx.font = "800 11px 'QV Sans', sans-serif"; ctx.fillText("JUAN 10:9", 200, yy + 2); yy += 24;
    ctx.font = "600 12px 'QV Sans', sans-serif";
    lineas(ctx, "¿Qué puerta te gustaría que Dios abriera en tu vida?", 128).forEach(function (l) { ctx.fillText(l, 200, yy); yy += 16; });
    var nom = (d.nombre || "").trim(), tel = (d.tel || "").trim(), c = [nom, tel].filter(Boolean).join(" · ");
    ctx.font = "700 9px 'QV Sans', sans-serif"; ctx.fillText("recursosmisioneros.org", 200, 224);
    if (nom || tel) {
      ctx.save(); ctx.translate(200, 308); ctx.rotate(-Math.PI / 2); ctx.font = "800 11px 'QV Sans', sans-serif";
      var l2 = [nom, tel].filter(Boolean);
      l2.forEach(function (l, i) { while (ctx.measureText(l).width > 150 && l.length > 4) l = l.slice(0, -1); ctx.fillText(l, 0, (l2.length === 2 ? (i ? 14 : -4) : 5)); });
      ctx.restore();
    }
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
  global.LlaveEsperanza = { LLAVE: LLAVE, cargar: cargar, frente: frente, reverso: reverso, hoja: hoja, imagen: imagen, destino: destino, MSG: MSG, PW: PW, PH: PH };
})(window);
