/* Coros en PowerPoint (Vol. 1 and Vol. 2): list + Office online viewer, light/dark background,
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
  // Raise when the PPTX files change, so browsers and the Office viewer do not show an old copy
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
  function show(n) {
    var x = C.list[n - 1]; if (!x) return; cur = x;
    var url = base() + x.f + VER;
    $("cpv-t").textContent = x.n + ". " + C.title(x);
    $("cpv-f").src = "https://view.officeapps.live.com/op/embed.aspx?src=" + encodeURIComponent(url);
    $("cpv-d").href = url; $("cpv-d").setAttribute("download", x.z);
    $("cpv").classList.add("sel");
    Array.prototype.forEach.call($("cpv-l").querySelectorAll("button"), function (b) { b.classList.toggle("on", +b.getAttribute("data-n") === x.n); });
  }
  function open(key) {
    if (C !== COLS[key]) { C = COLS[key]; cur = null; $("cpv-q").value = ""; $("cpv-f").src = "about:blank"; $("cpv").classList.remove("sel"); }
    $("cpv-h").textContent = T("Coros en PowerPoint · Vol. ", "Songs in PowerPoint · Vol. ") + C.vol;
    allLabel();
    $("cpv").hidden = false; document.documentElement.style.overflow = "hidden";
    var g = document.querySelector(".cpsel .cpbg"); if (g) { g.classList.remove("hint"); void g.offsetWidth; g.classList.add("hint"); }
    list($("cpv-q").value);
    if (!cur && matchMedia("(min-width:900px)").matches) show(1);
    setTimeout(function () { try { $("cpv-q").focus({ preventScroll: true }); } catch (e) {} }, 50);
  }
  function close() { $("cpv").hidden = true; document.documentElement.style.overflow = ""; $("cpv-f").src = "about:blank"; $("cpv").classList.remove("sel"); cur = null; }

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
    $("cpv-b").onclick = function () { $("cpv").classList.remove("sel"); $("cpv-f").src = "about:blank"; cur = null; list($("cpv-q").value); };
    $("cpv-q").oninput = function () { list(this.value); };
    $("cpv-l").onclick = function (e) { var b = e.target.closest("button[data-n]"); if (b) show(+b.getAttribute("data-n")); };
    $("cpv").addEventListener("click", function (e) { if (e.target === this) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("cpv").hidden) close(); });
  });
})();
