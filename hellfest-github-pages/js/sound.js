/* Sons synthétisés (aucun fichier audio à héberger). */
(function () {
  "use strict";
  var ctx = null, master = null, drone = null;
  var enabled = true;

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = enabled ? 0.9 : 0;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -12; comp.ratio.value = 6;
    master.connect(comp); comp.connect(ctx.destination);
    return ctx;
  }

  function noiseBuffer(sec) {
    var len = Math.floor(ctx.sampleRate * sec);
    var b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  function env(g, t, a, peak, dec) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }

  function distCurve(k) {
    var n = 1024, c = new Float32Array(n);
    for (var i = 0; i < n; i++) { var x = i * 2 / n - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)); }
    return c;
  }

  var S = {
    get enabled() { return enabled; },
    setEnabled: function (on) {
      enabled = !!on;
      if (ctx) master.gain.setTargetAtTime(enabled ? 0.9 : 0, ctx.currentTime, 0.08);
    },
    unlock: function () { ensure(); },

    click: function () {
      if (!ensure() || !enabled) return;
      var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square"; o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(500, t + 0.05);
      env(g, t, 0.002, 0.08, 0.06);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.1);
    },

    tick: function () {
      if (!ensure() || !enabled) return;
      var t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuffer(0.03); f.type = "highpass"; f.frequency.value = 3000;
      env(g, t, 0.001, 0.12, 0.025);
      s.connect(f); f.connect(g); g.connect(master); s.start(t);
    },

    /* Montée pendant l'appui long */
    holdStart: function () {
      if (!ensure() || !enabled) return null;
      var t = ctx.currentTime, o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "sawtooth"; o2.type = "sawtooth";
      o.frequency.setValueAtTime(55, t); o.frequency.exponentialRampToValueAtTime(220, t + 1.6);
      o2.frequency.setValueAtTime(55.7, t); o2.frequency.exponentialRampToValueAtTime(223, t + 1.6);
      f.type = "lowpass"; f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(2400, t + 1.6); f.Q.value = 8;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.25);
      o.connect(f); o2.connect(f); f.connect(g); g.connect(master); o.start(t); o2.start(t);
      return { stop: function () { var n = ctx.currentTime; g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0.0001, n, 0.05); o.stop(n + 0.3); o2.stop(n + 0.3); } };
    },

    /* Clang métallique + impact grave */
    clank: function () {
      if (!ensure() || !enabled) return;
      var t = ctx.currentTime;
      [312, 487, 731, 1190, 1673].forEach(function (fr, i) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = "sine"; o.frequency.value = fr;
        env(g, t, 0.002, 0.12 / (i + 1), 1.4 - i * 0.18);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.6);
      });
      S.boom(0.6);
    },

    boom: function (power) {
      if (!ensure() || !enabled) return;
      power = power || 1;
      var t = ctx.currentTime;
      var o = ctx.createOscillator(), g = ctx.createGain(), ws = ctx.createWaveShaper();
      o.type = "sine"; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(32, t + 0.6);
      ws.curve = distCurve(8);
      env(g, t, 0.004, 0.9 * power, 1.1 * power);
      o.connect(ws); ws.connect(g); g.connect(master); o.start(t); o.stop(t + 1.6);
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g2 = ctx.createGain();
      s.buffer = noiseBuffer(1.2); f.type = "lowpass"; f.frequency.setValueAtTime(3000, t); f.frequency.exponentialRampToValueAtTime(120, t + 0.8);
      env(g2, t, 0.002, 0.5 * power, 0.9 * power);
      s.connect(f); f.connect(g2); g2.connect(master); s.start(t);
    },

    /* Souffle montant avant la révélation */
    riser: function (dur) {
      if (!ensure() || !enabled) return;
      var t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noiseBuffer(dur + 0.2); f.type = "bandpass"; f.Q.value = 3;
      f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(6000, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
      s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.2);
    },

    /* Accord de puissance (révélation) */
    chord: function () {
      if (!ensure() || !enabled) return;
      var t = ctx.currentTime, ws = ctx.createWaveShaper(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      ws.curve = distCurve(60); f.type = "lowpass"; f.frequency.value = 2600;
      env(g, t, 0.01, 0.28, 3.2);
      ws.connect(f); f.connect(g); g.connect(master);
      [82.41, 123.47, 164.81, 82.9, 123.9].forEach(function (fr) {
        var o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = fr;
        o.connect(ws); o.start(t); o.stop(t + 3.4);
      });
    },

    droneOn: function () {
      if (!ensure() || drone) return;
      var t = ctx.currentTime, g = ctx.createGain(), f = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      f.type = "lowpass"; f.frequency.value = 260; f.Q.value = 4;
      lfo.frequency.value = 0.07; lg.gain.value = 120; lfo.connect(lg); lg.connect(f.frequency);
      var oscs = [41.2, 41.5, 61.7].map(function (fr) {
        var o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = fr; o.connect(f); o.start(t); return o;
      });
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 4);
      f.connect(g); g.connect(master); lfo.start(t);
      drone = { g: g, oscs: oscs, lfo: lfo };
    },
    droneLevel: function (v) {
      if (!drone) return;
      drone.g.gain.setTargetAtTime(Math.max(0.0001, v), ctx.currentTime, 0.6);
    }
  };

  window.HFSound = S;
})();
