/* HELLFEST 2027 — THE SECRET EXPERIENCE · logique du parcours */
(function () {
  "use strict";
  // Empêche l'intégration du site dans une page tierce
  if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch (e) { document.body.innerHTML = ""; return; } }
  var C = window.HF_CONFIG || {};
  var S = window.HFSound || { click: noop, tick: noop, clank: noop, boom: noop, riser: noop, chord: noop, droneOn: noop, droneLevel: noop, holdStart: function () { return null; }, setEnabled: noop, unlock: noop };
  var FX = window.HFFx || { burst: noop, setIntensity: noop, enable: noop };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function noop() {}
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function get(path) { return path.split(".").reduce(function (o, k) { return o && o[k] != null ? o[k] : undefined; }, C); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  var startHash = location.hash;
  var ORDER = ["gate", "intro", "video", "countdown", "reveal", "extras"];
  var current = "gate";

  /* ---------- Configuration → page ---------- */
  $$("[data-cfg]").forEach(function (el) {
    var v = get(el.getAttribute("data-cfg"));
    if (typeof v === "string") el.textContent = v;
  });
  // Le nom du festival n'apparaît nulle part avant la révélation : l'accueil affiche un nom brouillé.
  (function () {
    var el = document.getElementById("scramble"); if (!el) return;
    var glyphs = "ABCDEGIKMNOPQRUVWXYZ";
    var len = 8, timer = null;
    function roll() { var s = ""; for (var i = 0; i < len; i++) s += glyphs[Math.floor(Math.random() * glyphs.length)]; el.textContent = s; }
    roll();
    if (!reduce) timer = setInterval(roll, 140);
    window.addEventListener("pagehide", function () { clearInterval(timer); });
  })();
  if (C.lienOfficiel) $("#officialLink").href = C.lienOfficiel;

  // infos pratiques
  var dl = $("#infosList");
  (C.infos || []).forEach(function (it) {
    var d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = it.titre || ""; dd.textContent = it.texte || "";
    d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
  });

  // lettre
  var lb = $("#letterBody");
  (C.message || []).forEach(function (p) { var e = document.createElement("p"); e.textContent = p; lb.appendChild(e); });

  // playlist
  (function () {
    var slot = $("#playlistSlot"), url = (C.playlist && C.playlist.lien || "").trim(), embed = null, m;
    if (!url) {
      slot.innerHTML = '<div class="soon">La playlist arrive bientôt… 🤘</div>';
      return;
    }
    if ((m = url.match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist)\/([A-Za-z0-9]+)/))) {
      embed = "https://open.spotify.com/embed/" + m[1] + "/" + m[2] + "?theme=0";
    } else if ((m = url.match(/deezer\.com\/(?:[a-z]{2}\/)?(playlist|album|track)\/(\d+)/))) {
      embed = "https://widget.deezer.com/widget/dark/" + m[1] + "/" + m[2];
    }
    if (embed) {
      var f = document.createElement("iframe");
      f.className = "playlist-frame"; f.src = embed; f.loading = "lazy"; f.title = "Playlist";
      f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      slot.appendChild(f);
    }
    var a = document.createElement("a");
    a.className = "btn"; a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.textContent = embed ? "Ouvrir dans l'appli" : "Écouter la playlist";
    a.style.marginTop = "16px";
    slot.appendChild(a);
  })();

  /* ---------- Progression ---------- */
  var prog = $("#progress");
  ORDER.forEach(function () { prog.appendChild(document.createElement("li")); });
  function paintProgress() {
    var idx = ORDER.indexOf(current);
    $$("li", prog).forEach(function (li, i) { li.className = i < idx ? "done" : i === idx ? "now" : ""; });
  }
  paintProgress();

  /* ---------- Son ---------- */
  var soundBtn = $("#soundToggle");
  var soundOn = C.sonActiveParDefaut !== false;
  try { var saved = localStorage.getItem("hf-sound"); if (saved !== null) soundOn = saved === "1"; } catch (e) {}
  function setSound(on) {
    soundOn = on; S.setEnabled(on); soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
    try { localStorage.setItem("hf-sound", on ? "1" : "0"); } catch (e) {}
  }
  setSound(soundOn);
  soundBtn.addEventListener("click", function () { S.unlock(); setSound(!soundOn); if (soundOn) S.click(); });
  // Le navigateur n'autorise le son qu'après une première interaction
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    window.addEventListener(ev, function () { S.unlock(); }, { once: true, passive: true });
  });

  if (C.braises === false) FX.enable(false);

  /* ---------- Navigation ---------- */
  function go(id, push) {
    if (id === current) return;
    var from = $("#s-" + current), to = $("#s-" + id);
    if (!to) return;
    from.classList.remove("is-active", "enter");
    from.classList.add("leave");
    setTimeout(function () { from.classList.remove("leave"); }, 560);
    to.classList.add("is-active", "enter");
    setTimeout(function () { to.classList.remove("enter"); }, 1000);
    current = id;
    paintProgress();
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    if (push !== false) { try { history.pushState({ s: id }, "", "#" + id); } catch (e) {} }
    var h = to.querySelector("h1,h2"); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
    onEnter(id);
  }
  try { history.replaceState({ s: "gate" }, "", location.pathname + location.search); } catch (e) {}
  window.addEventListener("popstate", function (e) {
    var s = e.state && e.state.s;
    if (!s || s === "gate") s = unlocked ? "intro" : "gate";
    if (s === "reveal" && !revealed) s = "countdown";
    go(s, false);
  });

  $$("[data-go]").forEach(function (b) {
    b.addEventListener("click", function () { S.click(); go(b.getAttribute("data-go")); });
  });

  function onEnter(id) {
    if (id === "intro") typeIntro();
    if (id === "video") setupVideo();
    if (id === "extras") renderTicket();
    if (id === "reveal" || id === "extras") S.droneLevel(0.05);
  }

  /* ---------- 0 · Accès ---------- */
  var unlocked = false, revealed = false;
  var hold = $("#holdBtn"), fill = $(".hold-fill", hold), plate = $("#s-gate .plate"), status = $("#gateStatus");
  var code = (C.codeAcces || "").toString().trim();
  var form = $("#codeForm"), input = $("#codeInput");
  if (code) {
    form.classList.remove("hidden");
    $("#codeHint").textContent = C.indiceCode || "";
    if (!/^\d+$/.test(code)) input.setAttribute("inputmode", "text");
  }
  function codeOk() {
    if (!code) return true;
    return input.value.trim().toLowerCase() === code.toLowerCase();
  }
  function rejectCode() {
    form.classList.remove("bad"); void form.offsetWidth; form.classList.add("bad");
    status.textContent = "CODE INCORRECT — RÉESSAIE";
    S.boom(0.3);
    if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
  }

  var holdDur = 1500, holdP = 0, holding = false, last = 0, holdSnd = null, raf = 0;
  function loop(t) {
    var dt = last ? t - last : 16; last = t;
    holdP += (holding ? 1 : -2.5) * dt / holdDur;
    holdP = Math.max(0, Math.min(1, holdP));
    fill.style.transform = "scaleX(" + holdP + ")";
    if (holding && Math.random() < 0.25) S.tick();
    if (holdP >= 1) { holding = false; complete(); return; }
    if (holdP > 0 || holding) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; }
  }
  function startHold(e) {
    if (unlocked) return;
    if (e) e.preventDefault();
    if (code && !input.value.trim()) { rejectCode(); input.focus(); return; }
    holding = true; plate.classList.add("unlocking");
    status.textContent = "DÉCRYPTAGE EN COURS…";
    if (holdSnd) holdSnd.stop();
    holdSnd = S.holdStart();
    if (navigator.vibrate) navigator.vibrate(20);
    if (!raf) { last = 0; raf = requestAnimationFrame(loop); }
  }
  function endHold() {
    if (!holding) return;
    holding = false; plate.classList.remove("unlocking");
    if (holdSnd) { holdSnd.stop(); holdSnd = null; }
    if (!unlocked) status.textContent = "MAINTIENS JUSQU'AU BOUT…";
  }
  function complete() {
    raf = 0; last = 0;
    if (holdSnd) { holdSnd.stop(); holdSnd = null; }
    plate.classList.remove("unlocking");
    if (!codeOk()) { holdP = 0; fill.style.transform = "scaleX(0)"; rejectCode(); return; }
    unlocked = true;
    plate.classList.add("unlocked");
    status.classList.remove("blink");
    status.textContent = "ACCÈS AUTORISÉ";
    hold.disabled = true;
    S.clank(); S.droneOn();
    if (navigator.vibrate) navigator.vibrate([30, 60, 120]);
    FX.burst(50, window.innerWidth / 2, hold.getBoundingClientRect().top + 30);
    setTimeout(function () { go("intro"); }, 1100);
  }
  hold.addEventListener("pointerdown", startHold);
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { hold.addEventListener(ev, endHold); });
  hold.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  hold.addEventListener("keydown", function (e) { if ((e.key === " " || e.key === "Enter") && !e.repeat) startHold(e); });
  hold.addEventListener("keyup", function (e) { if (e.key === " " || e.key === "Enter") endHold(); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (codeOk()) { holdP = 1; complete(); fill.style.transform = "scaleX(1)"; } else rejectCode();
  });

  /* ---------- 1 · Intro (machine à écrire) ---------- */
  var typed = false, skipType = false;
  function typeIntro() {
    if (typed) return; typed = true;
    var spans = $$("#typer .tw"), btn = $("#s-intro .reveal-later");
    spans.forEach(function (s) { s.textContent = ""; });
    var sec = $("#s-intro");
    function skip() { skipType = true; }
    sec.addEventListener("pointerdown", skip, { once: true });
    (async function () {
      await wait(600);
      for (var i = 0; i < spans.length; i++) {
        var s = spans[i], txt = s.getAttribute("data-text");
        s.classList.add("typing");
        for (var c = 0; c < txt.length; c++) {
          if (skipType || reduce) { s.textContent = txt; break; }
          s.textContent = txt.slice(0, c + 1);
          if (txt[c] !== " " && c % 2 === 0) S.tick();
          await wait(txt[c] === "." ? 240 : 34);
        }
        s.classList.remove("typing");
        if (!skipType && !reduce) await wait(i === 1 ? 700 : 380);
        if (i === 2) S.boom(0.35);
      }
      btn.classList.add("shown");
    })();
  }

  /* ---------- 2 · Vidéo ---------- */
  var videoReady = false;
  function setupVideo() {
    if (videoReady) return; videoReady = true;
    var slot = $("#videoSlot"), ph = $("#videoPlaceholder"), V = C.video || {};
    if (V.type === "youtube" && V.youtubeId) {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(V.youtubeId) + "?rel=0&modestbranding=1&playsinline=1";
      f.title = "Message personnel"; f.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture"; f.allowFullscreen = true;
      ph.remove(); slot.appendChild(f);
      return;
    }
    var v = document.createElement("video");
    v.setAttribute("playsinline", ""); v.preload = "metadata";
    if (V.affiche) v.poster = V.affiche;
    v.src = V.fichier || "assets/video/video-revelation.mp4";
    var pb = document.createElement("button");
    pb.className = "playbtn"; pb.type = "button"; pb.setAttribute("aria-label", "Lire la vidéo");
    v.addEventListener("loadedmetadata", function () {
      ph.remove();
      if (v.videoHeight > v.videoWidth) slot.classList.add("portrait");
      slot.appendChild(v); slot.appendChild(pb);
      // affiche la première image si aucune affiche n'est fournie
      if (!V.affiche) { try { v.currentTime = 0.1; } catch (e) {} }
    });
    v.addEventListener("error", function () { /* le message d'attente reste affiché */ });
    pb.addEventListener("click", function () {
      S.click(); v.controls = true; pb.remove();
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    });
    v.addEventListener("play", function () { slot.classList.add("playing"); S.droneLevel(0.0001); });
    v.addEventListener("pause", function () { S.droneLevel(0.06); });
    v.addEventListener("ended", function () {
      S.droneLevel(0.07);
      if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
      var b = $("#s-video .btn"); b.classList.add("btn-danger"); b.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    v.load();
  }

  /* ---------- 3 · Compte à rebours ---------- */
  var target = Date.parse((C.festival && C.festival.dateDebut) || "2027-06-17T00:00:00+02:00");
  var units = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
  function pad(n, l) { n = String(n); while (n.length < l) n = "0" + n; return n; }
  function tick() {
    var d = Math.max(0, target - Date.now());
    units.d.textContent = pad(Math.floor(d / 864e5), 3);
    units.h.textContent = pad(Math.floor(d / 36e5) % 24, 2);
    units.m.textContent = pad(Math.floor(d / 6e4) % 60, 2);
    units.s.textContent = pad(Math.floor(d / 1e3) % 60, 2);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- 4 · Révélation ---------- */
  var overlay = $("#overlay"), onum = $("#overlayNum"), flash = $("#flash");
  $("#revealBtn").addEventListener("click", async function () {
    var b = this; if (b.disabled) return; b.disabled = true;
    S.click(); S.droneLevel(0.0001);
    overlay.classList.add("on");
    S.riser(2.9);
    for (var n = 3; n >= 1; n--) {
      onum.textContent = n; onum.classList.remove("hit"); void onum.offsetWidth; onum.classList.add("hit");
      S.boom(0.45 + (3 - n) * 0.12);
      if (navigator.vibrate) navigator.vibrate(40);
      await wait(reduce ? 400 : 950);
    }
    overlay.classList.remove("on");
    revealed = true;
    flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
    S.chord(); S.boom(1.3);
    if (navigator.vibrate) navigator.vibrate([120, 50, 200]);
    go("reveal");
    if (!reduce) {
      var st = $("#app"); st.classList.remove("shake"); void st.offsetWidth; st.classList.add("shake");
      FX.burst(170, window.innerWidth / 2, window.innerHeight * 0.3);
      setTimeout(function () { FX.burst(90, window.innerWidth * 0.2, window.innerHeight * 0.55); }, 350);
      setTimeout(function () { FX.burst(90, window.innerWidth * 0.8, window.innerHeight * 0.55); }, 600);
      FX.setIntensity(2.2);
    }
    b.disabled = false;
  });

  /* ---------- 5 · Bonus ---------- */
  var tabs = $$(".tab");
  function selectTab(t) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute("aria-selected", on ? "true" : "false");
      x.tabIndex = on ? 0 : -1;
      $("#" + x.getAttribute("aria-controls")).hidden = !on;
    });
    if (t.id === "tab-billet") renderTicket();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { S.click(); selectTab(t); });
    t.addEventListener("keydown", function (e) {
      var j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
      if (j === null) return;
      j = (j + tabs.length) % tabs.length; tabs[j].focus(); selectTab(tabs[j]);
    });
  });

  var ticketDone = false, tcv = $("#ticketCanvas");
  function renderTicket() {
    if (ticketDone || !window.HFTicket) return; ticketDone = true;
    window.HFTicket.render(tcv, C);
  }
  $("#ticketDl").addEventListener("click", function () { S.click(); renderTicket(); window.HFTicket && window.HFTicket.download(tcv); });

  $("#replayBtn").addEventListener("click", function () {
    S.click(); FX.setIntensity(1); typed = false; skipType = false;
    $("#s-intro .reveal-later").classList.remove("shown");
    // retour à l'écran d'accès, verrouillé comme au premier passage
    unlocked = false; revealed = false; holding = false; holdP = 0;
    fill.style.transform = "scaleX(0)";
    plate.classList.remove("unlocked", "unlocking");
    status.textContent = "PROTOCOLE D'ACCÈS — EN ATTENTE";
    status.classList.add("blink");
    hold.disabled = false;
    input.value = ""; form.classList.remove("bad");
    var vid = $("#videoSlot video"); if (vid) { vid.pause(); vid.currentTime = 0; }
    S.droneLevel(0.03);
    go("gate");
  });

  // lien direct de test : …/index.html#test-revelation
  if (startHash === "#test-revelation") {
    unlocked = true; revealed = true; go("reveal");
  }
})();
