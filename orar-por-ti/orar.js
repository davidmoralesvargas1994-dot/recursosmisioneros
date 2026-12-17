/* T("¿Puedo orar por ti?") — square prayer-request card with lines to write on.
   Draws the front, the back and a letter sheet (3 fold-over cards). Units: millimetres for the sheet. */
(function (global) {
  "use strict";
  var T = function (s) { return (window.RMI18N && RMI18N.en) ? RMI18N.t(s) : s; };
  var LINEAS = 5;
  var PW = 215.9, PH = 279.4, S = 82;
  var TEMAS = {
    clasico: { cara: "#ffffff", copa: "#0d1830", letra: "#c9cfdb", fondo: "#0d1830", acento: "#F5C518" },
    azul:    { cara: "#eef3fc", copa: "#0d1830", letra: "#a9b8d6", fondo: "#0d1830", acento: "#F5C518" },
    dorado:  { cara: "#fbf5e2", copa: "#0d1830", letra: "#d2c08f", fondo: "#0d1830", acento: "#F2C230" }
  };

  var REV = {   // back colours
    azul:   { bg: null, txt: "#ffffff", vrs: "#e9edf7", lbl: "#c9d2e6", url: "#9fb0d0" },
    blanco: { bg: "#ffffff", acc: "#b8860b", txt: "#0d1830", vrs: "#2a3550", lbl: "#4a556b", url: "#6b7488", borde: true },
    crema:  { bg: "#fbf5e2", acc: "#a8760a", txt: "#0d1830", vrs: "#2a3550", lbl: "#5a5f6e", url: "#7a7468", borde: true }
  };
  var MSG = T("Hola, recibí la tarjeta «¿Puedo orar por ti?» y quisiera compartir una petición");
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
  function frente(ctx, x, y, s, d) {
    var t = tema(d), u = s / 100;
    ctx.save(); redondo(ctx, x, y, s, s, 0); ctx.clip();
    ctx.fillStyle = t.cara; ctx.fillRect(x, y, s, s);
    ctx.fillStyle = t.acento; ctx.fillRect(x, y, s, 2.4 * u);
    ctx.textAlign = "center"; ctx.fillStyle = t.copa;
    ctx.font = "800 " + 7.4 * u + "px 'QV Sans', sans-serif"; ctx.fillText(T("¿Puedo orar por ti?"), x + s / 2, y + 17 * u);
    ctx.font = "italic 500 " + 4.2 * u + "px 'QV Serif', Georgia, serif"; ctx.fillStyle = "#4a556b"; ctx.fillText(T("Petición de oración"), x + s / 2, y + 24 * u);
    ctx.textAlign = "left"; ctx.fillStyle = "#4a556b"; ctx.font = "700 " + 3.2 * u + "px 'QV Sans', sans-serif";
    ctx.fillText(T("NOMBRE (OPCIONAL)"), x + 9 * u, y + 34 * u);
    ctx.strokeStyle = t.letra; ctx.lineWidth = 0.45 * u;
    ctx.beginPath(); ctx.moveTo(x + 9 * u, y + 41 * u); ctx.lineTo(x + s - 9 * u, y + 41 * u); ctx.stroke();
    ctx.fillText(T("¿POR QUÉ TE GUSTARÍA QUE OREMOS?"), x + 9 * u, y + 50 * u);
    for (var i = 0; i < LINEAS; i++) { var ly = y + (58 + i * 8.4) * u; ctx.beginPath(); ctx.moveTo(x + 9 * u, ly); ctx.lineTo(x + s - 9 * u, ly); ctx.stroke(); }
    ctx.restore();
    ctx.save(); redondo(ctx, x, y, s, s, 0); ctx.strokeStyle = "#c9cfdb"; ctx.lineWidth = s * 0.004; ctx.stroke(); ctx.restore();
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
    ctx.fillStyle = (R.acc || t.acento); var ft = 7.0; ctx.font = "800 " + ft * u + "px 'QV Sans', sans-serif"; while (ctx.measureText(T("Estoy orando por ti")).width > w && ft > 4) { ft -= 0.2; ctx.font = "800 " + ft * u + "px 'QV Sans', sans-serif"; } ctx.fillText(T("Estoy orando por ti"), cx, yy);
    ctx.fillStyle = R.txt; ctx.font = "600 " + 3.9 * u + "px 'QV Sans', sans-serif"; yy += 1.2 * u;
    lineas(ctx, T("Dios escucha cada oración. Entrégale tus cargas y deja que Él cuide de ti."), w).forEach(function (l) { yy += 5 * u; ctx.fillText(l, cx, yy); });
    yy += 3.4 * u; ctx.fillStyle = (R.acc || t.acento); ctx.fillRect(cx - 7 * u, yy, 14 * u, 0.7 * u);
    ctx.fillStyle = R.vrs; ctx.font = "italic 500 " + 4.1 * u + "px 'QV Serif', Georgia, serif"; yy += 1.6 * u;
    lineas(ctx, T("«Por nada estéis afanosos; sino sean notorias vuestras peticiones delante de Dios en toda oración y ruego, con hacimiento de gracias»."), w).forEach(function (l) { yy += 5.2 * u; ctx.fillText(l, cx, yy); });
    yy += 5 * u; ctx.fillStyle = (R.acc || t.acento); ctx.font = "700 " + 3.4 * u + "px 'QV Sans', sans-serif"; ctx.fillText(T("FILIPENSES 4:6"), cx, yy);
    ctx.fillStyle = R.txt; ctx.font = "700 " + 3.3 * u + "px 'QV Sans', sans-serif"; yy += 1 * u;
    lineas(ctx, T("Jesús quiere darte su paz."), w + 10 * u).forEach(function (l) { yy += 4.8 * u; ctx.fillText(l, cx, yy); });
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
  // letter sheet: 3 rows of two separate square cards (prayer card for you, reminder card for the person); cut on the marks
  function hoja(canvas, d, k) {
    canvas.width = Math.round(PW * k); canvas.height = Math.round(PH * k);
    var ctx = canvas.getContext("2d"); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save(); ctx.scale(k, k);
    var g = 9, gx = 10, x0 = (PW - 2 * S - gx) / 2, y0 = (PH - 3 * S - 2 * g) / 2;
    function marcas(x, y) {
      ctx.strokeStyle = "#9aa3b5"; ctx.lineWidth = 0.25; ctx.beginPath();
      [[x, y], [x + S, y], [x, y + S], [x + S, y + S]].forEach(function (c) {
        var sx = c[0] === x ? -1 : 1, sy = c[1] === y ? -1 : 1;
        ctx.moveTo(c[0] + sx * 1, c[1]); ctx.lineTo(c[0] + sx * 3.5, c[1]);
        ctx.moveTo(c[0], c[1] + sy * 1); ctx.lineTo(c[0], c[1] + sy * 3.5);
      });
      ctx.stroke();
    }
    for (var i = 0; i < 3; i++) {
      var y = y0 + i * (S + g);
      frente(ctx, x0, y, S, d); reverso(ctx, x0 + S + gx, y, S, d);
      marcas(x0, y); marcas(x0 + S + gx, y);
    }
    ctx.fillStyle = "#6b7488"; ctx.textAlign = "center"; ctx.font = "600 3px 'QV Sans', sans-serif";
    ctx.fillText(T("Izquierda: tarjeta de oración (te la quedas tú) · Derecha: recordatorio para la persona"), PW / 2, y0 - 4);
    ctx.fillText(T("recursosmisioneros.org · Material misionero gratuito"), PW / 2, PH - 4);
    ctx.restore();
  }
  function imagen(canvas, d, lado, px) {
    canvas.width = canvas.height = px; var ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, px, px);
    (lado === "reverso" ? reverso : frente)(ctx, 0, 0, px, d);
  }
  global.OrarPorTi = { cargar: cargar, frente: frente, reverso: reverso, hoja: hoja, imagen: imagen, destino: destino, MSG: MSG, PW: PW, PH: PH };
})(window);
