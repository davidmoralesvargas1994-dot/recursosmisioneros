/* Jesus Card: draws the card (front, back) and the WhatsApp status image on a canvas.
   Built on the original card art (base-frente.webp / base-reverso.webp).
   The back gets the person's name (gold script) and phone (white strip). */
(function (global) {
  "use strict";
  var T = function (s) { return (window.RMI18N && RMI18N.en) ? RMI18N.t(s) : s; };

  var W = 470, H = 296;                 // card ratio 85.6 x 54 mm
  var RW = 1331, RH = 839;              // base-reverso.webp pixel size (drawing coordinates)
  var ORO_A = "#ffe85c", ORO_B = "#ffb800";

  var base = (document.currentScript && document.currentScript.src || "").replace(/[^/]*$/, "");
  var FUENTES = [
    ["JC Name", "fuentes/great-vibes-latin-400-normal.woff2", "400", "normal"],
    ["JC Caps", "fuentes/montserrat-latin-500-normal.woff2", "500", "normal"],
    ["JC Phone", "fuentes/poppins-latin-400-italic.woff2", "400", "italic"],
    ["JC Ref", "fuentes/poppins-latin-600-normal.woff2", "600", "normal"],
    ["JC Ref", "fuentes/poppins-latin-400-normal.woff2", "400", "normal"],
    ["JC Sans", "fuentes/outfit-latin-400-normal.woff2", "400", "normal"],
    ["JC Sans", "fuentes/outfit-latin-600-normal.woff2", "600", "normal"]
  ];
  var img = {};
  function ruta(lado, tema) { var en = window.RMI18N && RMI18N.en ? "-en" : ""; return base + "base-" + lado + (tema && tema !== "azul" ? "-" + tema : "") + en + ".webp?v=4"; }
  function cargarTema(tema) {   // loads the two base images of a colour
    return Promise.all(["frente", "frente-sl", "reverso"].map(function (lado) {
      var k = lado + "-" + (tema || "azul");
      if (img[k]) return Promise.resolve();
      return new Promise(function (ok) {
        var im = new Image(); im.onload = function () { img[k] = im; ok(); }; im.onerror = ok; im.src = ruta(lado, tema);
      });
    }));
  }

  var listas = null;
  function cargarFuentes() {   // fonts + base images
    if (listas) return listas;
    var f = FUENTES.map(function (x) {
      var ff = new FontFace(x[0], "url(" + base + x[1] + ")", { weight: x[2], style: x[3] });
      return ff.load().then(function (y) { document.fonts.add(y); }).catch(function () {});
    });
    listas = Promise.all(f.concat([cargarTema("azul")]));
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

  function ajustar(ctx, texto, fuente, px, maxW) {   // shrink until it fits
    var t = px;
    do { ctx.font = fuente.replace("{px}", t); t -= 1; } while (ctx.measureText(texto).width > maxW && t > 10);
  }

  function base_(canvas, lado, tema) {
    var k = lado + "-" + (tema || "azul"); if (!img[k]) k = lado + "-azul";
    var ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
    ctx.save();
    redondeado(ctx, 0, 0, w, h, w * 0.037); ctx.clip();
    if (img[k]) ctx.drawImage(img[k], 0, 0, w, h); else { ctx.fillStyle = "#0b1e46"; ctx.fillRect(0, 0, w, h); }
    return ctx;
  }

  function frente(canvas) {
    var d = arguments[1] || {};
    var ctx = base_(canvas, d.logo === false ? "frente-sl" : "frente", d.tema);
    ctx.restore();
  }

  function reverso(canvas, datos) {
    var ctx = base_(canvas, "reverso", datos.tema);
    var claro = datos.tema === "blanco";
    ctx.scale(canvas.width / RW, canvas.height / RH);
    frase(ctx, T((datos.frase || "").trim()) || T("La riqueza más grande del mundo es tener a Cristo en nuestro corazón"), claro);
    var franja = datos.franja || (datos.tema === "negro" ? "oro" : "");
    if (franja === "oro") {           // gold band, dark text
      var gb = ctx.createLinearGradient(0, 204, 0, 362);
      gb.addColorStop(0, "#f7d774"); gb.addColorStop(.5, "#e9b83a"); gb.addColorStop(1, "#c08a12");
      ctx.fillStyle = gb; ctx.fillRect(0, 204, RW, 158);
    } else if (franja === "linea") {  // black band framed by gold lines
      ctx.fillStyle = "#000"; ctx.fillRect(0, 204, RW, 158);
      var gl = ctx.createLinearGradient(0, 0, RW, 0);
      gl.addColorStop(0, "rgba(233,184,58,0)"); gl.addColorStop(.15, "#e9b83a"); gl.addColorStop(.85, "#e9b83a"); gl.addColorStop(1, "rgba(233,184,58,0)");
      ctx.fillStyle = gl; ctx.fillRect(0, 204, RW, 4); ctx.fillRect(0, 358, RW, 4);
    }
    versiculo(ctx, datos.verso || VERSO, franja);
    // phone in the white strip
    var tel = (datos.contacto || "").trim();
    ctx.textBaseline = "middle"; ctx.textAlign = "right";
    if (tel) {
      ctx.fillStyle = "#1c2232";
      ajustar(ctx, tel, "italic 400 {px}px 'JC Phone', sans-serif", 50, 1120);
      ctx.textAlign = "center"; ctx.fillText(tel, 668, 467); tel = "";
    } else {
      ctx.fillStyle = "#7d7d7d"; tel = T("Tu número de teléfono aquí");
      ctx.font = "italic 400 40px 'JC Phone', sans-serif";
    }
    if (tel) ctx.fillText(tel, 1250, 467);
    // name: spaced capitals in gold
    var nombre = ((datos.nombre || "").trim() || T("Tu nombre aquí")).toLocaleUpperCase("es");
    ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    var px = 46, esp;
    do { ctx.font = "500 " + px + "px 'JC Caps', sans-serif"; esp = px * 0.32; px -= 1; } while (ancho(ctx, nombre, esp) > 1150 && px > 14);
    var g = ctx.createLinearGradient(0, 590, 0, 636);
    g.addColorStop(0, claro ? "#d9a300" : ORO_A); g.addColorStop(1, claro ? "#a87400" : ORO_B);
    ctx.shadowColor = claro ? "transparent" : "rgba(0,0,0,.55)"; ctx.shadowBlur = claro ? 3 : 8; ctx.shadowOffsetY = claro ? 1 : 3;
    ctx.fillStyle = g; espaciado(ctx, nombre, esp, 655, 632);
    ctx.shadowColor = "transparent"; ctx.textAlign = "center"; ctx.font = "400 26px 'JC Sans', sans-serif";
    ctx.fillStyle = claro ? "rgba(28,34,50,.6)" : "rgba(255,255,255,.6)"; ctx.fillText(T("recursosmisioneros.org"), 665, 800);
    ctx.restore();
  }

  // text with letter spacing, centred on cx (drawn letter by letter, works in every browser)
  function ancho(ctx, t, esp) { var w = 0; for (var i = 0; i < t.length; i++) w += ctx.measureText(t[i]).width; return w + esp * (t.length - 1); }
  function espaciado(ctx, t, esp, cx, y) {
    var x = cx - ancho(ctx, t, esp) / 2;
    for (var i = 0; i < t.length; i++) { ctx.fillText(t[i], x, y); x += ctx.measureText(t[i]).width + esp; }
  }

  var VERSO = { t: T("La bendición del Señor es un tesoro; nunca viene acompañada de tristeza"), r: "Proverbios 10:22 RVC" };

  // verse (italic, in quotes) + reference (bold), centred in the black band
  function versiculo(ctx, v, franja) {
    var t = T((v.t || "").trim().replace(/^["“]|["”]$/g, "")), r = T((v.r || "").trim().replace(/\s+(RVR\s?1909|RVC)$/i, ""));   // no version, saves space
    if (!t) return;
    var pal = ("“" + t + "”" + (r ? "." : "")).split(/\s+/).map(function (w) { return { w: w, b: false }; });
    if (r) pal.push({ w: r.replace(/\s+/g, " "), b: true });   // the reference never splits
    var px = 42, filas, lh;
    function fuente(b) { return b ? "600 " + px + "px 'JC Ref', sans-serif" : "italic 400 " + px + "px 'JC Phone', sans-serif"; }
    function med(p) { ctx.font = fuente(p.b); return ctx.measureText(p.w).width; }
    function partir() {
      var out = [], l = [], w = 0, sp;
      pal.forEach(function (p) {
        ctx.font = fuente(p.b); sp = ctx.measureText(" ").width;
        var m = med(p);
        if (l.length && w + sp + m > 1180) { out.push({ p: l, w: w }); l = []; w = 0; }
        w += (l.length ? sp : 0) + m; l.push(p);
      });
      if (l.length) out.push({ p: l, w: w });
      return out;
    }
    do { filas = partir(); lh = px * 1.28; px -= 1; } while ((filas.length * lh > 138 || filas.length > 4) && px > 16);
    px += 1;
    var cT = franja === "oro" ? "#1a1408" : "#ffffff", cR = franja === "oro" ? "#000000" : franja === "linea" ? "#f2c94c" : "#ffffff";
    ctx.textBaseline = "middle"; ctx.textAlign = "left";
    var y = 283 - (filas.length - 1) * lh / 2;
    filas.forEach(function (f) {
      var x = 665 - f.w / 2;
      f.p.forEach(function (p, i) {
        ctx.font = fuente(p.b); var sp = ctx.measureText(" ").width;
        if (i) x += sp;
        ctx.fillStyle = p.b ? cR : cT; ctx.fillText(p.w, x, y); x += ctx.measureText(p.w).width;
      });
      y += lh;
    });
  }

  // top phrase: one or two centred lines
  function frase(ctx, t, claro) {
    t = t.replace(/\.$/, "");
    var px = 48, l;
    do {
      ctx.font = "400 " + px + "px 'JC Ref', sans-serif";
      l = partirEn(ctx, t, 1150); px -= 1;
    } while (l.length > 2 && px > 20);
    if (l.length === 2) {   // balance the two lines
      var pal = t.split(" "), mejor = null;
      for (var i = 1; i < pal.length; i++) {
        var a = pal.slice(0, i).join(" "), b = pal.slice(i).join(" ");
        var d = Math.abs(ctx.measureText(a).width - ctx.measureText(b).width);
        if (ctx.measureText(a).width <= 1150 && ctx.measureText(b).width <= 1150 && (!mejor || d < mejor.d)) mejor = { a: a, b: b, d: d };
      }
      if (mejor) l = [mejor.a, mejor.b];
    }
    ctx.fillStyle = claro ? "#0e1e48" : "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    var ys = l.length === 1 ? [118] : [88, 147];
    l.forEach(function (x, i) { ctx.fillText(x, 665, ys[i]); });
  }
  function partirEn(ctx, t, maxW) {
    var out = [], l = "";
    t.split(" ").forEach(function (p) {
      var pr = l ? l + " " + p : p;
      if (ctx.measureText(pr).width > maxW && l) { out.push(l); l = p; } else l = pr;
    });
    if (l) out.push(l);
    return out;
  }

  function tarjeta(dibujo, datos, w) {
    var c = document.createElement("canvas"); c.width = w; c.height = Math.round(w * H / W);
    dibujo(c, datos); return c;
  }

  // WhatsApp status, 1080 x 1920
  function estado(canvas, datos) {
    var ctx = canvas.getContext("2d"), k = canvas.width / 1080;
    ctx.save(); ctx.scale(k, k);
    var g = ctx.createLinearGradient(0, 0, 0, 1920);
    // contrast: dark cards on a light background, the white card on dark blue
    var claro = datos.tema !== "blanco";   // true = light background
    var FONDO = claro ? ["#fbf9f4", "#ebe5d8"] : ["#0d1f4a", "#050c1f"];
    g.addColorStop(0, FONDO[0]); g.addColorStop(1, FONDO[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    ctx.textAlign = "center";
    var go = ctx.createLinearGradient(0, 140, 0, 260);
    go.addColorStop(0, claro ? "#d9a300" : ORO_A); go.addColorStop(1, claro ? "#a87400" : ORO_B);
    ctx.fillStyle = go; ctx.font = "400 120px 'JC Name', cursive";
    ctx.fillText(T("Esto es para ti"), 540, 290);
    ctx.shadowColor = claro ? "rgba(13,24,48,.35)" : "rgba(0,0,0,.55)"; ctx.shadowBlur = 60; ctx.shadowOffsetY = 30;
    var f = tarjeta(frente, datos, 900), r = tarjeta(reverso, datos, 900);
    ctx.drawImage(f, 90, 400);
    ctx.drawImage(r, 90, 400 + f.height + 60);
    ctx.shadowColor = "transparent";
    var y = 400 + 2 * f.height + 60 + 150;
    ctx.fillStyle = claro ? "#0e1e48" : "#ffffff"; ctx.font = "600 46px 'JC Sans', sans-serif";
    ctx.fillText(T("Jesús te ama. ¿Quieres conocerlo?"), 540, y);
    var tel = (datos.contacto || "").trim();
    ctx.fillStyle = claro ? "#a87400" : ORO_B;
    if (tel) { ajustar(ctx, T("Escríbeme: ") + tel, "600 {px}px 'JC Sans', sans-serif", 52, 960); ctx.fillText(T("Escríbeme: ") + tel, 540, y + 80); }
    else { ctx.font = "400 40px 'JC Sans', sans-serif"; ctx.fillText(T("recursosmisioneros.org"), 540, y + 80); }
    ctx.restore();
  }

  global.JesusCard = { W: W, H: H, cargarFuentes: cargarFuentes, cargarTema: cargarTema, frente: frente, reverso: reverso, estado: estado };
})(window);
