/* Download the 9 "El Camino a Cristo" presentations as one ZIP (built in the browser). */
(function () {
  var F = ["1-amor-supremo", "2-cristo-nuestra-unica-esperanza", "3-un-poder-misterioso-que-convence", "4-para-obtener-la-paz-interior", "5-la-consagracion", "6-maravillas-obradas-por-la-fe", "7-como-lograr-una-magnifica-renovacion", "8-el-secreto-del-crecimiento", "9-el-gozo-de-la-colaboracion", "10-los-dos-lenguajes-de-la-providencia", "11-puede-el-hombre-comunicarse-con-la-divinidad", "12-que-debe-hacerse-con-la-duda", "13-la-fuente-de-regocijo-y-felicidad"];
  var NO_EN = { "10-los-dos-lenguajes-de-la-providencia": 1, "11-puede-el-hombre-comunicarse-con-la-divinidad": 1, "12-que-debe-hacerse-con-la-duda": 1, "13-la-fuente-de-regocijo-y-felicidad": 1 };
  function en() { return (document.documentElement.lang || "").indexOf("en") === 0; }
  function T(es, e) { return en() ? e : es; }
  var CRC = (function () { var t = new Uint32Array(256); for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], cen = [], off = 0, d = new Date();
    var tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length, h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true);
      h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nm.length, true);
      parts.push(h.buffer, nm, f.data);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(12, tm, true); c.setUint16(14, dt, true);
      c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cen.push(c.buffer, nm); off += 30 + nm.length + sz;
    });
    var cs = cen.reduce(function (a, b) { return a + b.byteLength; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(cen, [e.buffer]), { type: "application/zip" });
  }
  var busy = false;
  function run(btn) {
    if (busy) return; busy = true;
    var E = en(), lbl = btn.innerHTML, done = 0, out = [], i = 0;
    btn.classList.add("busy");
    function upd() { btn.textContent = T("Preparando ZIP… ", "Preparing ZIP… ") + Math.round(done / F.length * 100) + "%"; }
    upd();
    function worker() {
      if (i >= F.length) return Promise.resolve();
      var k = i++, n = "camino-a-cristo-" + F[k] + (E && !NO_EN[F[k]] ? "-en" : "") + ".pptx";
      return fetch("/presentaciones/" + n).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then(function (b) { out[k] = { name: n, data: new Uint8Array(b) }; done++; upd(); return worker(); });
    }
    Promise.all([worker(), worker(), worker()]).then(function () {
      var a = document.createElement("a"); a.href = URL.createObjectURL(zip(out));
      a.download = E ? "Steps-to-Christ-13-PowerPoint-Presentations-RecursosMisioneros.zip" : "El-Camino-a-Cristo-13-Presentaciones-PowerPoint-RecursosMisioneros.zip";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
      btn.textContent = T("✓ Descarga lista", "✓ Download ready");
      try { fetch("/api/evento", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ t: "descarga", v: "camino-a-cristo-pack.zip" }) }); } catch (x) {}
    }).catch(function () { btn.textContent = T("No se pudo descargar. Intenta de nuevo.", "Download failed. Please try again."); })
      .then(function () { setTimeout(function () { btn.innerHTML = lbl; btn.classList.remove("busy"); busy = false; }, 2500); });
  }
  document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-camino-pack]"); if (b) { e.preventDefault(); run(b); } });
})();
