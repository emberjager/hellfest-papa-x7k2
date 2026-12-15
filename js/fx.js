/* Braises et étincelles en fond (canvas, léger pour mobile). */
(function () {
  "use strict";
  var cv = document.getElementById("embers");
  if (!cv) return;
  var cx = cv.getContext("2d");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, dpr = 1, parts = [], running = true, base = reduce ? 14 : 46, intensity = 1;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawn(x, y, burst) {
    var a = burst ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - 0.5) * 0.6;
    var sp = burst ? 2 + Math.random() * 9 : 0.3 + Math.random() * 0.9;
    return {
      x: x != null ? x : Math.random() * W,
      y: y != null ? y : H + 10,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      r: burst ? 0.8 + Math.random() * 2.2 : 0.6 + Math.random() * 1.8,
      life: 0, max: burst ? 50 + Math.random() * 70 : 260 + Math.random() * 300,
      wob: Math.random() * 6.28, burst: !!burst,
      hue: 8 + Math.random() * 28
    };
  }

  function step() {
    if (!running) return;
    cx.clearRect(0, 0, W, H);
    var target = base * intensity;
    var ambient = 0;
    for (var k = 0; k < parts.length; k++) if (!parts[k].burst) ambient++;
    if (ambient < target && Math.random() < 0.5) parts.push(spawn());
    cx.globalCompositeOperation = "lighter";
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life++; p.wob += 0.03;
      if (p.burst) { p.vx *= 0.96; p.vy = p.vy * 0.96 + 0.06; }
      else { p.vx += Math.sin(p.wob) * 0.012; }
      p.x += p.vx; p.y += p.vy;
      var k2 = 1 - p.life / p.max;
      if (k2 <= 0 || p.y < -20) { parts.splice(i, 1); continue; }
      var al = Math.min(1, p.life / 20) * k2;
      var g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, "hsla(" + (p.hue + 20) + ",100%,75%," + al + ")");
      g.addColorStop(0.35, "hsla(" + p.hue + ",100%,50%," + al * 0.6 + ")");
      g.addColorStop(1, "hsla(" + p.hue + ",100%,40%,0)");
      cx.fillStyle = g;
      cx.beginPath(); cx.arc(p.x, p.y, p.r * 4, 0, 6.283); cx.fill();
    }
    cx.globalCompositeOperation = "source-over";
    requestAnimationFrame(step);
  }

  window.HFFx = {
    burst: function (n, x, y) {
      if (reduce) n = Math.min(n, 30);
      x = x != null ? x : W / 2; y = y != null ? y : H * 0.4;
      for (var i = 0; i < n; i++) parts.push(spawn(x, y, true));
    },
    setIntensity: function (v) { intensity = v; },
    enable: function (on) {
      running = on;
      cv.style.display = on ? "" : "none";
      if (on) requestAnimationFrame(step);
    }
  };

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) running = false;
    else if (cv.style.display !== "none") { running = true; requestAnimationFrame(step); }
  });
  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(step);
})();
