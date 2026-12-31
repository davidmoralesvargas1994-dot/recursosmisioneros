/* Tuner for guitar, Venezuelan cuatro, ukulele and violin. The microphone is only used after a tap on the button;
   the sound is analysed on the device (YIN pitch detection), never recorded or sent. Needs acordes-sonido.js for the reference notes. */
(function (root) {
  var I = {   // MIDI notes, in the order of the strings as they are named on the instrument
    g: { es: "Guitarra", en: "Guitar", m: [40, 45, 50, 55, 59, 64], num: [6, 5, 4, 3, 2, 1] },
    c: { es: "Cuatro", en: "Cuatro", m: [57, 62, 66, 59], num: [4, 3, 2, 1] },
    u: { es: "Ukelele", en: "Ukulele", m: [67, 60, 64, 69], num: [4, 3, 2, 1] },
    v: { es: "Violín", en: "Violin", m: [55, 62, 69, 76], num: [4, 3, 2, 1], hz: [140, 1000] }
  };
  var N = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"], L = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
  // YIN: returns the frequency in Hz, or 0 when there is no clear note
  function detect(x, sr, lo, hi) {
    var W = x.length >> 1, a = Math.max(2, Math.floor(sr / hi)), b = Math.min(W - 1, Math.ceil(sr / lo)), i, t, s, e = 0;
    for (i = 0; i < x.length; i++) e += x[i] * x[i]; if (Math.sqrt(e / x.length) < 0.004) return 0;
    var d = new Float32Array(b + 2), run = 0, best = 0, min = 1;
    for (t = 1; t <= b + 1; t++) { s = 0; for (i = 0; i < W; i++) { var q = x[i] - x[i + t]; s += q * q; } run += s; d[t] = run ? s * t / run : 1; }
    for (t = a; t <= b; t++) { if (d[t] < 0.15) { while (t + 1 <= b && d[t + 1] < d[t]) t++; best = t; break; } if (d[t] < min) { min = d[t]; } }
    if (!best) return 0;
    var p = d[best - 1], c = d[best], n = d[best + 1], k = p + n - 2 * c; return sr / (best + (k ? (p - n) / (2 * k) : 0));
  }
  root.RMAfinador = { detect: detect, I: I };
  if (typeof document === "undefined") return;
  var box = document.getElementById("afinador"); if (!box) return;
  var EN = function () { return !!(root.RMI18N && root.RMI18N.en); }, T = function (a, b) { return EN() ? b : a; };
  var R = [65, 620], ins = "g", sel = -1, ctx = null, an = null, st = null, buf = null, timer = 0, hist = [], ok = 0, last = 0, mute = 0, done = {}, starting = false;
  try { var s0 = localStorage.getItem("rm_inst"); if (I[s0]) ins = s0; } catch (e) {}
  var css = document.createElement("style");
  css.textContent = ".afi{box-sizing:border-box;max-width:820px;margin:14px auto 26px;background:#1a1c1e;border-radius:26px;padding:26px 28px 24px;box-shadow:0 24px 48px -26px rgba(0,0,0,.7);font-family:Outfit,system-ui,sans-serif;color:#fff;text-align:left}" +
    ".afi *{box-sizing:border-box}.afi .hd{display:flex;align-items:center;justify-content:space-between;gap:12px}.afi h3{margin:0;font-size:26px;line-height:1.15;font-weight:800;letter-spacing:-.3px}.afi h3 em{font-style:normal;color:#19d695}" +
    ".afi button{font:700 16px Outfit,system-ui,sans-serif;cursor:pointer;color:#fff;border:0;-webkit-tap-highlight-color:transparent}.afi button:focus-visible{outline:3px solid #fff;outline-offset:3px}" +
    ".afi .au{display:flex;align-items:center;gap:10px;height:44px;padding:0 0 0 8px;background:none;font-size:14px;letter-spacing:.06em;color:#c9ced6}.afi .au i{position:relative;width:54px;height:30px;border-radius:99px;background:#43474f;transition:background .2s}.afi .au i:after{content:'';position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .2s}.afi .au[aria-checked=true] i{background:#19d695}.afi .au[aria-checked=true] i:after{left:27px}" +
    ".afi .ins{display:flex;gap:8px;margin-top:16px}.afi .ins button{flex:1 1 0;min-width:0;height:64px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:16px;background:#2a2d32;color:#d8dce3}.afi .ins img{height:50px;width:auto;max-width:34px;object-fit:contain}.afi .ins button[aria-pressed=true]{background:#19d695;color:#0d1f18}" +
    ".afi .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px 26px;align-items:center;margin-top:14px}.afi .dl{display:block;width:100%;max-width:400px;margin:0 auto}.afi .ag{transform:rotate(0deg);transform-origin:180px 176px;transition:transform .14s linear}" +
    ".afi .pan .ag{opacity:.35}.afi .pan.oye .ag{opacity:1}.afi .pan.oye .ag *{stroke:#ffb340;fill:#ffb340}.afi .pan.bien .ag *{stroke:#19d695;fill:#19d695}.afi .nt{fill:#fff;font:800 58px Outfit,system-ui,sans-serif}.afi .nl{fill:#aeb5c0;font:600 17px Outfit,system-ui,sans-serif}.afi .pan.bien .nt{fill:#19d695}" +
    ".afi .di{margin:4px auto 0;max-width:360px;min-height:58px;padding:10px 20px;border-radius:99px;background:#2a2d32;font-size:18px;line-height:1.3;font-weight:600;display:flex;align-items:center;justify-content:center;text-align:center}.afi .pan.bien .di{background:#19d695;color:#0d1f18;font-weight:800}" +
    ".afi .mic{display:block;width:100%;max-width:360px;min-height:54px;margin:12px auto 0;border-radius:99px;background:#19d695;color:#0d1f18;font-size:17px;font-weight:800;padding:8px 18px}.afi .mic.act{background:none;color:#fff;box-shadow:inset 0 0 0 2px #5a606b}.afi .pv{margin:10px auto 0;max-width:360px;font-size:14px;line-height:1.4;color:#aeb5c0;text-align:center}" +
    ".afi .cab{position:relative;width:100%;max-width:380px;margin:0 auto}.afi .cab svg{display:block;width:100%}.afi .cu button{position:absolute;width:16%;min-width:44px;aspect-ratio:1;transform:translateY(-50%);border-radius:50%;background:#2f3238;font-size:21px;font-weight:800;line-height:1;padding:0;transition:background .2s}.afi .cu small{display:block;margin-top:3px;font-size:12px;font-weight:600;color:#c9ced6}" +
    ".afi .cu .iz{left:0}.afi .cu .de{right:0}.afi .cu button.on{background:#fff;color:#1a1c1e}.afi .cu button.on small{color:#4a505b}.afi .cu button.ya{background:#19d695;color:#0d1f18}.afi .cu button.ya small{color:#0d1f18}.afi .cu button.ya.on{box-shadow:0 0 0 3px #fff}" +
    ".afi .cab line.st{stroke:#d9dce1;transition:stroke .15s}.afi .cab line.st.on{stroke:#ffb340;stroke-width:4}.afi .cab line.st.ya{stroke:#19d695}.afi .cab line.st.on{animation:afiv .09s linear infinite alternate}@keyframes afiv{from{transform:translateX(-.7px)}to{transform:translateX(.7px)}}" +
    "@media(max-width:820px){.afi{padding:22px 16px 20px;border-radius:22px}.afi .gr{display:flex;flex-direction:column;align-items:stretch;gap:0;margin-top:10px}.afi .pan{display:contents}.afi .dl{order:1;max-width:340px}.afi .di{order:2;width:100%;margin-top:0;min-height:54px}.afi .cab{order:3;margin-top:14px;max-width:360px}.afi .mic{order:4;margin-top:16px}.afi .pv{order:5}.afi h3{font-size:23px}.afi .ins button{flex-direction:column;height:86px;gap:3px;font-size:15px}.afi .ins img{height:46px}}@media(max-width:400px){.afi .ins{gap:6px}.afi .ins button{font-size:14px}}@media (prefers-reduced-motion:reduce){.afi *{animation:none!important;transition:none!important}}";
  document.head.appendChild(css);
  function $(s) { return box.querySelector(s); }
  // Headstocks, drawn for this site. p: [string index, side, y of the tuning peg]; nut: x of each string at the nut
  var H = {
    g: { img: "/img/guitarra-flotante.webp", w: ["#c9853f", "#8f4f1d"], bd: "#f3e3c2", nk: "#3b2417", kn: "metal", nut: [152, 163, 174, 186, 197, 208],
      d: "M146 292 L146 268 Q144 246 124 232 L116 76 Q116 58 136 52 Q152 48 158 34 Q180 20 202 34 Q208 48 224 52 Q244 58 244 76 L236 232 Q216 246 214 268 L214 292 Z", p: [[2, 0, 82], [1, 0, 146], [0, 0, 210], [3, 1, 82], [4, 1, 146], [5, 1, 210]] },
    c: { img: "/img/cuatro-flotante.webp", w: ["#8b4a2b", "#4d2413"], bd: "#e2b36b", nk: "#2a1a12", kn: "crema", nut: [156, 172, 188, 204],
      d: "M148 292 L148 262 Q146 240 128 226 L128 70 Q128 44 150 44 Q164 44 168 30 Q180 38 192 30 Q196 44 210 44 Q232 44 232 70 L232 226 Q214 240 212 262 L212 292 Z", p: [[1, 0, 104], [0, 0, 184], [2, 1, 104], [3, 1, 184]] },
    u: { img: "/img/ukelele-flotante.webp", w: ["#e2b578", "#b07a3c"], bd: "#6d4420", nk: "#4a2c1a", kn: "metal", nut: [157, 172, 188, 203],
      d: "M150 292 L150 264 Q148 244 126 224 Q134 150 118 72 Q142 74 154 48 Q180 62 206 48 Q218 74 242 72 Q226 150 234 224 Q212 244 210 264 L210 292 Z", p: [[1, 0, 104], [0, 0, 184], [2, 1, 104], [3, 1, 184]] },
    v: { img: "/img/violin-flotante.svg", w: ["#c8662a", "#6f2a0c"], bd: "#e9a765", nk: "#17171a", kn: "ebano", hw: 32, sx: 13, nut: [162, 174, 186, 198],
      d: "M156 292 L154 262 L146 92 Q146 78 138 68 Q130 48 146 32 Q160 20 180 20 Q200 20 214 32 Q230 48 222 68 Q214 78 214 92 L206 262 L204 292 Z", p: [[1, 0, 118], [0, 0, 196], [2, 1, 118], [3, 1, 196]] }
  };
  function head(k) {
    var h = H[k], o = '<svg viewBox="0 0 360 330" aria-hidden="true"><defs><linearGradient id="afw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + h.w[0] + '"/><stop offset="1" stop-color="' + h.w[1] + '"/></linearGradient><linearGradient id="afm" x1="0" y1="0" x2="0" y2="1">' +
      (h.kn === "ebano" ? '<stop offset="0" stop-color="#5b5b63"/><stop offset=".4" stop-color="#8b8b95"/><stop offset="1" stop-color="#26262b"/>' : h.kn === "metal" ? '<stop offset="0" stop-color="#7d8791"/><stop offset=".45" stop-color="#f4f7f9"/><stop offset="1" stop-color="#59626c"/>' : '<stop offset="0" stop-color="#d8c7a4"/><stop offset=".45" stop-color="#fffaf0"/><stop offset="1" stop-color="#a8956f"/>') + "</linearGradient></defs>";
    if (h.hw) h.p.forEach(function (p) { var s = p[1] ? 1 : -1, x = 180 + s * h.hw, y = p[2]; o += '<path d="M' + (x - s * 8) + " " + (y - 5) + "L" + (x + s * 26) + " " + (y - 7) + "L" + (x + s * 26) + " " + (y + 7) + "L" + (x - s * 8) + " " + (y + 5) + 'Z" fill="url(#afm)"/><ellipse cx="' + (x + s * 38) + '" cy="' + y + '" rx="15" ry="19" fill="url(#afm)"/><circle cx="' + (x + s * 54) + '" cy="' + y + '" r="3.5" fill="#e9c98f"/>'; });
    else h.p.forEach(function (p) { var x = p[1] ? 236 : 124, s = p[1] ? 1 : -1; o += '<rect x="' + (s > 0 ? x - 8 : x - 16) + '" y="' + (p[2] - 4) + '" width="24" height="8" fill="url(#afm)"/><rect x="' + (s > 0 ? x + 14 : x - 38) + '" y="' + (p[2] - 16) + '" width="24" height="32" rx="' + (h.kn === "metal" ? 11 : 7) + '" fill="url(#afm)"/>'; });
    o += '<path d="' + h.d + '" fill="url(#afw)" stroke="' + h.bd + '" stroke-width="4" stroke-linejoin="round"/>' + (h.hw ? '<path d="M160 88 L200 88 L196 262 L164 262 Z" fill="#2a0f04"/><g fill="none" stroke="#3d1505" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"><path d="M180 66 Q158 66 158 50 Q158 36 172 36 Q184 36 184 47 Q184 55 175 55"/><path d="M180 66 Q202 66 202 50 Q202 36 190 34"/></g>' : '<g fill="none" stroke="#000" stroke-opacity=".1" stroke-width="2"><path d="M150 70 Q146 150 154 226M168 60 Q172 150 168 240M192 60 Q188 160 194 240M212 72 Q216 150 206 226"/></g>');
    var a = h.nut[0] - 8, z = h.nut[h.nut.length - 1] + 8;
    o += '<rect x="' + a + '" y="284" width="' + (z - a) + '" height="46" fill="' + h.nk + '"/><rect x="' + (a - 2) + '" y="276" width="' + (z - a + 4) + '" height="9" rx="2" fill="#f6f0e0"/>';
    h.p.slice().sort(function (p, q) { return p[0] - q[0]; }).forEach(function (p) { var x = 180 + (p[1] ? 1 : -1) * (h.sx || 42), n = h.nut[p[0]], w = k === "g" ? 3 - p[0] * .34 : 2.4; o += '<g><line class="st" data-t="' + p[0] + '" x1="' + x + '" y1="' + p[2] + '" x2="' + n + '" y2="278" stroke-width="' + w + '"/><line class="st" data-t="' + p[0] + '" x1="' + n + '" y1="278" x2="' + n + '" y2="330" stroke-width="' + w + '"/></g><circle cx="' + x + '" cy="' + p[2] + '" r="' + (h.hw ? 5 : 9.5) + '" fill="url(#afm)" stroke="#000" stroke-opacity=".35"/><circle cx="' + x + '" cy="' + p[2] + '" r="4" fill="#000" fill-opacity=".28"/>'; });
    return o + "</svg>";
  }
  function dial() {
    var o = "", i, P = function (d, r) { var t = d * Math.PI / 180; return (180 + r * Math.sin(t)).toFixed(1) + " " + (176 - r * Math.cos(t)).toFixed(1); };
    for (i = -60; i <= 60; i += 6) o += '<path d="M' + P(i, 150) + "L" + P(i, i % 30 ? 140 : 132) + '" stroke="' + (Math.abs(i) <= 6 ? "#19d695" : "#6a707b") + '" stroke-width="' + (i % 30 ? 2.5 : 4) + '" stroke-linecap="round"/>';
    return '<svg class="dl" viewBox="0 0 360 184" aria-hidden="true"><path d="M' + P(-60, 160) + "A160 160 0 0 1 " + P(60, 160) + '" fill="none" stroke="#33373d" stroke-width="6" stroke-linecap="round"/><path d="M' + P(-7, 160) + "A160 160 0 0 1 " + P(7, 160) + '" fill="none" stroke="#19d695" stroke-width="8" stroke-linecap="round"/>' + o +
      '<g class="ag"><path d="M180 58 L180 28" stroke="#8d939e" stroke-width="7" stroke-linecap="round"/><circle cx="180" cy="64" r="7" fill="#8d939e"/></g><text class="nt" x="180" y="146" text-anchor="middle">–</text><text class="nl" x="180" y="172" text-anchor="middle"></text><text class="nl" x="26" y="152" text-anchor="middle" font-size="14">' + T("Floja", "Low") + '</text><text class="nl" x="334" y="152" text-anchor="middle">' + T("Tensa", "High") + "</text></svg>";
  }
  function draw() {
    var q = I[ins];
    box.innerHTML = '<div class="hd"><h3>' + T("Afina tu <em>instrumento</em>", "Tune your <em>instrument</em>") + '</h3><button type="button" class="au" role="switch">AUTO<i></i></button></div><div class="ins" role="group" aria-label="' + T("Instrumento", "Instrument") + '">' +
      Object.keys(I).map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (k === ins) + '"><img src="' + H[k].img + '" alt="">' + T(I[k].es, I[k].en) + "</button>"; }).join("") +
      '</div><div class="gr"><div class="pan">' + dial() + '<p class="di" role="status"></p><button type="button" class="mic"></button><p class="pv">' + T("El sonido se analiza en tu teléfono. No se graba ni se envía.", "The sound is analysed on your device. It is not recorded or sent.") +
      '</p></div><div class="cab">' + head(ins) + '<div class="cu" role="group" aria-label="' + T("Cuerdas: toca una letra para oír cómo debe sonar", "Strings: tap a letter to hear how it should sound") + '">' + H[ins].p.slice().sort(function (a, b) { return a[0] - b[0]; }).map(function (p) { var i = p[0], m = q.m[i]; return '<button type="button" class="' + (p[1] ? "de" : "iz") + '" style="top:' + (p[2] / 3.3).toFixed(1) + '%" data-s="' + i + '" aria-label="' + T("Cuerda ", "String ") + q.num[i] + ": " + L[m % 12] + '">' + N[m % 12] + "<small>" + L[m % 12] + "</small></button>"; }).join("") + "</div></div></div>";
    marks(); idle();
  }
  function lit(k) { box.querySelectorAll("line.st").forEach(function (l) { l.classList.toggle("on", +l.dataset.t === k); l.classList.toggle("ya", !!done[l.dataset.t]); }); }
  function note(x) { $(".nt").textContent = x < 0 ? "–" : N[x]; box.querySelector(".nt + .nl").textContent = x < 0 ? "" : L[x]; }
  function marks() { box.querySelectorAll(".cu button").forEach(function (b, i) { b.classList.toggle("on", i === sel); b.classList.toggle("ya", !!done[i]); }); $(".au").setAttribute("aria-checked", sel < 0); lit(-1); }
  function say(t) { var d = $(".di"); if (d.textContent !== t) d.textContent = t; }
  function idle(msg) {
    var on = !!st; $(".pan").classList.remove("oye", "bien"); note(-1); lit(-1); $(".ag").style.transform = ""; $(".mic").textContent = on ? T("Detener", "Stop") : T("Activar micrófono", "Turn on microphone"); $(".mic").classList.toggle("act", on);
    say(msg || (on ? T("Toca una cuerda", "Play a string") : T("Activa el micrófono para empezar", "Turn on the microphone to start")));
  }
  function session(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} }
  function start() {
    if (starting) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return idle(T("Este navegador no permite usar el micrófono. Afina de oído tocando las letras.", "This browser cannot use the microphone. Tune by ear by tapping the letters."));
    starting = true; session("play-and-record"); say(T("Permite el uso del micrófono…", "Allow the microphone…"));
    var AC = root.AudioContext || root.webkitAudioContext; ctx = new AC(); if (ctx.resume) ctx.resume();
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (s) {
      starting = false; st = s; an = ctx.createAnalyser(); an.fftSize = 4096; ctx.createMediaStreamSource(s).connect(an); buf = new Float32Array(4096);
      hist = []; last = Date.now(); idle(); timer = setInterval(tick, 70); s.getTracks().forEach(function (t) { t.onended = function () { stop(); }; });
    }).catch(function (e) {
      starting = false; stop(e && /NotAllowed|Security/.test(e.name) ? T("El micrófono está bloqueado. Permítelo en los ajustes de tu teléfono o navegador.", "The microphone is blocked. Allow it in your phone or browser settings.") : T("No encontramos un micrófono. Afina de oído tocando las letras.", "No microphone found. Tune by ear by tapping the letters."));
    });
  }
  function stop(msg) {
    clearInterval(timer); if (st) st.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); st = null; an = null; if (ctx) { try { ctx.close(); } catch (e) {} } ctx = null; session("playback"); idle(msg);
  }
  function tick() {
    if (!an || Date.now() < mute) return;
    an.getFloatTimeDomainData(buf); var f = detect(buf, ctx.sampleRate, (I[ins].hz || R)[0], (I[ins].hz || R)[1]), now = Date.now();
    if (!f) { if (now - last > 1500) { hist = []; ok = 0; if ($(".pan").classList.contains("oye")) idle(); } if (now - last > 120000) stop(); return; }
    last = now; hist.push(69 + 12 * Math.log(f / 440) / Math.LN2); if (hist.length > 5) hist.shift(); if (hist.length < 3) return;
    var n = hist.slice().sort(function (a, b) { return a - b; })[hist.length >> 1], M = I[ins].m, k = sel;
    if (k < 0) { k = 0; M.forEach(function (m, i) { if (Math.abs(n - m) < Math.abs(n - M[k])) k = i; }); }
    var c = (n - M[k]) * 100; if (sel >= 0) [1200, -1200].forEach(function (o) { if (Math.abs(c + o) < 80) c += o; });   // harmonic of the chosen string
    show(k, n, c);
  }
  function show(k, n, c) {
    var m = I[ins].m[k], near = Math.round(n), p = $(".pan"), good = Math.abs(c) <= 6; p.classList.add("oye"); p.classList.toggle("bien", good);
    var x = ((near % 12) + 12) % 12; if (Math.abs(c) <= 50) x = m % 12; note(x);
    $(".ag").style.transform = "rotate(" + Math.max(-60, Math.min(60, c * 1.2)).toFixed(1) + "deg)";
    box.querySelectorAll(".cu button").forEach(function (b, i) { b.classList.toggle("on", i === k); });
    ok = good ? ok + 1 : 0; if (ok === 5) { done[k] = 1; box.querySelectorAll(".cu button")[k].classList.add("ya"); } lit(k);
    var cu = T("Cuerda ", "String ") + I[ins].num[k] + ": ";
    say(good ? T("¡Afinada! ✓", "In tune! ✓") : c < 0 ? cu + T("aprieta un poco\u00a0↑", "tighten a little\u00a0↑").replace(c < -50 ? / un poco| a little/ : "§", "") : cu + T("afloja un poco\u00a0↓", "loosen a little\u00a0↓").replace(c > 50 ? / un poco| a little/ : "§", ""));
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("mic")) { if (st) stop(); else start(); return; }
    if (b.classList.contains("au")) { sel = sel < 0 ? 0 : -1; hist = []; ok = 0; marks(); idle(sel < 0 ? "" : T("Cuerda ", "String ") + I[ins].num[0] + ": " + N[I[ins].m[0] % 12]); return; }
    if (b.dataset.k) { ins = b.dataset.k; sel = -1; done = {}; hist = []; ok = 0; draw(); $('[data-k="' + ins + '"]').focus(); return; }
    var i = +b.dataset.s; sel = i; hist = []; ok = 0; marks(); if (st) idle();
    if (root.RMSonido) { root.RMSonido.play(ins, I[ins].m.map(function (_, j) { return j === i ? 0 : -1; })); if (st) { session("play-and-record"); mute = Date.now() + 2600; } }   // do not listen to our own note
    if (sel >= 0) say(T("Cuerda ", "String ") + I[ins].num[i] + ": " + N[I[ins].m[i] % 12] + " (" + L[I[ins].m[i] % 12] + ")");
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden && st) stop(); });
  if ("IntersectionObserver" in root) new IntersectionObserver(function (x) { if (!x[0].isIntersecting && st) stop(); }).observe(box);
  draw();
})(typeof window !== "undefined" ? window : globalThis);
