/* Billet souvenir dessiné sur canvas + téléchargement PNG. */
(function () {
  "use strict";

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  /* Texte avec espacement des lettres (compatible tous navigateurs) */
  function spaced(cx, txt, x, y, sp, align) {
    var chars = Array.from(txt), widths = chars.map(function (c) { return cx.measureText(c).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + sp * (chars.length - 1);
    var sx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
    var prev = cx.textAlign; cx.textAlign = "left";
    chars.forEach(function (c, i) { cx.fillText(c, sx, y); sx += widths[i] + sp; });
    cx.textAlign = prev;
    return total;
  }

  function cross(cx, x, y, s, color) {
    cx.save(); cx.translate(x, y); cx.fillStyle = color; cx.beginPath();
    var a = s * 0.12, b = s * 0.5;
    cx.moveTo(-a, -b); cx.lineTo(a, -b); cx.lineTo(a * 0.8, -a); cx.lineTo(b * 0.8, -a * 1.1); cx.lineTo(b * 0.8, a * 1.1);
    cx.lineTo(a * 0.8, a); cx.lineTo(a, b * 1.25); cx.lineTo(-a, b * 1.25); cx.lineTo(-a * 0.8, a); cx.lineTo(-b * 0.8, a * 1.1);
    cx.lineTo(-b * 0.8, -a * 1.1); cx.lineTo(-a * 0.8, -a); cx.closePath(); cx.fill(); cx.restore();
  }

  function rivet(cx, x, y, r) {
    var g = cx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, "#e2d2bd"); g.addColorStop(0.4, "#7d6a5a"); g.addColorStop(1, "#141010");
    cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.fill();
  }

  function draw(canvas, C) {
    var cx = canvas.getContext("2d"), W = canvas.width, H = canvas.height, R = rng(2027);
    var F = C.festival, stubX = 1380;
    cx.clearRect(0, 0, W, H);

    // forme du billet avec encoches
    cx.save();
    cx.beginPath();
    cx.moveTo(0, 0); cx.lineTo(stubX - 26, 0); cx.arc(stubX, 0, 26, Math.PI, 0, true); cx.lineTo(W, 0);
    cx.lineTo(W, H); cx.lineTo(stubX + 26, H); cx.arc(stubX, H, 26, 0, Math.PI, true); cx.lineTo(0, H); cx.closePath();
    cx.clip();

    // fond
    var bg = cx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#1a1312"); bg.addColorStop(0.55, "#0b0808"); bg.addColorStop(1, "#1e0a0c");
    cx.fillStyle = bg; cx.fillRect(0, 0, W, H);
    var glow = cx.createRadialGradient(700, 330, 40, 700, 330, 760);
    glow.addColorStop(0, "rgba(196,30,42,.32)"); glow.addColorStop(1, "rgba(196,30,42,0)");
    cx.fillStyle = glow; cx.fillRect(0, 0, W, H);
    // rouille / grain
    for (var i = 0; i < 9000; i++) {
      var a = R() * 0.08;
      cx.fillStyle = R() < 0.5 ? "rgba(255,240,220," + a + ")" : "rgba(110,58,34," + (a * 2) + ")";
      cx.fillRect(R() * W, R() * H, 1 + R() * 2.2, 1 + R() * 2.2);
    }
    // talon
    cx.fillStyle = "rgba(94,11,18,.55)"; cx.fillRect(stubX, 0, W - stubX, H);
    cx.restore();

    // cadres
    cx.strokeStyle = "#7a5a4e"; cx.lineWidth = 3; cx.strokeRect(28, 28, stubX - 60, H - 56);
    cx.strokeStyle = "rgba(196,30,42,.7)"; cx.lineWidth = 1.5; cx.strokeRect(42, 42, stubX - 88, H - 84);
    cx.strokeStyle = "#7a5a4e"; cx.lineWidth = 3; cx.strokeRect(stubX + 32, 28, W - stubX - 60, H - 56);
    [[28, 28], [stubX - 32, 28], [28, H - 28], [stubX - 32, H - 28], [stubX + 32, 28], [W - 28, 28], [stubX + 32, H - 28], [W - 28, H - 28]]
      .forEach(function (p) { rivet(cx, p[0], p[1], 11); });

    // perforation
    cx.setLineDash([14, 12]); cx.strokeStyle = "#8c7b6c"; cx.lineWidth = 3;
    cx.beginPath(); cx.moveTo(stubX, 40); cx.lineTo(stubX, H - 40); cx.stroke(); cx.setLineDash([]);

    var mid = (stubX) / 2;
    cx.textBaseline = "alphabetic";

    // en-tête
    cx.fillStyle = "#c9b8a0"; cx.font = "600 30px Oswald, Arial Narrow, sans-serif";
    spaced(cx, "PASS SOUVENIR · ÉDITION COLLECTOR", mid, 112, 9, "center");
    cross(cx, mid - 420, 102, 30, "#ff3b3f"); cross(cx, mid + 420, 102, 30, "#ff3b3f");

    // HELLFEST métal
    cx.font = "235px 'Pirata One', Georgia, serif"; cx.textAlign = "center";
    var mg = cx.createLinearGradient(0, 150, 0, 330);
    mg.addColorStop(0, "#fff6e6"); mg.addColorStop(0.35, "#e3d2b6"); mg.addColorStop(0.5, "#8f7c64"); mg.addColorStop(0.6, "#eadbc3"); mg.addColorStop(1, "#5f4e3d");
    cx.shadowColor = "rgba(255,30,30,.55)"; cx.shadowBlur = 40;
    cx.fillStyle = "#2a0f0f"; cx.fillText(F.nom, mid + 4, 335);
    cx.shadowBlur = 0; cx.fillStyle = mg; cx.fillText(F.nom, mid, 330);

    // année
    cx.fillStyle = "#ece2d0"; cx.font = "700 46px Cinzel, Georgia, serif";
    spaced(cx, F.annee + "  ·  " + F.sousTitre, mid, 400, 10, "center");

    // bandeau pass
    cx.save(); cx.translate(mid, 470); cx.rotate(-0.02);
    var bw = 560, bh = 76;
    var bgp = cx.createLinearGradient(0, -bh / 2, 0, bh / 2); bgp.addColorStop(0, "#8e1520"); bgp.addColorStop(1, "#3b060b");
    cx.fillStyle = bgp; cx.shadowColor = "rgba(255,40,40,.6)"; cx.shadowBlur = 30; cx.fillRect(-bw / 2, -bh / 2, bw, bh); cx.shadowBlur = 0;
    cx.strokeStyle = "#ff5a5a"; cx.lineWidth = 3; cx.strokeRect(-bw / 2, -bh / 2, bw, bh);
    cx.fillStyle = "#ece2d0"; cx.font = "600 42px Oswald, Arial Narrow, sans-serif";
    spaced(cx, F.pass, 0, 15, 14, "center"); cx.restore();

    // dates
    cx.fillStyle = "#ece2d0"; cx.font = "900 64px Cinzel, Georgia, serif"; cx.textAlign = "center";
    cx.fillText(F.datesTexte, mid, 590);
    cx.fillStyle = "#b7a88f"; cx.font = "600 28px Oswald, Arial Narrow, sans-serif";
    spaced(cx, F.lieu, mid, 632, 12, "center");

    // titulaire
    cx.textAlign = "left";
    cx.fillStyle = "#ff3b3f"; cx.font = "600 22px Oswald, Arial Narrow, sans-serif";
    spaced(cx, "TITULAIRE", 86, 682, 6, "left");
    spaced(cx, "OFFERT PAR", stubX - 86, 682, 6, "right");
    cx.fillStyle = "#ece2d0"; cx.font = "44px 'Pirata One', Georgia, serif";
    cx.textAlign = "left"; cx.fillText(C.destinataire || "", 86, 726);
    cx.textAlign = "right"; cx.fillText(C.expediteur || "", stubX - 86, 726);

    // talon
    var sx = stubX + (W - stubX) / 2;
    cx.textAlign = "center";
    cx.fillStyle = "#ece2d0"; cx.font = "600 26px Oswald, Arial Narrow, sans-serif";
    spaced(cx, "ACCÈS · 4 JOURS", sx, 118, 8, "center");
    cross(cx, sx, 270, 170, "#c41e2a");
    cx.strokeStyle = "rgba(255,90,90,.5)"; cx.lineWidth = 2; cx.beginPath(); cx.arc(sx, 280, 118, 0, 6.283); cx.stroke();
    cx.fillStyle = "#ece2d0"; cx.font = "900 50px Cinzel, Georgia, serif";
    cx.fillText(F.annee, sx, 480);
    cx.fillStyle = "#c9b8a0"; cx.font = "600 26px Oswald, Arial Narrow, sans-serif";
    spaced(cx, (C.billet && C.billet.numero) || "N° 001 / 001", sx, 540, 5, "center");
    cx.font = "400 19px Oswald, Arial Narrow, sans-serif"; cx.fillStyle = "#a69b8c";
    var m = (C.billet && C.billet.mention) || "Billet souvenir.";
    wrap(cx, m, sx, 610, W - stubX - 110, 26);
  }

  function wrap(cx, txt, x, y, maxW, lh) {
    var words = txt.split(" "), line = "", lines = [];
    words.forEach(function (w) {
      var t = line ? line + " " + w : w;
      if (cx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
    });
    if (line) lines.push(line);
    lines.forEach(function (l, i) { cx.fillText(l, x, y + i * lh); });
  }

  window.HFTicket = {
    render: function (canvas, C) {
      var fonts = ["235px 'Pirata One'", "900 64px Cinzel", "700 46px Cinzel", "600 30px Oswald"];
      var ready = document.fonts && document.fonts.load
        ? Promise.all(fonts.map(function (f) { return document.fonts.load(f); })).catch(function () {})
        : Promise.resolve();
      return ready.then(function () { draw(canvas, C); });
    },
    download: function (canvas) {
      var name = "billet-souvenir-hellfest-2027.png";
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          var url = URL.createObjectURL(blob), a = document.createElement("a");
          a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        }, "image/png");
      }
    }
  };
})();
