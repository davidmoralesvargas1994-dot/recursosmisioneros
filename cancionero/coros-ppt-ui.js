/* Coros en PowerPoint (Vol. 1 and Vol. 2): list + own slide viewer (drawn as SVG, instant and sharp), light/dark background,
   and "download all" as one ZIP built in the browser (hosting allows max 25 MiB per file).
   PPTX files are already compressed, so the ZIP uses "store" (no compression). */
(function () {
  var S = window.CANCIONES || [];
  var COLS = {
    v1: { list: window.COROS_PPT || [], dirs: { oscuro: "/cancionero/ppt/", claro: "/cancionero/ppt-claro/" }, vol: "1",
          title: function (x) { var s = S[x.n - 1]; return s && s.n === x.n ? s.t : x.z.replace(/^\d+ - |\.pptx$/g, ""); } },
    v2: { list: window.COROS_PPT2 || [], dirs: { oscuro: "/cancionero/ppt2/", claro: "/cancionero/ppt2-claro/" }, vol: "2",
          title: function (x) { return x.t || x.z.replace(/^\d+ - |\.pptx$/g, ""); } }
  };
  var C = COLS.v1;
  // Raise when the PPTX files change, so browsers do not show an old copy (and rebuild coros-diapos.js)
  var VER = "?v=2";
  var EN = function () { return !!(window.RMI18N && window.RMI18N.en); };
  var T = function (es, en) { return EN() ? en : es; };
  var $ = function (id) { return document.getElementById(id); };
  var BG = "oscuro"; try { BG = localStorage.getItem("rm_ppt_bg") === "claro" ? "claro" : "oscuro"; } catch (e) {}
  function base(col) { return location.origin + (col || C).dirs[BG]; }
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[¿¡?!.,]/g, ""); }
  var cur = null, busy = false;

  function bgUI() {
    Array.prototype.forEach.call(document.querySelectorAll(".cpsel .cpbg button"), function (b) {
      var on = b.getAttribute("data-bg") === BG; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    });
  }
  function allLabel() {
    var a = $("cpv-all"); if (a && !busy) a.innerHTML = "⬇ <span>" + T("Descargar los " + C.list.length + " · fondo " + BG, "Download all " + C.list.length + " · " + (BG === "claro" ? "light" : "dark")) + "</span>";
  }
  function cover() {
    // front slide = chosen background, back slide = the other one, so both styles are visible
    [["#coros-ppt .stk", "coros-ppt-"], ["#coros-ppt-vol2 .stk", "coros-ppt2-"]].forEach(function (c) {
      var k = document.querySelector(c[0]); if (!k) return;
      var o = BG === "claro" ? "oscuro" : "claro", s1 = k.querySelector(".s1"), s2 = k.querySelector(".s2");
      s1.src = "/img/" + c[1] + BG + "-1.webp"; s2.src = "/img/" + c[1] + o + "-1.webp";
      s1.classList.toggle("lt", BG === "claro"); s2.classList.toggle("lt", o === "claro");
    });
    allLabel();
  }
  function setBG(v) { BG = v; try { localStorage.setItem("rm_ppt_bg", v); } catch (e) {} bgUI(); cover(); if (cur && !$("cpv").hidden) show(cur.n); }

  /* ---------- Viewer ---------- */
  function list(q) {
    q = norm(q).trim();
    var h = "", c = 0;
    C.list.forEach(function (x) {
      var t = C.title(x);
      if (q && norm(t).indexOf(q) < 0 && String(x.n) !== q) return;
      c++;
      h += '<button type="button" data-n="' + x.n + '"' + (cur && cur.n === x.n ? ' class="on"' : "") + '><b>' + x.n + "</b><span>" + t + "</span></button>";
    });
    $("cpv-l").innerHTML = h || '<p class="no">' + T("No se encontraron coros.", "No songs found.") + "</p>";
    $("cpv-c").textContent = c + " " + T("coros", "songs");
  }
  /* Slides: same measures and colours as the PPTX, on a 1280 x 720 canvas */
  var COL = { oscuro: { v1: ["#0B1D35", "#F5C344", "#E1B750", "#FFFFFF", "#B9C8D9", "#FFBF00"], v2: ["#0B1D35", "#F6C343", "#F6C343", "#FFFFFF", "#B8C7D8", "#FFBF00"] },
              claro: { v1: ["#FFFFFF", "#0B1D35", "#9B6900", "#0B1D35", "#52687D", "#986200"] } };
  COL.claro.v2 = COL.claro.v1;
  var DATA = null, P = null, pi = 0;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function data() {
    if (!DATA) DATA = new Promise(function (ok, no) {
      if (window.COROS_SLIDES) return ok(window.COROS_SLIDES);
      var s = document.createElement("script"); s.src = "/cancionero/coros-diapos.js?v=1";
      s.onload = function () { ok(window.COROS_SLIDES); }; s.onerror = function () { s.remove(); DATA = null; no(); }; document.head.appendChild(s);
    });
    return DATA;
  }
  function svg(d, i, n, k) {
    var c = COL[BG][k], sl = d[i + 1], L = sl.slice(1), y0 = 364 - L.length * 36, N = d.length - 1;
    function t(x, y, sz, col, txt, more) { return '<text x="' + x + '" y="' + y + '" font-size="' + sz + '" fill="' + col + '" text-anchor="middle" ' + (more || 'font-weight="700"') + ">" + txt + "</text>"; }
    return '<svg viewBox="0 0 1280 720" role="img" aria-label="' + esc((sl[0] ? sl[0] + ". " : "") + L.join(" ")) + '"><rect width="1280" height="720" fill="' + c[0] + '"/>' +
      t(640, 65.5, 33.33, c[1], esc(d[0])) + (sl[0] ? t(640, 109.2, 20, c[2], esc(sl[0])) : "") +
      L.map(function (l, j) { return t(640, y0 + j * 72 + 53.2, 48, c[3], esc(l), 'font-weight="700" class="ly"'); }).join("") +
      t(640, 677.8, 16, c[4], "Canto " + ("00" + n).slice(-3) + "&#160; · &#160;" + (i + 1) + "/" + N, "") +
      '<text x="1192" y="691.8" font-size="14.67" font-weight="700" fill="' + c[3] + '" text-anchor="end">Www.<tspan fill="' + c[5] + '">RecursosMisioneros</tspan>.Org</text>' +
      '<image href="/img/coros-logo-' + BG + '.webp" x="1199" y="652" width="51" height="51"/></svg>';
  }
  // Phones without Arial use another font: keep long lines inside the slide
  function fit(el) { Array.prototype.forEach.call(el.querySelectorAll(".ly"), function (t) { if (t.getComputedTextLength() > 1200) { t.setAttribute("textLength", 1200); t.setAttribute("lengthAdjust", "spacingAndGlyphs"); } }); }
  function key() { return C === COLS.v2 ? "v2" : "v1"; }
  function slides(n) {
    var f = $("cpv-f"), k = key(); if (!window.COROS_SLIDES) f.innerHTML = '<p class="nt">' + T("Abriendo…", "Opening…") + "</p>";
    data().then(function (D) {
      if (!cur || cur.n !== n || key() !== k) return;
      var d = D[k][n - 1], h = "";
      for (var i = 0; i < d.length - 1; i++) h += '<button type="button" data-i="' + i + '" aria-label="' + T("Ampliar diapositiva ", "Enlarge slide ") + (i + 1) + '">' + svg(d, i, n, k) + "</button>";
      f.innerHTML = h; f.scrollTop = 0; fit(f);
    }).catch(function () { if (cur && cur.n === n) f.innerHTML = '<p class="nt">' + T("No se pudo abrir. Revisa tu conexión e intenta de nuevo.", "Could not open. Check your connection and try again.") + "</p>"; });
  }
  /* Full screen: arrows, swipe, tap, keyboard or remote control */
  var quietT = 0;
  function wake() { if (!P) return; P.classList.remove("quiet"); clearTimeout(quietT); quietT = setTimeout(function () { P.classList.add("quiet"); }, 3000); }
  function paint() {
    var d = window.COROS_SLIDES[key()][cur.n - 1], N = d.length - 1; pi = Math.max(0, Math.min(N - 1, pi));
    P.style.background = COL[BG][key()][0]; P.firstChild.innerHTML = svg(d, pi, cur.n, key()); fit(P);
    P.querySelector(".aa").disabled = pi === 0; P.querySelector(".bb").disabled = pi === N - 1;
  }
  function step(k) { pi += k; paint(); }
  function present(i) {
    if (!cur || !window.COROS_SLIDES) return;
    if (!P) {
      P = document.createElement("div"); P.className = "cps"; P.hidden = true; P.setAttribute("role", "dialog"); P.setAttribute("aria-modal", "true"); P.setAttribute("data-no-i18n", "");
      P.innerHTML = '<div></div><button type="button" class="xx">✕</button><button type="button" class="aa">‹</button><button type="button" class="bb">›</button>';
      document.body.appendChild(P);
      P.querySelector(".xx").onclick = unpresent; P.querySelector(".aa").onclick = function () { step(-1); }; P.querySelector(".bb").onclick = function () { step(1); };
      var x0 = null, y0 = 0, sw = 0;
      P.addEventListener("touchstart", function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; wake(); }, { passive: true });
      P.addEventListener("touchend", function (e) { if (x0 === null) return; var t = e.changedTouches[0], dx = t.clientX - x0; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(t.clientY - y0)) { sw = Date.now(); step(dx < 0 ? 1 : -1); } x0 = null; }, { passive: true });
      P.addEventListener("click", function (e) { if (e.target.closest("button") || Date.now() - sw < 400) return; step(e.clientX < innerWidth / 3 ? -1 : 1); });
      P.addEventListener("mousemove", wake);
      document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement && !P.hidden) unpresent(); });
    }
    P.setAttribute("aria-label", T("Diapositivas a pantalla completa", "Full-screen slides"));
    P.querySelector(".xx").setAttribute("aria-label", T("Cerrar", "Close")); P.querySelector(".aa").setAttribute("aria-label", T("Anterior", "Previous")); P.querySelector(".bb").setAttribute("aria-label", T("Siguiente", "Next"));
    pi = i || 0; P.hidden = false; paint(); wake(); P.querySelector(".xx").focus({ preventScroll: true });
    if (P.requestFullscreen) P.requestFullscreen({ navigationUI: "hide" }).then(function () { if (screen.orientation && screen.orientation.lock && matchMedia("(pointer:coarse)").matches) return screen.orientation.lock("landscape"); }).catch(function () {});
  }
  function unpresent() { if (!P || P.hidden) return; P.hidden = true; clearTimeout(quietT); if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); var b = $("cpv-f").querySelector('[data-i="' + pi + '"]'); if (b) b.focus({ preventScroll: false }); }
  function show(n) {
    var x = C.list[n - 1]; if (!x) return; cur = x;
    var url = base() + x.f + VER;
    $("cpv-t").textContent = x.n + ". " + C.title(x);
    slides(x.n);
    $("cpv-d").href = url; $("cpv-d").setAttribute("download", x.z);
    $("cpv-p").textContent = T("⛶ Pantalla completa", "⛶ Full screen");
    $("cpv").classList.add("sel");
    Array.prototype.forEach.call($("cpv-l").querySelectorAll("button"), function (b) { b.classList.toggle("on", +b.getAttribute("data-n") === x.n); });
  }
  function open(key) {
    if (C !== COLS[key]) { C = COLS[key]; cur = null; $("cpv-q").value = ""; $("cpv-f").innerHTML = ""; $("cpv").classList.remove("sel"); }
    $("cpv-h").textContent = T("Coros en PowerPoint · Vol. ", "Songs in PowerPoint · Vol. ") + C.vol;
    allLabel();
    data().catch(function () {});
    $("cpv").hidden = false; document.documentElement.style.overflow = "hidden";
    var g = document.querySelector(".cpsel .cpbg"); if (g) { g.classList.remove("hint"); void g.offsetWidth; g.classList.add("hint"); }
    list($("cpv-q").value);
    if (!cur && matchMedia("(min-width:900px)").matches) show(1);
    setTimeout(function () { try { $("cpv-q").focus({ preventScroll: true }); } catch (e) {} }, 50);
  }
  function close() { $("cpv").hidden = true; document.documentElement.style.overflow = ""; $("cpv-f").innerHTML = ""; $("cpv").classList.remove("sel"); cur = null; }

  /* ---------- ZIP (store) ---------- */
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function dosTime(d) { return { t: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), d: ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate() }; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], cen = [], off = 0, dt = dosTime(new Date());
    files.forEach(function (f) {
      var nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, dt.t, true); h.setUint16(12, dt.d, true); h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true);
      h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
      parts.push(h.buffer, nm, f.data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, dt.t, true); c.setUint16(14, dt.d, true); c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true);
      c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cen.push(c.buffer, nm);
      off += 30 + nm.length + sz;
    });
    var cs = cen.reduce(function (a, b) { return a + b.byteLength; }, 0);
    var e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(cen, [e.buffer]), { type: "application/zip" });
  }
  function downloadAll(btn, col) {
    if (busy) return; busy = true;
    var L = col.list, lbl = btn.innerHTML, done = 0, out = new Array(L.length), i = 0, fail = 0, b0 = base(col);
    var fondo = BG === "claro" ? "claro" : "oscuro", Fondo = BG === "claro" ? "Claro" : "Oscuro";
    btn.classList.add("busy");
    function upd() { btn.innerHTML = T("Preparando ZIP… ", "Preparing ZIP… ") + Math.round(done / L.length * 100) + "%"; }
    upd();
    function worker() {
      if (i >= L.length) return Promise.resolve();
      var k = i++, x = L[k];
      return fetch(b0 + x.f + VER).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function (b) { out[k] = { name: L.length + " Coros en PowerPoint Vol " + col.vol + " - Fondo " + fondo + " - Recursos Misioneros/" + x.z, data: new Uint8Array(b) }; })
        .catch(function () { fail++; })
        .then(function () { done++; upd(); return worker(); });
    }
    Promise.all([worker(), worker(), worker(), worker()]).then(function () {
      if (fail) throw new Error("fail");
      var blob = zip(out), a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = L.length + "-Coros-PowerPoint-Vol" + col.vol + "-Fondo-" + Fondo + "-RecursosMisioneros.zip";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
      try { navigator.sendBeacon && navigator.sendBeacon("/api/evento", new Blob([JSON.stringify([{ t: "descarga", v: "coros-ppt-vol" + col.vol + "-zip-" + BG }])], { type: "application/json" })); } catch (e) {}
      btn.innerHTML = T("¡Listo! ✓", "Done! ✓");
    }).catch(function () {
      btn.innerHTML = T("Revisa tu conexión e intenta de nuevo", "Check your connection and try again");
    }).then(function () {
      busy = false; btn.classList.remove("busy");
      setTimeout(function () { btn.innerHTML = lbl; allLabel(); }, 4000);
    });
  }
  function band(key, verId, dlId, opId) {
    var col = COLS[key], dl = $(dlId), op = $(opId);
    if (!$(verId) || !col.list.length) return;
    $(verId).onclick = function () { open(key); };
    dl.onclick = function () { if (busy) return; var on = op.hidden; op.hidden = !on; this.setAttribute("aria-expanded", on); };
    op.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-bg]"); if (!b || busy) return;
      setBG(b.getAttribute("data-bg")); op.hidden = true; dl.setAttribute("aria-expanded", "false");
      downloadAll(dl, col);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!$("cpv")) return;
    bgUI(); cover();
    band("v1", "cpp-ver", "cpp-dl", "cpp-op");
    band("v2", "cpp2-ver", "cpp2-dl", "cpp2-op");
    Array.prototype.forEach.call(document.querySelectorAll(".cpsel .cpbg"), function (g) {
      g.addEventListener("click", function (e) { var b = e.target.closest("button[data-bg]"); if (b && !busy) setBG(b.getAttribute("data-bg")); });
    });
    $("cpv-all").onclick = function () { downloadAll(this, C); };
    $("cpv-x").onclick = close;
    $("cpv-p").onclick = function () { present(0); };
    $("cpv-f").onclick = function (e) { var b = e.target.closest("button[data-i]"); if (b) present(+b.getAttribute("data-i")); };
    $("cpv-b").onclick = function () { $("cpv").classList.remove("sel"); $("cpv-f").innerHTML = ""; cur = null; list($("cpv-q").value); };
    $("cpv-q").oninput = function () { list(this.value); };
    $("cpv-l").onclick = function (e) { var b = e.target.closest("button[data-n]"); if (b) show(+b.getAttribute("data-n")); };
    $("cpv").addEventListener("click", function (e) { if (e.target === this) close(); });
    document.addEventListener("keydown", function (e) {
      if (P && !P.hidden) {
        if (e.key === "Escape") unpresent();
        else if (/^(ArrowRight|ArrowDown|PageDown)$/.test(e.key) || e.key === " " && !e.target.closest("button")) step(1);
        else if (/^(ArrowLeft|ArrowUp|PageUp)$/.test(e.key)) step(-1); else return;
        wake(); e.preventDefault(); return;
      }
      if (e.key === "Escape" && !$("cpv").hidden) close(); });
  });
})();
