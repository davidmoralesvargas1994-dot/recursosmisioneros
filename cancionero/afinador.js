/* Tuner for guitar, Venezuelan cuatro and ukulele. The microphone is only used after a tap on the button;
   the sound is analysed on the device (YIN pitch detection), never recorded or sent. Needs acordes-sonido.js for the reference notes. */
(function (root) {
  var I = {   // MIDI notes, in the order of the strings as they are named on the instrument
    g: { es: "Guitarra", en: "Guitar", m: [40, 45, 50, 55, 59, 64], num: [6, 5, 4, 3, 2, 1] },
    c: { es: "Cuatro", en: "Cuatro", m: [57, 62, 66, 59], num: [4, 3, 2, 1] },
    u: { es: "Ukelele", en: "Ukulele", m: [67, 60, 64, 69], num: [4, 3, 2, 1] }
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
  var ins = "g", sel = -1, ctx = null, an = null, st = null, buf = null, timer = 0, hist = [], ok = 0, last = 0, mute = 0, done = {}, starting = false;
  try { var s0 = localStorage.getItem("rm_inst"); if (I[s0]) ins = s0; } catch (e) {}
  var css = document.createElement("style");
  css.textContent = ".afi{box-sizing:border-box;max-width:820px;margin:14px auto 26px;background:#fff;border-radius:26px;padding:28px 30px;box-shadow:0 20px 44px -28px rgba(15,24,46,.45);font-family:Outfit,system-ui,sans-serif;color:#0f182e;display:grid;grid-template-columns:1fr 1fr;gap:26px 40px;align-items:center;text-align:left}" +
    ".afi .kk{margin:0;font-size:13px;font-weight:800;letter-spacing:.16em;color:#8a6200}.afi h3{margin:6px 0 0;font-size:26px;line-height:1.2;font-weight:800}.afi .ds{margin:8px 0 0;font-size:16px;line-height:1.5;color:#3c4760}" +
    ".afi .ins{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}.afi button{font:700 16px Outfit,system-ui,sans-serif;cursor:pointer;color:#0f182e}.afi button:focus-visible{outline:3px solid #24507a;outline-offset:2px}" +
    ".afi .ins button{height:44px;padding:0 18px;border-radius:999px;border:1.5px solid #d6ddec;background:#fff}.afi .ins button[aria-pressed=true]{background:#0f182e;border-color:#0f182e;color:#fff}" +
    ".afi .cu{display:flex;gap:8px;margin-top:14px}.afi .cu button{flex:1 1 0;max-width:72px;min-width:0;height:66px;border-radius:14px;border:1.5px solid #d6ddec;background:#f7f8fb;padding:0;line-height:1.1;font-size:21px;font-weight:800}.afi .cu small{display:block;margin-top:3px;font-size:13px;font-weight:600;color:#5a6478}" +
    ".afi .cu button.on{border-color:#f5c518;background:#fff5cf;box-shadow:0 0 0 2px #f5c518}.afi .cu button.ya{border-color:#2e7d43;background:#e6f4e9}.afi .cu button.ya small{color:#1f6331}.afi .cu button.ya.on{box-shadow:0 0 0 2px #2e7d43}" +
    ".afi .pan{background:#0f182e;border-radius:20px;padding:20px 20px 18px;color:#fff;text-align:center}.afi .nt{font-size:60px;line-height:1;font-weight:800;min-height:60px}.afi .nt i{font-style:normal;font-size:20px;font-weight:600;color:#c4cde0;margin-left:8px}" +
    ".afi .es{position:relative;height:46px;margin:14px 6px 0;border-radius:10px;background:linear-gradient(90deg,#24304f 0 44%,#2e7d43 44% 56%,#24304f 56%)}.afi .es:before{content:'';position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:rgba(255,255,255,.55)}" +
    ".afi .ag{position:absolute;top:-5px;bottom:-5px;left:50%;width:6px;margin-left:-3px;border-radius:4px;background:#f5c518;opacity:0;transition:left .12s linear,opacity .2s}.afi .pan.oye .ag{opacity:1}.afi .pan.bien .ag{background:#fff}" +
    ".afi .ex{display:flex;justify-content:space-between;margin:7px 6px 0;font-size:14px;color:#c4cde0}.afi .di{margin:12px 0 0;font-size:19px;line-height:1.35;font-weight:700;min-height:52px;display:flex;align-items:center;justify-content:center}.afi .pan.bien .di{color:#8fe0a3}" +
    ".afi .mic{width:100%;min-height:52px;margin-top:10px;border:0;border-radius:999px;background:#f5c518;padding:8px 18px;font-weight:800}.afi .mic.act{background:#fff}.afi .pv{margin:10px 0 0;font-size:14px;line-height:1.4;color:#c4cde0}" +
    "@media(max-width:820px){.afi{grid-template-columns:1fr;padding:24px 18px;gap:20px;margin-bottom:20px;border-radius:22px}.afi h3{font-size:23px}.afi .ins{gap:6px}.afi .ins button{flex:1 1 auto;padding:0 10px}.afi .cu{gap:6px}}@media (prefers-reduced-motion:reduce){.afi .ag{transition:none}}";
  document.head.appendChild(css);
  function $(s) { return box.querySelector(s); }
  function draw() {
    var q = I[ins];
    box.innerHTML = '<div><p class="kk">' + T("AFINADOR", "TUNER") + "</p><h3>" + T("Afina tu instrumento", "Tune your instrument") + '</h3><p class="ds">' + T("Activa el micrófono y toca una cuerda. O toca una letra para oír cómo debe sonar.", "Turn on the microphone and play a string. Or tap a letter to hear how it should sound.") +
      '</p><div class="ins" role="group" aria-label="' + T("Instrumento", "Instrument") + '">' + Object.keys(I).map(function (k) { return '<button type="button" data-k="' + k + '" aria-pressed="' + (k === ins) + '">' + T(I[k].es, I[k].en) + "</button>"; }).join("") +
      '</div><div class="cu" role="group" aria-label="' + T("Cuerdas", "Strings") + '">' + q.m.map(function (m, i) { return '<button type="button" data-s="' + i + '" aria-label="' + T("Cuerda ", "String ") + q.num[i] + ": " + L[m % 12] + '">' + N[m % 12] + "<small>" + L[m % 12] + "</small></button>"; }).join("") +
      '</div></div><div class="pan"><div class="nt" aria-hidden="true">–</div><div class="es" aria-hidden="true"><span class="ag"></span></div><div class="ex" aria-hidden="true"><span>' + T("Floja", "Too low") + "</span><span>" + T("Muy tensa", "Too high") +
      '</span></div><p class="di" role="status"></p><button type="button" class="mic"></button><p class="pv">' + T("El sonido se analiza en tu teléfono. No se graba ni se envía.", "The sound is analysed on your device. It is not recorded or sent.") + "</p></div>";
    marks(); idle();
  }
  function marks() { box.querySelectorAll(".cu button").forEach(function (b, i) { b.classList.toggle("on", i === sel); b.classList.toggle("ya", !!done[i]); }); }
  function say(t) { var d = $(".di"); if (d.textContent !== t) d.textContent = t; }
  function idle(msg) {
    var on = !!st; $(".pan").classList.remove("oye", "bien"); $(".nt").textContent = "–"; $(".mic").textContent = on ? T("Detener", "Stop") : T("Activar micrófono", "Turn on microphone"); $(".mic").classList.toggle("act", on);
    say(msg || (on ? T("Toca una cuerda", "Play a string") : ""));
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
    an.getFloatTimeDomainData(buf); var f = detect(buf, ctx.sampleRate, 65, 620), now = Date.now();
    if (!f) { if (now - last > 1500) { hist = []; ok = 0; if ($(".pan").classList.contains("oye")) idle(); } if (now - last > 120000) stop(); return; }
    last = now; hist.push(69 + 12 * Math.log(f / 440) / Math.LN2); if (hist.length > 5) hist.shift(); if (hist.length < 3) return;
    var n = hist.slice().sort(function (a, b) { return a - b; })[hist.length >> 1], M = I[ins].m, k = sel;
    if (k < 0) { k = 0; M.forEach(function (m, i) { if (Math.abs(n - m) < Math.abs(n - M[k])) k = i; }); }
    var c = (n - M[k]) * 100; if (sel >= 0) [1200, -1200].forEach(function (o) { if (Math.abs(c + o) < 80) c += o; });   // harmonic of the chosen string
    show(k, n, c);
  }
  function show(k, n, c) {
    var m = I[ins].m[k], near = Math.round(n), p = $(".pan"), good = Math.abs(c) <= 6; p.classList.add("oye"); p.classList.toggle("bien", good);
    var x = ((near % 12) + 12) % 12; if (Math.abs(c) <= 50) x = m % 12; $(".nt").innerHTML = N[x] + "<i>" + L[x] + "</i>";
    $(".ag").style.left = 50 + Math.max(-48, Math.min(48, c * .96)) + "%";
    box.querySelectorAll(".cu button").forEach(function (b, i) { b.classList.toggle("on", i === k); });
    ok = good ? ok + 1 : 0; if (ok === 5) { done[k] = 1; box.querySelectorAll(".cu button")[k].classList.add("ya"); }
    var cu = T("Cuerda ", "String ") + I[ins].num[k] + ": ";
    say(good ? T("¡Afinada! ✓", "In tune! ✓") : c < 0 ? cu + T("aprieta un poco\u00a0↑", "tighten a little\u00a0↑").replace(c < -50 ? / un poco| a little/ : "§", "") : cu + T("afloja un poco\u00a0↓", "loosen a little\u00a0↓").replace(c > 50 ? / un poco| a little/ : "§", ""));
  }
  box.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("mic")) { if (st) stop(); else start(); return; }
    if (b.dataset.k) { ins = b.dataset.k; sel = -1; done = {}; hist = []; ok = 0; draw(); $('[data-k="' + ins + '"]').focus(); return; }
    var i = +b.dataset.s; sel = sel === i && st ? -1 : i; hist = []; ok = 0; marks(); if (st) idle();
    if (root.RMSonido) { root.RMSonido.play(ins, I[ins].m.map(function (_, j) { return j === i ? 0 : -1; })); if (st) { session("play-and-record"); mute = Date.now() + 2600; } }   // do not listen to our own note
    if (sel >= 0) say(T("Cuerda ", "String ") + I[ins].num[i] + ": " + N[I[ins].m[i] % 12] + " (" + L[I[ins].m[i] % 12] + ")");
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden && st) stop(); });
  if ("IntersectionObserver" in root) new IntersectionObserver(function (x) { if (!x[0].isIntersecting && st) stop(); }).observe(box);
  draw();
})(typeof window !== "undefined" ? window : globalThis);
