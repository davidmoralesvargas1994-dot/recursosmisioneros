/* Chord sounds for the songbook: guitar, Venezuelan cuatro and ukulele.
   Every string is generated in the browser (plucked-string model, Karplus-Strong) from the same
   fret positions the diagram shows. No audio files, no external service, works offline.
   API: RMSonido.play("g"|"c"|"u", [frets low to high string, -1 = not played]); RMSonido.stop() */
(function (root) {
  // m: open strings as MIDI notes · t: ring time in s · br: loop damping (0.5 = darkest) · lp: attack softness
  // pk: pluck point · sp: strum time between strings in s · body: resonances of the wooden box [Hz, Q, dB]
  var I = {
    g: { m: [40, 45, 50, 55, 59, 64], t: 4.2, br: 0.24, lp: 0.42, pk: 0.17, sp: 0.032, len: 3.6, body: [[105, 2.2, 5], [205, 2.5, 4], [420, 1.6, 2]] },
    c: { m: [57, 62, 66, 59], t: 3.6, br: 0.28, lp: 0.5, pk: 0.24, sp: 0.024, len: 2.8, body: [[215, 2.4, 6], [420, 2, 4], [900, 1.4, 2]] },
    u: { m: [67, 60, 64, 69], t: 3, br: 0.3, lp: 0.55, pk: 0.28, sp: 0.026, len: 2.4, body: [[270, 2.4, 6], [540, 2, 4], [1100, 1.4, 2]] },
    v: { m: [55, 62, 69, 76], t: 3.4, br: 0.22, lp: 0.4, pk: 0.14, sp: 0.03, len: 2.8, body: [[280, 2.6, 5], [460, 2.2, 4], [2400, 1.2, 3]] }   // open strings for the tuner
  };
  function string(out, sr, at, midi, q, seed, vol) {
    var f = 440 * Math.pow(2, (midi - 69) / 12), P = sr / f, S = q.br;
    var L = Math.floor(P - S - 0.3), fr = P - S - L;            // whole delay + tuning remainder (0.3 to 1.3 samples)
    var ap = (1 - fr) / (1 + fr), T = q.t * Math.pow(220 / f, 0.35), rho = Math.pow(10, -3 / (f * T));
    var b = new Float32Array(L), e = new Float32Array(L), i, s = seed, lp = 0, mean = 0;
    for (i = 0; i < L; i++) { s = (s * 16807) % 2147483647; lp += (1 - q.lp) * ((s / 1073741823.5 - 1) - lp); e[i] = lp; }
    var d = Math.max(1, Math.round(q.pk * L));
    for (i = 0; i < L; i++) { b[i] = e[i] - e[(i - d + L) % L]; mean += b[i]; }
    mean /= L; var pw = 0; for (i = 0; i < L; i++) { b[i] -= mean; pw += b[i] * b[i]; }
    var g = vol / Math.sqrt(pw / L + 1e-9), x1 = 0, a1 = 0, y1 = 0, k = 0, n0 = Math.round(at * sr);
    for (var n = n0; n < out.length; n++) {
      var x = b[k], v = rho * ((1 - S) * x + S * x1); x1 = x;
      var y = ap * v + a1 - ap * y1; a1 = v; y1 = y;            // all-pass: fine tuning
      b[k] = y; if (++k === L) k = 0;
      out[n] += g * x * Math.min(1, (n - n0) / 40);
    }
  }
  function peak(a, sr, f0, Q, dB) {
    var A = Math.pow(10, dB / 40), w = 2 * Math.PI * f0 / sr, al = Math.sin(w) / (2 * Q), c = Math.cos(w), a0 = 1 + al / A;
    var b0 = (1 + al * A) / a0, b1 = -2 * c / a0, b2 = (1 - al * A) / a0, a2 = (1 - al / A) / a0, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (var i = 0; i < a.length; i++) { var x = a[i], y = b0 * x + b1 * x1 + b2 * x2 - b1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; a[i] = y; }
  }
  function render(ins, fr, sr) {
    var q = I[ins]; if (!q || !fr) return null;
    var out = new Float32Array(Math.round(q.len * sr)), j = 0, i;
    for (i = 0; i < q.m.length; i++) if (fr[i] >= 0) { string(out, sr, j * q.sp, q.m[i] + fr[i], q, 7919 * (i + 3) + fr[i] * 104729, 1); j++; }
    if (!j) return null;
    q.body.forEach(function (b) { peak(out, sr, b[0], b[1], b[2]); });
    var mx = 0, fade = Math.round(0.5 * sr), n = out.length;
    for (i = 0; i < fade; i++) out[n - 1 - i] *= i / fade;
    for (i = 0; i < n; i++) mx = Math.max(mx, Math.abs(out[i]));
    for (i = 0; i < n; i++) out[i] *= 0.85 / mx;
    return out;
  }
  var ctx = null, wet = null, now = null, cache = {}, keys = [];
  function setup() {
    var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return false;
    if (ctx) return true;
    try { if (root.navigator.audioSession) root.navigator.audioSession.type = "playback"; } catch (e) {}  // iPhone: sound even in silent mode
    ctx = new AC();
    var n = Math.round(0.35 * ctx.sampleRate), ir = ctx.createBuffer(2, n, ctx.sampleRate);           // small room
    for (var c = 0; c < 2; c++) { var d = ir.getChannelData(c); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4); }
    wet = ctx.createConvolver(); wet.buffer = ir; var g = ctx.createGain(); g.gain.value = 0.12; wet.connect(g); g.connect(ctx.destination);
    return true;
  }
  function stop() {
    if (!now) return; var t = ctx.currentTime, x = now; now = null;
    try { x.g.gain.cancelScheduledValues(t); x.g.gain.setTargetAtTime(0, t, 0.03); x.s.stop(t + 0.25); } catch (e) {}
  }
  function play(ins, fr) {
    try {
      if (!setup()) return false;
      var k = ins + fr.join(), b = cache[k];
      if (!b) {
        var a = render(ins, fr, ctx.sampleRate); if (!a) return false;
        b = ctx.createBuffer(1, a.length, ctx.sampleRate); b.getChannelData(0).set(a);
        cache[k] = b; keys.push(k); if (keys.length > 24) delete cache[keys.shift()];
      }
      var go = function () {
        stop(); var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.connect(g); g.connect(ctx.destination); g.connect(wet);
        s.start(); now = { s: s, g: g };
      };
      if (ctx.state === "running") go(); else ctx.resume().then(go, function () {});
      return true;
    } catch (e) { return false; }
  }
  root.RMSonido = { play: play, stop: stop, render: render, ok: !!(root.AudioContext || root.webkitAudioContext), cuerdas: { g: I.g.m, c: I.c.m, u: I.u.m, v: I.v.m } };
})(typeof window !== "undefined" ? window : globalThis);
