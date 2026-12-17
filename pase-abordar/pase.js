/* Pase de abordar a la vida eterna — draws the personalised pass on a canvas.
   Base images are 2800×1160 (2× the 1400×580 design); boxes below are in design units. */
(function (w) {
  "use strict";
  var T = function (s) { return (window.RMI18N && RMI18N.en) ? RMI18N.t(s) : s; };
  var S = 2, W = 1400, H = 580;
  var EN_LISTOS = ["fusion", "cielo", "clasico", "digital"];   // designs whose English base art exists
  if (window.RMI18N && RMI18N.en) {   // editor thumbnails use relative paths, so swap them here
    [].forEach.call(document.querySelectorAll('img[src^="mini-"]'), function (im) {
      var m = /^mini-(\w+)\.webp/.exec(im.getAttribute("src"));
      if (m && EN_LISTOS.indexOf(m[1]) >= 0) im.setAttribute("src", "mini-" + m[1] + "-en.webp");
    });
  }
  var MSG = T("Hola, quiero más información sobre mi viaje al cielo");
  var DIS = {
    cielo:   { qr: [1167.5, 292, 118], cap: [1226.5, 431], ln1: [1144.5, 519, 227], ln2: [1146.9, 546, 224.6] },
    fusion:  { qr: [1151.5, 184, 150], cap: [1226.5, 355], ln1: [1144.5, 513, 227], ln2: [1146.9, 542, 224.6] },
    clasico: { qr: [1156.5, 291.2, 140], cap: [1226.5, 452.2], ln1: [494.9, 464.5, 515.1], una: true },
    digital: { qr: [1142.5, 100, 168], cap: [1226.5, 289], ln1: [1146, 513, 224], ln2: [1148.4, 542, 221.6] }
  };
  var img = {}, listo = null;

  function cargar() {
    if (listo) return listo;
    var fuentes = [["700", "fuentes/montserrat-latin-700-normal.woff2"], ["800", "fuentes/montserrat-latin-800-normal.woff2"]].map(function (f) {
      var ff = new FontFace("MontserratPA", "url(" + f[1] + ")", { weight: f[0] });
      return ff.load().then(function (x) { document.fonts.add(x); }).catch(function () {});
    });
    var imgs = Object.keys(DIS).map(function (k) {
      return new Promise(function (ok) {
        var i = new Image(); i.onload = function () { img[k] = i; ok(); }; i.onerror = ok; i.src = "base-" + k + ((window.RMI18N && RMI18N.en && EN_LISTOS.indexOf(k) >= 0) ? "-en" : "") + ".webp?v=2";
      });
    });
    listo = Promise.all(fuentes.concat(imgs));
    return listo;
  }

  function digitos(t) { return (t || "").replace(/\D/g, ""); }
  function destino(d) {
    var n = digitos(d.tel);
    if (n.length >= 7) return "https://wa.me/" + n + "?text=" + encodeURIComponent((d.msg || MSG).trim() || MSG);
    return "https://www.recursosmisioneros.org/";
  }

  function qr(ctx, x, y, s, texto) {
    var q = qrcode(0, "M"); q.addData(unescape(encodeURIComponent(texto))); q.make();
    var n = q.getModuleCount(), m = 2, c = s / (n + 2 * m);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y, s, s);
    ctx.fillStyle = "#0d1830";
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++)
      if (q.isDark(r, k)) ctx.fillRect(x + (m + k) * c, y + (m + r) * c, Math.ceil(c * 100) / 100 + 0.4, Math.ceil(c * 100) / 100 + 0.4);
  }

  function ajustar(ctx, t, max, px, peso) {
    var p = px;
    do { ctx.font = peso + " " + p + "px MontserratPA, Montserrat, sans-serif"; p -= 0.5; } while (ctx.measureText(t).width > max && p > 8);
  }

  function linea(ctx, t, b) {
    if (!t) return;
    ajustar(ctx, t, b[2] - 10, 15, 700);
    ctx.fillStyle = "#0d1830"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ctx.fillText(t, b[0] + 6, b[1] - 4);
  }

  function dibujar(cv, d) {
    var k = DIS[d.diseno] ? d.diseno : "fusion", g = DIS[k];
    cv.width = W * S; cv.height = H * S;
    var ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (img[k]) ctx.drawImage(img[k], 0, 0, cv.width, cv.height);
    ctx.save(); ctx.scale(S, S);
    qr(ctx, g.qr[0], g.qr[1], g.qr[2], destino(d));
    var wa = digitos(d.tel).length >= 7;
    ctx.fillStyle = "#0d1830"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    var cap = wa ? T("Escanéame y escríbeme por WhatsApp") : T("Escanea y conoce más");
    ajustar(ctx, cap, 280, 13, 800);
    ctx.fillText(cap, g.cap[0], g.cap[1]);
    var nom = (d.nombre || "").trim(), tel = (d.tel || "").trim();
    if (g.una) linea(ctx, [nom, tel].filter(Boolean).join("  ·  "), g.ln1);
    else { linea(ctx, nom, g.ln1); linea(ctx, tel, g.ln2); }
    ctx.textAlign = "center"; ctx.fillStyle = k === "digital" ? "#6b7488" : "#0d1830"; ctx.font = "700 11px MontserratPA, Montserrat, sans-serif";
    ctx.fillText(T("recursosmisioneros.org"), 1226.5, k === "digital" ? 568 : 574);
    ctx.restore();
  }

  w.PaseAbordar = { cargar: cargar, dibujar: dibujar, destino: destino, MSG: MSG, W: W, H: H };
})(window);
