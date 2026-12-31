/* Tarjeta "Estudios bíblicos / Conoce tu Biblia": draws front and back on a canvas.
   Drawing units: 900 x 550 (a 90 x 55 mm business card). */
(function (global) {
  "use strict";
  var T = function (s) { return (window.RMI18N && RMI18N.en) ? RMI18N.t(s) : s; };

  var W = 900, H = 550;
  var COLORES = {
    azul:    { a: "#0b2f6b", b: "#86a9d8" },
    negro:   { a: "#141414", b: "#a3a3a3" },
    verde:   { a: "#0e5a35", b: "#86c49c" },
    naranja: { a: "#b5460f", b: "#f2a46f" }
  };
  var base = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, "");
  var FUENTES = [
    ["TE Sans", "fuentes/montserrat-latin-500-normal.woff2", "500"],
    ["TE Sans", "fuentes/montserrat-latin-700-normal.woff2", "700"],
    ["TE Sans", "fuentes/montserrat-latin-800-normal.woff2", "800"],
    ["TE Sans", "fuentes/montserrat-latin-900-normal.woff2", "900"],
    ["TE Script", "fuentes/dancing-script-latin-700-normal.woff2", "700"],
    ["TE Serif", "fuentes/eb-garamond-latin-500-normal.woff2", "500"]
  ];
  var anillo = null, anilloColor = null, papel = null, listas = null;

  function cargar() {
    if (listas) return listas;
    var f = FUENTES.map(function (x) {
      var ff = new FontFace(x[0], "url(" + base + x[1] + ")", { weight: x[2] });
      return ff.load().then(function (y) { document.fonts.add(y); }).catch(function () {});
    });
    f.push(new Promise(function (ok) { var i = new Image(); i.onload = function () { anillo = i; ok(); }; i.onerror = ok; i.src = base + "anillo.png"; }));
    f.push(new Promise(function (ok) { var i = new Image(); i.onload = function () { anilloColor = i; ok(); }; i.onerror = ok; i.src = base + "anillo-gris.png?v=1"; }));
    f.push(new Promise(function (ok) { var i = new Image(); i.onload = function () { papel = i; ok(); }; i.onerror = ok; i.src = base + "papel.jpg"; }));
    listas = Promise.all(f);
    return listas;
  }

  function col(datos) { return COLORES[datos.color] || COLORES.azul; }

  // ring logo tinted with a colour
  function logo(ctx, x, y, d, color) {
    if (!anillo) return;
    var c = document.createElement("canvas"); c.width = c.height = 400;
    var g = c.getContext("2d"); g.drawImage(anillo, 0, 0, 400, 400);
    g.globalCompositeOperation = "source-in"; g.fillStyle = color; g.fillRect(0, 0, 400, 400);
    ctx.drawImage(c, x - d / 2, y - d / 2, d, d);
  }

  // corner swooshes: dark wedge with a lighter band
  function esquinas(ctx, c) {
    function una() {
      ctx.fillStyle = c.b;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(300, 0); ctx.quadraticCurveTo(110, 18, 0, 140); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c.a;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(225, 0); ctx.quadraticCurveTo(70, 22, 0, 108); ctx.closePath(); ctx.fill();
    }
    ctx.save(); una(); ctx.translate(W, H); ctx.rotate(Math.PI); una(); ctx.restore();
  }

  function fondo(ctx, c, conPapel) { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, W, H); if (conPapel && papel) ctx.drawImage(papel, 0, 0, W, H); esquinas(ctx, c); }

  function ajustar(ctx, t, fuente, px, max) {
    do { ctx.font = fuente.replace("{px}", px); px -= 1; } while (ctx.measureText(t).width > max && px > 8);
  }

  function solo(n) { return (n || "").replace(/[^\d]/g, ""); }

  // where the QR leads: WhatsApp of the phone, else the web page, else the site
  function destino(datos) {
    var n = solo(datos.tel);
    if (n.length >= 7) { var tx = (datos.msg || "").trim(); return "https://wa.me/" + n + (tx ? "?text=" + encodeURIComponent(tx) : ""); }
    var w = (datos.web || "").trim();
    if (w && w.indexOf("@") > 0) return "mailto:" + w;
    if (w) return /^https?:\/\//i.test(w) ? w : "https://" + w;
    return "https://www.recursosmisioneros.org";
  }

  function qr(ctx, x, y, s, texto, color) {
    var q = qrcode(0, "H"); q.addData(texto); q.make();
    var n = q.getModuleCount(), m = s / n;
    ctx.fillStyle = "#ffffff"; ctx.fillRect(x, y, s, s);
    ctx.fillStyle = "#111111";
    for (var r = 0; r < n; r++) for (var k = 0; k < n; k++) {
      if (q.isDark(r, k)) ctx.fillRect(x + k * m, y + r * m, Math.ceil(m), Math.ceil(m));
    }
    // logo in the centre (error correction H keeps it readable)
    var d = s * 0.22, cx = x + s / 2, cy = y + s / 2;
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(cx, cy, d * 0.62, 0, Math.PI * 2); ctx.fill();
    if (anilloColor) ctx.drawImage(anilloColor, cx - d / 2, cy - d / 2, d, d); else logo(ctx, cx, cy, d, color);
  }

  // WhatsApp-style glyph: ring with a pointed tail at the bottom left and a handset inside
  var PHONE = new Path2D("M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z");
  function whatsapp(ctx, x, y, d, color) {
    var s = 200, c = document.createElement("canvas"); c.width = c.height = s;
    var g = c.getContext("2d"), m = s / 2, R = s * 0.44, r = s * 0.35;
    g.fillStyle = color;
    g.beginPath(); g.arc(m, m, R, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(s * 0.17, s * 0.66); g.lineTo(s * 0.05, s * 0.96); g.lineTo(s * 0.36, s * 0.84); g.closePath(); g.fill();
    g.globalCompositeOperation = "destination-out";
    g.beginPath(); g.arc(m, m, r, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "source-over";
    var k = s * 0.52 / 24; g.save(); g.translate(m - 12 * k, m - 12 * k); g.scale(k, k); g.fill(PHONE); g.restore();
    ctx.drawImage(c, x - d / 2, y - d / 2, d, d);
  }


  function frente(canvas, datos) {
    var ctx = canvas.getContext("2d"), c = col(datos);
    ctx.save(); ctx.scale(canvas.width / W, canvas.height / H);
    fondo(ctx, c, datos.papel);
    qr(ctx, 56, 104, 360, destino(datos), "#111111");
    var x = 462, max = W - x - 34;
    ctx.fillStyle = "#111111"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
    ajustar(ctx, "ESTUDIOS", "700 {px}px 'TE Sans', sans-serif", 60, max); ctx.fillText(T("ESTUDIOS"), x, 205);
    ctx.fillText(T("BÍBLICOS"), x, 270);
    ajustar(ctx, T("Online o en persona"), "500 {px}px 'TE Sans', sans-serif", 22, max);
    ctx.fillText(T("Online o en persona"), x, 312);
    var y = 360, tel = (datos.tel || "").trim();
    if (tel) {
      whatsapp(ctx, x + 17, y - 12, 34, "#111111");
      ajustar(ctx, tel, "500 {px}px 'TE Sans', sans-serif", 34, max - 46); ctx.fillText(tel, x + 46, y);
    } else {
      whatsapp(ctx, x + 17, y - 12, 34, "#111111");
      ctx.fillStyle = "#7d8390"; ajustar(ctx, T("Tu número aquí"), "500 {px}px 'TE Sans', sans-serif", 32, max - 46); ctx.fillText(T("Tu número aquí"), x + 46, y);
    }
    // name under the phone
    var nom = (datos.nombre || "").trim();
    ctx.fillStyle = nom ? "#111111" : "#7d8390";
    ajustar(ctx, nom || T("Tu nombre aquí"), "700 {px}px 'TE Sans', sans-serif", 26, max); ctx.fillText(nom || T("Tu nombre aquí"), x, 402);
    ctx.fillStyle = "#111111"; y = 442;
    [(datos.web || "").trim(), (datos.correo || "").trim()].forEach(function (t) {
      if (!t) return; ajustar(ctx, t, "500 {px}px 'TE Sans', sans-serif", 22, max); ctx.fillText(t, x, y); y += 30;
    });
    ctx.restore();
  }

  function reverso(canvas, datos) {
    var ctx = canvas.getContext("2d"), c = col(datos);
    ctx.save(); ctx.scale(canvas.width / W, canvas.height / H);
    fondo(ctx, c, datos.papel);
    ctx.fillStyle = "#111111"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = "800 112px 'TE Sans', sans-serif"; ctx.fillText(T("CONOCE"), W / 2, 162);
    var bw = ctx.measureText("CONOCE").width;
    ctx.font = "800 120px 'TE Sans', sans-serif";
    var bw2 = ctx.measureText("BIBLIA").width, ancho = Math.max(bw, bw2);
    ctx.font = "800 120px 'TE Sans', sans-serif"; ctx.fillText(T("BIBLIA"), W / 2, 322);
    // "— TU —"
    ctx.font = "800 38px 'TE Sans', sans-serif"; ctx.fillText(T("TU"), W / 2, 222);
    var hueco = Math.max(42, ctx.measureText(T("TU")).width / 2 + 16);
    ctx.fillRect(W / 2 - ancho / 2, 207, ancho / 2 - hueco, 4); ctx.fillRect(W / 2 + hueco, 207, ancho / 2 - hueco, 4);
    // T("Contáctanos") in the chosen colour, with a brush line
    ctx.fillStyle = c.a; ctx.font = "700 80px 'TE Script', cursive"; ctx.fillText(T("Contáctanos"), 470, 408);
    ctx.strokeStyle = c.a; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(350, 442); ctx.quadraticCurveTo(470, 428, 590, 436);
    ctx.lineWidth = 8; ctx.stroke();
    // Rescate logo
    if (datos.logo !== false) {
      // lifebuoy (dark with yellow bands) on the left, then RESCATE
      // logo like the brand: ring, divider, RESCATE and the tagline
      if (anilloColor) ctx.drawImage(anilloColor, 38, 446, 70, 70);
      ctx.fillStyle = "#111111"; ctx.fillRect(118, 450, 2.5, 62);
      ctx.textAlign = "left"; ctx.font = "500 40px 'TE Serif', serif"; ctx.fillText(T("RESCATE"), 130, 489);
      // tagline stretched to the exact width of RESCATE
      var ancho = ctx.measureText("RESCATE").width, lema = T("ESPERANZA | PROPÓSITO | VIDA");
      ctx.font = "500 11px 'TE Sans', sans-serif";
      var base0 = 0; for (var q = 0; q < lema.length; q++) base0 += ctx.measureText(lema[q]).width;
      var sp = (ancho - base0) / (lema.length - 1), lx = 131;
      for (var q2 = 0; q2 < lema.length; q2++) { ctx.fillText(lema[q2], lx, 507); lx += ctx.measureText(lema[q2]).width + sp; }
    }
    ctx.fillStyle = "#4a4f5c"; ctx.textAlign = "center"; ctx.font = "600 19px 'TE Sans', sans-serif"; ctx.fillText(T("www.RecursosMisioneros.org"), 478, 482);
    ctx.restore();
  }

  global.TarjetaEstudios = { W: W, H: H, COLORES: COLORES, cargar: cargar, frente: frente, reverso: reverso, destino: destino };
})(window);
