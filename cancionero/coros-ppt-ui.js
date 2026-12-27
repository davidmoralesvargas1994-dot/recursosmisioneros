/* Coros en PowerPoint: list + Office online viewer, and "download all" as one ZIP built in the browser.
   Files live in /cancionero/ppt/ (one .pptx per song, see coros-ppt.js). The ZIP is assembled here because
   the hosting limit is 25 MiB per file and the full set is ~47 MB. PPTX files are already compressed, so
   the ZIP uses "store" (no compression): fast and light on phones. */
(function () {
  var L = window.COROS_PPT || [], S = window.CANCIONES || [];
  var EN = function () { return !!(window.RMI18N && window.RMI18N.en); };
  var T = function (es, en) { return EN() ? en : es; };
  var $ = function (id) { return document.getElementById(id); };
  var BG = "oscuro"; try { BG = localStorage.getItem("rm_ppt_bg") === "claro" ? "claro" : "oscuro"; } catch (e) {}
  function base() { return location.origin + (BG === "claro" ? "/cancionero/ppt-claro/" : "/cancionero/ppt/"); }
  function bgUI() {
    Array.prototype.forEach.call(document.querySelectorAll(".cpbg button"), function (b) {
      var on = b.getAttribute("data-bg") === BG; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
    });
  }
  function cover() {
    var k = document.querySelector("#coros-ppt .stk"); if (!k) return;
    k.classList.toggle("claro", BG === "claro");
    k.querySelector(".s1").src = "/img/coros-ppt-" + BG + "-1.webp"; k.querySelector(".s2").src = "/img/coros-ppt-" + BG + "-2.webp";
    var a = $("cpv-all"); if (a && !busy) a.innerHTML = "⬇ <span>" + T("Descargar los 205 · fondo " + BG, "Download all 205 · " + (BG === "claro" ? "light" : "dark")) + "</span>";
  }
  function setBG(v) { BG = v; try { localStorage.setItem("rm_ppt_bg", v); } catch (e) {} bgUI(); cover(); if (cur && !$("cpv").hidden) show(cur.n); }
  function title(x) { var s = S[x.n - 1]; return s && s.n === x.n ? s.t : x.z.replace(/^\d+ - |\.pptx$/g, ""); }
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }

  /* ---------- Viewer ---------- */
  var cur = null;
  function list(q) {
    q = norm(q).trim();
    var h = "", c = 0;
    L.forEach(function (x) {
      var t = title(x);
      if (q && norm(t).indexOf(q) < 0 && String(x.n) !== q) return;
      c++;
      h += '<button type="button" data-n="' + x.n + '"' + (cur && cur.n === x.n ? ' class="on"' : "") + '><b>' + x.n + "</b><span>" + t + "</span></button>";
    });
    $("cpv-l").innerHTML = h || '<p class="no">' + T("No se encontraron coros.", "No songs found.") + "</p>";
    $("cpv-c").textContent = c + " " + T("coros", "songs");
  }
  function show(n) {
    var x = L[n - 1]; if (!x) return; cur = x;
    var url = base() + x.f;
    $("cpv-t").textContent = x.n + ". " + title(x);
    $("cpv-f").src = "https://view.officeapps.live.com/op/embed.aspx?src=" + encodeURIComponent(url);
    $("cpv-d").href = url; $("cpv-d").setAttribute("download", x.z);
    $("cpv").classList.add("sel");
    Array.prototype.forEach.call($("cpv-l").querySelectorAll("button"), function (b) { b.classList.toggle("on", +b.getAttribute("data-n") === x.n); });
  }
  function open() {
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
  function zip(files) { // files: [{name, data:Uint8Array}]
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
  var busy = false;
  function downloadAll(btn) {
    if (busy) return; busy = true;
    var lbl = btn.innerHTML, done = 0, out = new Array(L.length), i = 0, fail = 0;
    btn.classList.add("busy");
    function upd() { btn.innerHTML = T("Preparando ZIP… ", "Preparing ZIP… ") + Math.round(done / L.length * 100) + "%"; }
    upd();
    function worker() {
      if (i >= L.length) return Promise.resolve();
      var k = i++, x = L[k];
      return fetch(base() + x.f).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function (b) { out[k] = { name: "205 Coros en PowerPoint - Fondo " + (BG === "claro" ? "claro" : "oscuro") + " - Recursos Misioneros/" + x.z, data: new Uint8Array(b) }; })
        .catch(function () { fail++; })
        .then(function () { done++; upd(); return worker(); });
    }
    Promise.all([worker(), worker(), worker(), worker()]).then(function () {
      if (fail) throw new Error("fail");
      var blob = zip(out), a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = "205-Coros-PowerPoint-Fondo-" + (BG === "claro" ? "Claro" : "Oscuro") + "-RecursosMisioneros.zip";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
      try { navigator.sendBeacon && navigator.sendBeacon("/api/evento", new Blob([JSON.stringify([{ t: "descarga", v: "coros-ppt-zip-" + BG }])], { type: "application/json" })); } catch (e) {}
      btn.innerHTML = T("¡Listo! ✓", "Done! ✓");
    }).catch(function () {
      btn.innerHTML = T("Revisa tu conexión e intenta de nuevo", "Check your connection and try again");
    }).then(function () {
      busy = false; btn.classList.remove("busy");
      setTimeout(function () { btn.innerHTML = lbl; }, 4000);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!$("cpv")) return;
    bgUI(); cover();
    Array.prototype.forEach.call(document.querySelectorAll(".cpsel .cpbg"), function (g) {
      g.addEventListener("click", function (e) { var b = e.target.closest("button[data-bg]"); if (b && !busy) setBG(b.getAttribute("data-bg")); });
    });
    $("cpp-ver").onclick = open;
    $("cpp-dl").onclick = function () {
      if (busy) return;
      var op = $("cpp-op"), on = op.hidden; op.hidden = !on; this.setAttribute("aria-expanded", on);
    };
    $("cpp-op").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-bg]"); if (!b || busy) return;
      setBG(b.getAttribute("data-bg")); this.hidden = true; $("cpp-dl").setAttribute("aria-expanded", "false");
      downloadAll($("cpp-dl"));
    });
    $("cpv-all").onclick = function () { downloadAll(this); };
    $("cpv-x").onclick = close;
    $("cpv-b").onclick = function () { $("cpv").classList.remove("sel"); $("cpv-f").src = "about:blank"; cur = null; list($("cpv-q").value); };
    $("cpv-q").oninput = function () { list(this.value); };
    $("cpv-l").onclick = function (e) { var b = e.target.closest("button[data-n]"); if (b) show(+b.getAttribute("data-n")); };
    $("cpv").addEventListener("click", function (e) { if (e.target === this) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("cpv").hidden) close(); });
  });
})();
