/* Jesus Card: draws the card (front, back) and the WhatsApp status image on a canvas.
   Used by the personalizer (/jesus-card/) and to build the free PDF.
   Design units: the card is 470 x 296 (credit-card ratio 85.6 x 54 mm). */
(function (global) {
  "use strict";

  var C = { azul: "#2b4c9b", azulOsc: "#24375e", noche: "#0d1830", oro: "#F5C518", gris: "#a9b4c8", claro: "#dbe3f5" };
  var W = 470, H = 296;

  var FUENTES = [
    ["JC Serif", "fuentes/instrument-serif-latin-400-normal.woff2", "400"],
    ["JC Sans", "fuentes/outfit-latin-400-normal.woff2", "400"],
    ["JC Sans", "fuentes/outfit-latin-600-normal.woff2", "600"],
    ["JC Sans", "fuentes/outfit-latin-700-normal.woff2", "700"],
    ["JC Mono", "fuentes/ibm-plex-mono-latin-500-normal.woff2", "500"],
    ["JC Script", "fuentes/covered-by-your-grace-latin-400-normal.woff2", "400"]
  ];

  // Loads the fonts once (relative to this script's folder)
  var base = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, "");
  var listas = null;
  function cargarFuentes() {
    if (listas) return listas;
    listas = Promise.all(FUENTES.map(function (f) {
      var ff = new FontFace(f[0], "url(" + base + f[1] + ")", { weight: f[2] });
      return ff.load().then(function (x) { document.fonts.add(x); }).catch(function () {});
    }));
    return listas;
  }

  function redondeado(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function espaciado(ctx, em, px) { if ("letterSpacing" in ctx) ctx.letterSpacing = (em * px) + "px"; }

  // Shrinks the font until the text fits in maxW
  function ajustar(ctx, texto, familia, peso, px, maxW) {
    var t = px;
    do { ctx.font = peso + " " + t + "px " + familia; t -= 0.5; } while (ctx.measureText(texto).width > maxW && t > 8);
  }

  function lineas(ctx, texto, maxW) {
    var palabras = texto.split(" "), out = [], l = "";
    palabras.forEach(function (p) {
      var prueba = l ? l + " " + p : p;
      if (ctx.measureText(prueba).width > maxW && l) { out.push(l); l = p; } else l = prueba;
    });
    if (l) out.push(l);
    return out;
  }

  function cruz(ctx, cx, cy, r) {
    ctx.fillStyle = C.oro; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.noche; ctx.lineWidth = r * 0.19; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.62); ctx.lineTo(cx, cy + r * 0.62);
    ctx.moveTo(cx - r * 0.38, cy - r * 0.24); ctx.lineTo(cx + r * 0.38, cy - r * 0.24); ctx.stroke();
  }

  function salvavidas(ctx, cx, cy, r) {
    ctx.lineWidth = r * 0.55;
    ctx.strokeStyle = "#ffffff"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = C.oro;
    for (var i = 0; i < 4; i++) {
      var a = i * Math.PI / 2 - Math.PI / 8;
      ctx.beginPath(); ctx.arc(cx, cy, r, a, a + Math.PI / 4); ctx.stroke();
    }
  }

  function ondas(ctx, w, h) {
    var s = w / W;
    ctx.save(); ctx.scale(s, h / H);
    ctx.fillStyle = "rgba(36,55,94,.55)";
    ctx.beginPath(); ctx.moveTo(-10, 230); ctx.bezierCurveTo(120, 170, 250, 290, 480, 120); ctx.lineTo(480, 300); ctx.lineTo(-10, 300); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(245,197,24,.5)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, 250); ctx.bezierCurveTo(140, 200, 280, 300, 480, 160); ctx.stroke();
    ctx.restore();
  }

  function frente(canvas, datos) {
    var ctx = canvas.getContext("2d"), s = canvas.width / W;
    ctx.save(); ctx.scale(s, s);
    redondeado(ctx, 0, 0, W, H, 22); ctx.clip();
    ctx.fillStyle = C.azul; ctx.fillRect(0, 0, W, H);
    ondas(ctx, W, H);
    ctx.fillStyle = "#ffffff"; ctx.textBaseline = "alphabetic";
    ctx.font = "400 36px 'JC Serif', Georgia, serif"; espaciado(ctx, .05, 36);
    ctx.fillText("JESUS CARD", 28, 62);
    espaciado(ctx, 0, 0);
    cruz(ctx, W - 48, 48, 20);
    // chip
    redondeado(ctx, 28, 122, 52, 38, 8); ctx.fillStyle = C.oro; ctx.fill();
    ctx.strokeStyle = "rgba(13,24,48,.35)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(28, 135); ctx.lineTo(46, 135); ctx.moveTo(28, 147); ctx.lineTo(46, 147); ctx.moveTo(62, 135); ctx.lineTo(80, 135); ctx.moveTo(62, 147); ctx.lineTo(80, 147); ctx.moveTo(46, 122); ctx.lineTo(46, 160); ctx.moveTo(62, 122); ctx.lineTo(62, 160); ctx.stroke();
    ctx.fillStyle = C.claro; ctx.font = "600 12px 'JC Sans', sans-serif"; espaciado(ctx, .16, 12);
    ctx.fillText("SALDO: AMOR SIN LÍMITE", 96, 146);
    espaciado(ctx, 0, 0);
    ctx.fillStyle = "#ffffff"; ctx.font = "500 24px 'JC Mono', monospace"; espaciado(ctx, .06, 24);
    ctx.fillText("JUAN 3:16", 28, 238);
    espaciado(ctx, .04, 15);
    var nombre = (datos.nombre || "Esto es para ti").toUpperCase();
    ajustar(ctx, nombre, "'JC Mono', monospace", "500", 15, W - 56);
    ctx.fillText(nombre, 28, 266);
    ctx.restore();
  }

  function reverso(canvas, datos) {
    var ctx = canvas.getContext("2d"), s = canvas.width / W;
    ctx.save(); ctx.scale(s, s);
    redondeado(ctx, 0, 0, W, H, 22); ctx.clip();
    ctx.fillStyle = C.noche; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff"; ctx.font = "400 19px 'JC Serif', Georgia, serif";
    var v = "“He aquí, yo estoy a la puerta y llamo: si alguno oyere mi voz y abriere la puerta, entraré a él, y cenaré con él, y él conmigo.”";
    var y = 46;
    lineas(ctx, v, W - 56).forEach(function (l) { ctx.fillText(l, 28, y); y += 24; });
    ctx.fillStyle = C.oro; ctx.font = "600 11.5px 'JC Sans', sans-serif"; espaciado(ctx, .12, 11.5);
    ctx.fillText("APOCALIPSIS 3:20 · RVR1909", 28, y + 10);
    espaciado(ctx, 0, 0);
    ctx.fillStyle = C.claro; ctx.font = "400 14px 'JC Sans', sans-serif";
    ctx.fillText("La riqueza más grande del mundo es tener a Cristo en tu corazón.", 28, 186);
    ctx.strokeStyle = C.azulOsc; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(28, 206); ctx.lineTo(W - 28, 206); ctx.stroke();
    ctx.fillStyle = C.gris; ctx.font = "400 13px 'JC Sans', sans-serif";
    ctx.fillText("¿Quieres conocer a Jesús? Escríbenos:", 28, 232);
    var contacto = (datos.contacto || "").trim();
    if (contacto) {
      ctx.fillStyle = C.oro;
      ajustar(ctx, contacto, "'JC Mono', monospace", "500", 18, 270);
      ctx.fillText(contacto, 28, 262);
    } else {
      ctx.strokeStyle = C.gris; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(28, 264); ctx.lineTo(268, 264); ctx.stroke(); ctx.setLineDash([]);
    }
    salvavidas(ctx, W - 120, 252, 10);
    ctx.fillStyle = "#ffffff"; ctx.font = "400 19px 'JC Serif', Georgia, serif"; espaciado(ctx, .06, 19);
    ctx.fillText("RESCATE", W - 102, 259);
    espaciado(ctx, 0, 0);
    ctx.restore();
  }

  // WhatsApp status, 1080 x 1920
  function estado(canvas, datos) {
    var ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height, k = w / 1080;
    ctx.save(); ctx.scale(k, k);
    ctx.fillStyle = C.azul; ctx.fillRect(0, 0, 1080, 1920);
    ctx.save(); ctx.translate(0, 1300); ondas(ctx, 1080, 680); ctx.restore();
    ctx.textAlign = "center"; ctx.fillStyle = C.oro;
    var nombre = datos.nombre || "Esto es para ti";
    ajustar(ctx, nombre, "'JC Script', cursive", "400", 86, 940);
    ctx.fillText(nombre, 540, 250);
    // the card, front, in the middle
    var tc = document.createElement("canvas"); tc.width = 820; tc.height = Math.round(820 * H / W);
    frente(tc, datos);
    ctx.shadowColor = "rgba(13,24,48,.45)"; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
    ctx.drawImage(tc, 130, 360);
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#ffffff"; ctx.font = "400 64px 'JC Serif', Georgia, serif";
    var v = "“Porque de tal manera amó Dios al mundo, que haya dado a su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna.”";
    var y = 1020;
    lineas(ctx, v, 900).forEach(function (l) { ctx.fillText(l, 540, y); y += 78; });
    ctx.fillStyle = C.oro; ctx.font = "600 34px 'JC Sans', sans-serif"; espaciado(ctx, .12, 34);
    ctx.fillText("JUAN 3:16 · RVR1909", 540, y + 30);
    espaciado(ctx, 0, 0);
    ctx.fillStyle = C.claro; ctx.font = "400 40px 'JC Sans', sans-serif";
    ctx.fillText("¿Quieres conocer a Jesús? Escríbeme:", 540, 1700);
    var contacto = (datos.contacto || "").trim() || "recursosmisioneros.org";
    ctx.fillStyle = C.oro; ajustar(ctx, contacto, "'JC Mono', monospace", "500", 56, 940);
    ctx.fillText(contacto, 540, 1780);
    ctx.restore();
  }

  global.JesusCard = { W: W, H: H, cargarFuentes: cargarFuentes, frente: frente, reverso: reverso, estado: estado };
})(window);
