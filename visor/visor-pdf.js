/* On-page PDF reader: the "Ver" buttons open the book here instead of handing the file to the
   phone (Android browsers and the app download PDFs because they have no built-in reader).
   Handles every link to a PDF of this site that has no "download" attribute.
   Opens fast: only the pages on screen are requested (byte ranges); the whole file is saved afterwards for offline use.
   Always sharp: pages are drawn again at the screen resolution after every zoom (buttons, two fingers or double tap). Uses pdf.js (Apache 2.0). */
(function () {
  var EN = function () { return !!(window.RMI18N && window.RMI18N.en); }, T = function (a, b) { return EN() ? b : a; };
  var box = null, body, elP, elZ, doc = null, task = null, io = null, pages = [], zoom = 1, ratio = 1.414, MAXZ = 5, pinch = null, ctl = null, last = null, run = 0, pushed = false;
  var CSS = ".vpdf{position:fixed;inset:0;z-index:2147482000;display:flex;flex-direction:column;background:#3a4152;font-family:Outfit,system-ui,sans-serif}" +
    ".vpdf[hidden]{display:none}.vpdf .bar{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;background:#0f182e;color:#fff}" +
    ".vpdf .ti{flex:1;min-width:0;font-weight:700;font-size:16px;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".vpdf .pg{font-size:14px;color:#d5dcec;white-space:nowrap;font-variant-numeric:tabular-nums}" +
    ".vpdf button{height:44px;min-width:44px;border:0;border-radius:12px;background:#24304f;color:#fff;font:700 20px Outfit,system-ui,sans-serif;cursor:pointer}.vpdf button:disabled{opacity:.4}" +
    ".vpdf button:focus-visible{outline:3px solid #f5c518;outline-offset:2px}.vpdf .bd{position:relative;flex:1;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-x pan-y;padding:10px 0 calc(20px + env(safe-area-inset-bottom));outline:0}" +
    ".vpdf .p{position:relative;width:calc(var(--w)*1px);height:calc(var(--w)*var(--r)*1px);margin:0 auto 10px;background:#fff;box-shadow:0 4px 16px rgba(0,0,0,.35);overflow:hidden}.vpdf canvas{display:block;width:100%;height:100%}.vpdf .p a{position:absolute}" +
    ".vpdf .msg{max-width:420px;margin:22vh auto 0;padding:0 24px;text-align:center;color:#fff;font-size:17px;line-height:1.5}.vpdf .msg i{display:block;height:8px;margin:14px 0 0;border-radius:9px;background:#24304f;overflow:hidden}.vpdf .msg i b{display:block;height:100%;width:0;background:#f5c518}" +
    ".vpdf .msg button{margin-top:16px;padding:0 22px;font-size:16px;background:#f5c518;color:#0f182e}";
  function build() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    box = document.createElement("div"); box.className = "vpdf"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("data-no-i18n", "");
    box.innerHTML = '<div class="bar"><span class="ti"></span><span class="pg" aria-live="off"></span><button type="button" class="zm">−</button><button type="button" class="zp">+</button><button type="button" class="cl">✕</button></div><div class="bd" tabindex="0"></div>';
    document.body.appendChild(box); body = box.querySelector(".bd"); elP = box.querySelector(".pg");
    box.querySelector(".cl").onclick = function () { close(false); };
    box.querySelector(".zm").onclick = function () { setZoom(zoom / 1.4); }; box.querySelector(".zp").onclick = function () { setZoom(zoom * 1.4); };
    body.addEventListener("scroll", count, { passive: true }); gestures();
    var rt; addEventListener("resize", function () { if (!doc || box.hidden) return; clearTimeout(rt); rt = setTimeout(function () { layout(); }, 200); });
    document.addEventListener("keydown", function (e) { if (box.hidden) return; e.stopImmediatePropagation(); if (e.key === "Escape") close(false);
      if (e.key === "Tab") { var f = [].slice.call(box.querySelectorAll("button:not(:disabled),.bd")), a = f.indexOf(document.activeElement); e.preventDefault(); f[(a + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } }, true);
    addEventListener("popstate", function () { if (!box.hidden && pushed) { pushed = false; close(true); } });
  }
  function lib(cb, no) {
    if (window.pdfjsLib) return cb();
    var s = document.createElement("script"); s.src = "/visor/pdf.min.js?v=1"; s.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = "/visor/pdf.worker.min.js?v=1"; cb(); }; s.onerror = function () { s.remove(); no(); }; document.head.appendChild(s);
  }
  function open(url, title, at) {
    if (!box) build();
    var me = ++run; last = document.activeElement; zoom = 1; drop();
    box.querySelector(".ti").textContent = title; box.setAttribute("aria-label", title); elP.textContent = "";
    box.querySelector(".cl").setAttribute("aria-label", T("Cerrar", "Close")); box.querySelector(".zm").setAttribute("aria-label", T("Alejar", "Zoom out")); box.querySelector(".zp").setAttribute("aria-label", T("Acercar", "Zoom in"));
    body.innerHTML = '<div class="msg" role="status">' + T("Abriendo…", "Opening…") + "<i><b></b></i></div>";
    if (box.hidden) { box._ov = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden"; box.hidden = false; try { history.pushState({ vpdf: 1 }, "", location.href); pushed = true; } catch (e) {} }
    box.querySelector(".cl").focus();
    var bad = function () {
      if (me !== run) return; body.innerHTML = '<div class="msg" role="alert">' + T("No se pudo abrir. Revisa tu conexión a internet.", "Could not open it. Check your internet connection.") + '<br><button type="button">' + T("Intentar de nuevo", "Try again") + "</button></div>";
      body.querySelector("button").onclick = function () { open(url, title, at); };
    };
    lib(function () {
      if (me !== run) return;
      source(url).then(function (o) {
      if (me !== run) throw 0;
      o.isEvalSupported = false; task = window.pdfjsLib.getDocument(o);
      task.onProgress = function (p) { var b = body.querySelector(".msg b"); if (b && p.total) b.style.width = Math.min(100, p.loaded / p.total * 100) + "%"; };
      return task.promise; }).then(function (d) { return d.getPage(1).then(function (p1) {
        if (me !== run) return; doc = d; var v = p1.getViewport({ scale: 1 }); ratio = v.height / v.width;
        body.innerHTML = ""; pages = [];
        for (var i = 1; i <= d.numPages; i++) { var e = document.createElement("div"); e.className = "p"; e.setAttribute("role", "img"); e.setAttribute("aria-label", T("Página ", "Page ") + i); body.appendChild(e); pages.push({ el: e, n: i, r: ratio, w: 0, job: null }); }
        layout(); body.scrollTop = at > 1 && pages[at - 1] ? pages[at - 1].el.offsetTop - 6 : 0; count(); keep(url, me);
      }); }).catch(bad);
    }, bad);
  }
  /* Saved copy or small file: open it whole. Otherwise ask only for the pieces each page needs */
  var STEP = 262144;
  function source(url) {
    var whole = { url: url, disableRange: true, disableStream: true }, sig = ctl = window.AbortController ? new AbortController() : null, op = function (a, b) { return { headers: { Range: "bytes=" + a + "-" + b }, signal: sig ? sig.signal : undefined }; };
    var saved = window.caches ? caches.open("rm-pdf").then(function (c) { return c.match(url); }).catch(function () {}) : Promise.resolve();
    return saved.then(function (hit) {
      if (hit) return whole;
      return fetch(url, op(0, STEP - 1)).then(function (r) {
        var m = /\/(\d+)$/.exec(r.headers.get("content-range") || ""), len = m ? +m[1] : 0;
        if (r.status !== 206 || len < 4 * STEP) { if (r.ok && r.status === 200) return r.arrayBuffer().then(function (b) { return { data: new Uint8Array(b) }; }); return whole; }
        return r.arrayBuffer().then(function (b) {
          var t = new window.pdfjsLib.PDFDataRangeTransport(len, new Uint8Array(b));
          t.requestDataRange = function (a, z) {
            var n = 0; (function go() { fetch(url, op(a, z - 1)).then(function (q) { if (q.status !== 206) throw 0; return q.arrayBuffer(); }).then(function (d) { t.onDataRange(a, new Uint8Array(d)); })
              .catch(function () { if (sig && sig.signal.aborted) return; if (n++ < 6) setTimeout(go, 700 * n); }); })();
          };
          return { range: t, length: len, rangeChunkSize: STEP, disableAutoFetch: true, disableStream: true, part: 1 };
        });
      }).catch(function (e) { if (sig && sig.signal.aborted) throw e; return whole; });
    });
  }
  function keep(url, me) {   // later, quietly: the service worker stores the full file for offline reading
    var c = navigator.connection; if (!navigator.serviceWorker || !navigator.serviceWorker.controller || !window.caches || c && (c.saveData || /2g/.test(c.effectiveType || ""))) return;
    setTimeout(function () { if (me !== run) return; caches.open("rm-pdf").then(function (k) { return k.match(url); }).then(function (h) { if (!h && me === run) return fetch(url).then(function (r) { return r.blob(); }); }).catch(function () {}); }, 6000);
  }
  function size() { return Math.round(Math.min(body.clientWidth - 12, 900) * zoom); }
  function spot(x, y) { var b = body.getBoundingClientRect(), Y = y - b.top + body.scrollTop, i = 0; while (i + 1 < pages.length && pages[i + 1].el.offsetTop <= Y) i++; var e = pages[i].el; return { e: e, fx: (x - b.left + body.scrollLeft - e.offsetLeft) / e.offsetWidth, fy: (Y - e.offsetTop) / e.offsetHeight }; }
  function hold(s, x, y) { var b = body.getBoundingClientRect(); body.scrollTop = s.e.offsetTop + s.fy * s.e.offsetHeight - (y - b.top); body.scrollLeft = s.e.offsetLeft + s.fx * s.e.offsetWidth - (x - b.left); }
  function zoomAt(z, x, y) { if (!pages.length) return; var s = spot(x, y); setZoom(z); hold(s, x, y); }
  function gestures() {
    var tap = 0, tx = 0, ty = 0, moved = false;
    function mid(e) { var a = e.touches[0], b = e.touches[1]; return { x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1 }; }
    body.addEventListener("touchstart", function (e) {
      moved = e.touches.length > 1; if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }
      if (e.touches.length === 2 && pages.length) { var m = mid(e); pinch = { d: m.d, z: zoom, s: spot(m.x, m.y) }; e.preventDefault(); }
    }, { passive: false });
    body.addEventListener("touchmove", function (e) {
      if (!pinch) { if (Math.hypot(e.touches[0].clientX - tx, e.touches[0].clientY - ty) > 12) moved = true; return; }
      if (e.touches.length < 2) return; e.preventDefault(); var m = mid(e); zoom = Math.max(1, Math.min(MAXZ, pinch.z * m.d / pinch.d)); body.style.setProperty("--w", size()); hold(pinch.s, m.x, m.y);
    }, { passive: false });
    function end(e) {
      if (pinch) { if (e.touches.length < 2) { pinch = null; if (zoom < 1.05) zoom = 1; layout(true); tap = 0; } return; }
      if (moved || e.type === "touchcancel" || !pages.length || e.target.closest && e.target.closest("a,button")) { tap = 0; return; }
      var n = Date.now(); if (n - tap < 320) { tap = 0; e.preventDefault(); zoomAt(zoom > 1.2 ? 1 : 2.2, tx, ty); } else tap = n;
    }
    body.addEventListener("touchend", end, { passive: false }); body.addEventListener("touchcancel", end);
    body.addEventListener("wheel", function (e) { if (!e.ctrlKey) return; e.preventDefault(); zoomAt(zoom * Math.exp(-e.deltaY / 200), e.clientX, e.clientY); }, { passive: false });
  }
  function layout(still) {
    var at = here(), pg = still ? null : pages[at], off = pg ? (body.scrollTop - pg.el.offsetTop) / (pg.el.offsetHeight || 1) : 0;
    body.style.setProperty("--w", size()); pages.forEach(function (p) { p.el.style.setProperty("--r", p.r); });
    if (pg) body.scrollTop = pg.el.offsetTop + off * pg.el.offsetHeight; if (!still) body.scrollLeft = (body.scrollWidth - body.clientWidth) / 2;
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) { es.forEach(function (x) { var p = pages[x.target._i]; if (!p) return; if (x.isIntersecting) paint(p); else clear(p); }); }, { root: body, rootMargin: "120% 0px" });
    pages.forEach(function (p, i) { p.el._i = i; io.observe(p.el); });
    box.querySelector(".zm").disabled = zoom <= 1; box.querySelector(".zp").disabled = zoom >= MAXZ;
  }
  function paint(p) {
    var w = p.el.clientWidth, me = run; if (pinch || p.w === w || !doc) return; if (p.job) { p.job.cancel(); p.job = null; } p.w = w;
    doc.getPage(p.n).then(function (pg) {
      if (me !== run || p.w !== w) return; var v1 = pg.getViewport({ scale: 1 }), r = v1.height / v1.width;
      if (Math.abs(r - p.r) > .002) { p.r = r; p.el.style.setProperty("--r", r); }
      var k = Math.max(1.5, Math.min(window.devicePixelRatio || 1, 3.5)), s = w / v1.width; k = Math.min(k, Math.sqrt(12e6 / (w * w * r)));   // memory limit on phones
      var v = pg.getViewport({ scale: s * k }), c = document.createElement("canvas"); c.width = Math.floor(v.width); c.height = Math.floor(v.height);
      p.job = pg.render({ canvasContext: c.getContext("2d"), viewport: v });
      return p.job.promise.then(function () { p.job = null; if (me !== run || p.w !== w) return; p.el.replaceChildren(c); links(p, pg, pg.getViewport({ scale: s })); });
    }).catch(function () { if (p.w === w) p.w = 0; });
  }
  function clear(p) { if (p.job) { p.job.cancel(); p.job = null; } p.w = 0; var c = p.el.querySelector("canvas"); if (c) { c.width = c.height = 0; } p.el.replaceChildren(); }
  function links(p, pg, v) {   // table of contents and web links keep working
    pg.getAnnotations().then(function (an) { an.forEach(function (a) {
      if (a.subtype !== "Link" || !(a.dest || a.url) || !p.w) return;
      var q = v.convertToViewportRectangle(a.rect), l = document.createElement("a"), s = l.style; l.tabIndex = -1;
      s.left = Math.min(q[0], q[2]) + "px"; s.top = Math.min(q[1], q[3]) + "px"; s.width = Math.abs(q[2] - q[0]) + "px"; s.height = Math.abs(q[3] - q[1]) + "px";
      if (a.url) { l.href = a.url; l.target = "_blank"; l.rel = "noopener"; } else { l.href = "#"; l.onclick = function (e) { e.preventDefault(); e.stopPropagation(); go(a.dest); }; }
      p.el.appendChild(l);
    }); }).catch(function () {});
  }
  function go(dest) { Promise.resolve(typeof dest === "string" ? doc.getDestination(dest) : dest).then(function (d) { if (!d) return; return typeof d[0] === "number" ? d[0] : doc.getPageIndex(d[0]); }).then(function (i) { if (pages[i]) body.scrollTop = pages[i].el.offsetTop - 6; }).catch(function () {}); }
  function here() { var y = body.scrollTop + body.clientHeight * .4, i = 0; while (i + 1 < pages.length && pages[i + 1].el.offsetTop <= y) i++; return pages.length ? i : -1; }
  function count() { if (pages.length) elP.textContent = (here() + 1) + " / " + pages.length; }
  function setZoom(z) { if (!doc) return; zoom = Math.max(1, Math.min(MAXZ, z)); if (zoom < 1.05) zoom = 1; layout(); }
  function drop() { pinch = null; if (ctl) { ctl.abort(); ctl = null; } if (io) { io.disconnect(); io = null; } pages.forEach(clear); pages = []; if (task) { try { task.destroy(); } catch (e) {} task = null; } doc = null; }
  function close(back) {
    if (!box || box.hidden) return; run++; drop(); body.innerHTML = ""; box.hidden = true; document.documentElement.style.overflow = box._ov || "";
    if (!back && pushed) { pushed = false; try { history.back(); } catch (e) {} }
    if (last && last.focus) last.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var a = e.target.closest && e.target.closest("a[href]"); if (!a || a.hasAttribute("download") || (box && box.contains(a))) return;
    var u = new URL(a.href, location.href); if (u.origin !== location.origin || !/\.pdf$/i.test(u.pathname) || u.searchParams.get("descargar")) return;
    if (!window.Promise || !window.IntersectionObserver || !Element.prototype.replaceChildren) return;   // very old browser: normal link
    e.preventDefault();
    var s = a.closest("article,li,.rc,.fila,.row,.tema,.card,.lib") || (a.matches(".slide") ? a : a.closest("section")), h = s && s.querySelector("h2,h3,h4,strong,b"), pg = /page=(\d+)/.exec(u.hash); u.hash = ""; open(u.href.replace(/#$/, ""), (a.getAttribute("data-titulo") || (h && h.textContent) || a.textContent).replace(/\s+/g, " ").trim(), pg ? +pg[1] : 1);
  });
})();
