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
  var R = [65, 620], ins = "g", luz = 0, sel = -1, ctx = null, an = null, st = null, buf = null, timer = 0, hist = [], ok = 0, last = 0, mute = 0, done = {}, starting = false;
  try { var s0 = localStorage.getItem("rm_inst"); if (I[s0]) ins = s0; } catch (e) {}
  var css = document.createElement("style");
  css.textContent = ".afi{box-sizing:border-box;max-width:820px;margin:14px auto 26px;background:#1a1c1e;border-radius:26px;padding:26px 28px 24px;box-shadow:0 24px 48px -26px rgba(0,0,0,.7);font-family:Outfit,system-ui,sans-serif;color:#fff;text-align:left}" +
    ".afi *{box-sizing:border-box}.afi .hd{display:flex;align-items:center;justify-content:space-between;gap:12px}.afi h3{margin:0;font-size:26px;line-height:1.15;font-weight:800;letter-spacing:-.3px}.afi h3 em{font-style:normal;color:#19d695}" +
    ".afi button{font:700 16px Outfit,system-ui,sans-serif;cursor:pointer;color:#fff;border:0;-webkit-tap-highlight-color:transparent}.afi button:focus-visible{outline:3px solid #fff;outline-offset:3px}" +
    ".afi .au{display:flex;align-items:center;gap:10px;height:44px;padding:0 0 0 8px;background:none;font-size:14px;letter-spacing:.06em;color:#c9ced6}.afi .au i{position:relative;width:54px;height:30px;border-radius:99px;background:#43474f;transition:background .2s}.afi .au i:after{content:'';position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .2s}.afi .au[aria-checked=true] i{background:#19d695}.afi .au[aria-checked=true] i:after{left:27px}" +
    ".afi .ins{display:flex;gap:8px;margin-top:16px}.afi .ins button{flex:1 1 0;min-width:0;height:64px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:16px;background:#2a2d32;color:#d8dce3}.afi .ins img{height:50px;width:auto;max-width:34px;object-fit:contain}.afi .ins button[aria-pressed=true]{background:#19d695;color:#0d1f18}" +
    ".afi .gr{display:grid;grid-template-columns:1fr 1fr;gap:10px 26px;align-items:center;margin-top:14px}.afi .dl{display:block;width:100%;max-width:400px;margin:0 auto}.afi .ag{transform:rotate(0deg);transform-origin:180px 176px;transition:transform .14s linear}" +
    ".afi .pan .ag{opacity:.35}.afi .pan.oye .ag{opacity:1}.afi .pan.oye .ag *{stroke:#ffb340;fill:#ffb340}.afi .pan.bien .ag *{stroke:#19d695;fill:#19d695}.afi .nt{fill:#fff;font:800 58px Outfit,system-ui,sans-serif}.afi .nl{fill:#aeb5c0;font:600 17px Outfit,system-ui,sans-serif}.afi .pan.bien .nt{fill:#19d695}" +
    ".afi .pan{display:contents}.afi .gr{gap:0 26px}.afi .dl{order:1;grid-area:1/1/3/2}.afi .cab{order:3;grid-area:1/2/3/3}.afi .mic{order:4;grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:10px;width:100%;max-width:360px;min-height:56px;margin:22px auto 0;border-radius:99px;background:#19d695;color:#0d1f18;font-size:18px;font-weight:800;padding:8px 18px}" +
    ".afi .di{order:5;grid-column:1/-1;margin:12px auto 0;max-width:360px;font-size:15px;line-height:1.35;font-weight:500;color:#d5dae2;text-align:center}.afi .pv{order:6;grid-column:1/-1;margin:6px auto 0;max-width:360px;font-size:11px;line-height:1.35;color:#9aa2ae;text-align:center}" +
    ".afi.esc .dl{grid-area:1/1/2/2;align-self:end}.afi.esc .di{order:2;grid-area:2/1/3/2;align-self:start;width:100%;min-height:56px;margin-top:4px;padding:10px 20px;border-radius:99px;background:#2a2d32;color:#fff;font-size:18px;line-height:1.3;font-weight:600;display:flex;align-items:center;justify-content:center}.afi.esc .pan.bien .di{background:#19d695;color:#0d1f18;font-weight:800}" +
    ".afi.esc .mic{min-height:46px;background:none;color:#fff;font-size:16px;box-shadow:inset 0 0 0 2px #5a606b}.afi.esc .pv{display:none}" +
    ".afi .cab{position:relative;width:100%;max-width:400px;margin:0 auto}.afi .cab svg{display:block;width:100%}.afi .cu button{position:absolute;width:14%;min-width:44px;aspect-ratio:1;transform:translateY(-50%);border-radius:50%;background:#2f3238;font-size:21px;font-weight:800;line-height:1;padding:0;transition:background .2s}.afi .cu small{display:block;margin-top:3px;font-size:12px;font-weight:600;color:#c9ced6}" +
    ".afi .cu .iz{left:0}.afi .cu .de{right:0}.afi .cu button.on{background:#fff;color:#1a1c1e}.afi .cu button.on small{color:#4a505b}.afi .cu button.ya{background:#19d695;color:#0d1f18}.afi .cu button.ya small{color:#0d1f18}.afi .cu button.ya.on{box-shadow:0 0 0 3px #fff}" +
    ".afi .ft{position:relative;width:66%;margin:0 auto}.afi .cab .ph{display:block;width:100%;height:auto}.afi .cab svg{position:absolute;inset:0;height:100%}.afi .st{fill:none;stroke:transparent;stroke-width:4.4;stroke-linecap:round;stroke-linejoin:round;transition:stroke .15s}.afi .st.ya{stroke:#19d695}.afi .st.on{stroke:#ffb340;stroke-width:5.6;animation:afiv .09s linear infinite alternate}@keyframes afiv{from{transform:translateX(-.7px)}to{transform:translateX(.7px)}}" +
    "@media(max-width:820px){.afi{width:100vw;max-width:none;margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);padding:26px 5vw 26px;border-radius:0;box-shadow:none}.afi .gr{display:flex;flex-direction:column;align-items:stretch;gap:0;margin-top:10px}.afi .dl{max-width:340px}.afi .cab{margin-top:18px;max-width:430px}.afi .ft{width:66.7%}.afi .cu button{width:48px;min-width:0;font-size:18px}.afi .cu small{font-size:11.5px;margin-top:2px}.afi h3{font-size:23px}.afi .ins button{flex-direction:column;height:86px;gap:3px;font-size:15px}.afi .ins img{height:46px}}@media(max-width:400px){.afi .ins{gap:6px}.afi .ins button{font-size:14px}}@media (prefers-reduced-motion:reduce){.afi *{animation:none!important;transition:none!important}}";
  document.head.appendChild(css);
  function $(s) { return box.querySelector(s); }
  // Headstocks (photos). p: [string index, side, y of the tuning peg]; s: x,y of each string at the peg and at the nut. Units: 360 x 549
  var H = {
    g: { img: "/img/guitarra-flotante.webp", ph: "/img/afinador-guitarra.webp?v=2", p: [[2, 0, 177], [1, 0, 273], [0, 0, 367], [3, 1, 177], [4, 1, 273], [5, 1, 367]],
      s: [[110.2, 384.4, 118.1, 489.8], [109.9, 284.2, 142.9, 489.8], [104.6, 184.5, 166.1, 489.8], [255.0, 184.5, 190.1, 489.8], [251.2, 283.5, 212.6, 489.8], [249.4, 384.8, 234.8, 489.8]] },
    c: { img: "/img/cuatro-flotante.webp", ph: "/img/afinador-cuatro.webp?v=1", p: [[1, 0, 178], [0, 0, 306], [2, 1, 178], [3, 1, 306]],
      s: [[138.0, 315.0, 136.9, 463.1], [138.4, 185.6, 163.5, 463.1], [217.1, 185.6, 191.6, 463.1], [216.8, 318.8, 218.2, 463.1]] },
    u: { img: "/img/ukelele-flotante.webp", ph: "/img/afinador-ukelele.webp?v=1", p: [[1, 0, 183], [0, 0, 302], [2, 1, 183], [3, 1, 302]],
      s: [[124.5, 309.0, 129.0, 457.1], [120.4, 189.0, 161.6, 457.1], [237.0, 189.0, 196.5, 457.1], [231.8, 309.0, 229.9, 457.1]] },
    v: { img: "/img/violin-flotante.webp", ph: "/img/afinador-violin.webp?v=1", p: [[1, 0, 181], [0, 0, 293], [2, 1, 181], [3, 1, 293]],
      s: [[161.2, 294.4, 152.2, 425.6], [162.8, 183.8, 170.6, 425.6], [196.9, 183.8, 189.4, 425.6], [198.8, 294.4, 207.8, 425.6]] }
  };
  function head(k) {   // the lines are only seen when a string is sounding or already in tune
    return '<div class="ft"><img class="ph" src="' + H[k].ph + '" alt="" width="720" height="1099" decoding="async"><svg viewBox="0 0 360 549.5" aria-hidden="true">' + H[k].s.map(function (c, i) {
      return '<polyline class="st" data-t="' + i + '" points="' + c[0] + "," + c[1] + " " + c[2] + "," + c[3] + " " + c[2] + ',520"/>'; }).join("") + "</svg></div>";
  }
  function dial() {
    var o = "", i, P = function (d, r) { var t = d * Math.PI / 180; return (180 + r * Math.sin(t)).toFixed(1) + " " + (176 - r * Math.cos(t)).toFixed(1); };
    for (i = -60; i <= 60; i += 6) o += '<path d="M' + P(i, 150) + "L" + P(i, i % 30 ? 140 : 132) + '" stroke="' + (Math.abs(i) <= 6 ? "#19d695" : "#6a707b") + '" stroke-width="' + (i % 30 ? 2.5 : 4) + '" stroke-linecap="round"/>';
    return '<svg class="dl" viewBox="0 0 360 184" aria-hidden="true"><path d="M' + P(-60, 160) + "A160 160 0 0 1 " + P(60, 160) + '" fill="none" stroke="#33373d" stroke-width="6" stroke-linecap="round"/><path d="M' + P(-7, 160) + "A160 160 0 0 1 " + P(7, 160) + '" fill="none" stroke="#19d695" stroke-width="8" stroke-linecap="round"/>' + o +
      '<g class="ag"><path d="M180 58 L180 28" stroke="#8d939e" stroke-width="7" stroke-linecap="round"/><circle cx="180" cy="64" r="7" fill="#8d939e"/></g><text class="nt" x="180" y="146" text-anchor="middle">–</text><text class="nl" x="180" y="172" text-anchor="middle"></text><text class="nl" x="26" y="152" text-anchor="middle" font-size="14">' + T("Floja", "Low") + '</text><text class="nl" x="334" y="152" text-anchor="middle">' + T("Tensa", "High") + "</text></svg>";
  }
  var MIC = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2.500" width="6" height="11.500" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.500M8.500 21.500h7"/></svg>';
  function draw() {
    var q = I[ins];
    box.innerHTML = '<div class="hd"><h3>' + T("Afina tu <em>instrumento</em>", "Tune your <em>instrument</em>") + '</h3><button type="button" class="au" role="switch">AUTO<i></i></button></div><div class="ins" role="group" aria-label="' + T("Instrumento", "Instrument") + '">' +
      Object.keys(I).map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (k === ins) + '"><img src="' + H[k].img + '" alt="">' + T(I[k].es, I[k].en) + "</button>"; }).join("") +
      '</div><div class="gr"><div class="pan">' + dial() + '<p class="di" role="status"></p><button type="button" class="mic"></button><p class="pv">' + T("El sonido se analiza en tu teléfono. No se graba ni se envía.", "The sound is analysed on your device. It is not recorded or sent.") +
      '</p></div><div class="cab">' + head(ins) + '<div class="cu" role="group" aria-label="' + T("Cuerdas: toca una letra para oír cómo debe sonar", "Strings: tap a letter to hear how it should sound") + '">' + H[ins].p.slice().sort(function (a, b) { return a[0] - b[0]; }).map(function (p) { var i = p[0], m = q.m[i]; return '<button type="button" class="' + (p[1] ? "de" : "iz") + '" style="top:' + (p[2] / 5.495).toFixed(1) + '%" data-s="' + i + '" aria-label="' + T("Cuerda ", "String ") + q.num[i] + ": " + L[m % 12] + '">' + N[m % 12] + "<small>" + L[m % 12] + "</small></button>"; }).join("") + "</div></div></div>";
    marks(); idle();
  }
  function lit(k) { box.querySelectorAll(".st").forEach(function (l) { l.classList.toggle("on", +l.dataset.t === k); l.classList.toggle("ya", !!done[l.dataset.t]); }); }
  function note(x) { $(".nt").textContent = x < 0 ? "–" : N[x]; box.querySelector(".nt + .nl").textContent = x < 0 ? "" : L[x]; }
  function marks() { box.querySelectorAll(".cu button").forEach(function (b, i) { b.classList.toggle("on", i === sel); b.classList.toggle("ya", !!done[i]); }); $(".au").setAttribute("aria-checked", sel < 0); lit(-1); }
  function say(t) { var d = $(".di"); if (d.textContent !== t) d.textContent = t; }
  function idle(msg) {
    var on = !!st; $(".pan").classList.remove("oye", "bien"); note(-1); lit(-1); $(".ag").style.transform = ""; $(".mic").innerHTML = on ? T("Detener", "Stop") : MIC + T("Activar micrófono", "Turn on microphone"); $(".mic").classList.toggle("act", on); box.classList.toggle("esc", on);
    say(msg || (on ? T("Toca una cuerda", "Play a string") : T("Activa el micrófono para comenzar", "Turn on the microphone to start")));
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
    var b = e.target.closest("button"); if (!b) return; clearTimeout(luz);
    if (b.classList.contains("mic")) { if (st) stop(); else start(); return; }
    if (b.classList.contains("au")) { sel = sel < 0 ? 0 : -1; hist = []; ok = 0; marks(); idle(sel < 0 ? "" : T("Cuerda ", "String ") + I[ins].num[0] + ": " + N[I[ins].m[0] % 12]); return; }
    if (b.dataset.k) { ins = b.dataset.k; sel = sel < 0 ? -1 : 0; done = {}; hist = []; ok = 0; draw(); $('[data-k="' + ins + '"]').focus(); return; }
    var i = +b.dataset.s, auto = sel < 0; if (!auto) sel = i; hist = []; ok = 0; marks(); if (st) idle();   // only the AUTO switch changes the mode: a letter just plays its note
    if (auto) { b.classList.add("on"); luz = setTimeout(function () { marks(); idle(); }, 2600); }
    if (root.RMSonido) { root.RMSonido.play(ins, I[ins].m.map(function (_, j) { return j === i ? 0 : -1; })); if (st) { session("play-and-record"); mute = Date.now() + 2600; } }   // do not listen to our own note
    say(T("Cuerda ", "String ") + I[ins].num[i] + ": " + N[I[ins].m[i] % 12] + " (" + L[I[ins].m[i] % 12] + ")");
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden && st) stop(); });
  if ("IntersectionObserver" in root) new IntersectionObserver(function (x) { if (!x[0].isIntersecting && st) stop(); }).observe(box);
  draw();
})(typeof window !== "undefined" ? window : globalThis);
