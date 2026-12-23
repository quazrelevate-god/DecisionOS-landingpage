/* DecisionOS story · main: start-up, the loop, the playhead, Dex, and the page's chrome */
(function () {
  "use strict";
  var S = window.Story, T = window.THREE, html = document.documentElement;
  var cv = document.getElementById("cv"), stage = document.getElementById("stage");
  function calm() { html.className = "js read"; } // the same script as a quiet read; never an empty stage
  if (!html.classList.contains("film")) return;
  if (!S || !T || !window.THREEX || !S.def || !S.stops[11] || !cv) { calm(); return; }
  var dead = false, phone0 = S.phone;
  try { S.initWorld(cv, stage.clientWidth, stage.clientHeight); } catch (e) { S.err = e; calm(); return; }
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); dead = true; calm(); });

  var needSettle = true, last = 0, started = false, introOn = true, NS = S.NS, k0;
  var rail = document.querySelector(".rail-fill"), railDots = [].slice.call(document.querySelectorAll(".rail b")), skip = document.getElementById("skip"), end = document.getElementById("end"), cue = document.getElementById("cue");
  var PARTS = [1, 6, 8, 10, 11], railMark = document.querySelector(".rail-mark"), secs = [], tp = { x: 0, y: 0, z: 0 };
  [].forEach.call(document.querySelectorAll("#words .stop"), function (el) {
    secs[+el.getAttribute("data-stop")] = { el: el, on: null };
    [].forEach.call(el.querySelectorAll(".ln"), function (ln, i) { ln.style.setProperty("--i", i); }); // the lines come in one after another
  });
  /* the words: real text above the canvas. Each stop's lines come in when its picture is ready for them, and leave as the story moves on. */
  function words(k, t) {
    for (var j = 1; j <= NS; j++) {
      var d = S.stops[j], s = secs[j], on = j === k && t >= (d.words || 0) && !(d.wordsOff && t >= d.wordsOff);
      if (s && s.on !== on) { s.on = on; s.el.classList.toggle("on", on); }
    }
  }
  /* the small labels: each sits where its point of the world lands on screen */
  function tags() {
    for (var i = 0; i < S.tags.length; i++) {
      var g = S.tags[i], on = g.a > 0.5;
      if (on) { S.project(g.p, tp); on = tp.z < 1; if (on) g.el.style.transform = "translate3d(" + (tp.x + g.dx).toFixed(1) + "px," + (tp.y + g.dy).toFixed(1) + "px,0) translate(-50%,-50%)"; }
      if (g.on !== on) { g.on = on; g.el.classList.toggle("on", on); }
    }
  }
  railDots.forEach(function (b, i) { b.style.top = "calc(" + ((PARTS[i] - 1) / (NS - 1)) * 100 + "% - 3px)"; });
  function size() {
    if ((window.innerWidth < 760) !== phone0) { location.reload(); return; } // the world is laid out once for a narrow or a wide screen
    S.resize(stage.clientWidth, stage.clientHeight); S.forget(); needSettle = true;
  }

  window.addEventListener("pointermove", function (e) {
    var r = stage.getBoundingClientRect(), P = S.ptr;
    P.nx = ((e.clientX - r.left) / r.width) * 2 - 1; P.ny = ((e.clientY - r.top) / r.height) * 2 - 1; P.on = e.pointerType === "mouse";
  }, { passive: true });
  document.addEventListener("mouseleave", function () { S.ptr.on = false; });

  /* the playhead follows the scroll, with a speed limit, so every stop is seen at the pace it was written */
  function advance(P, dt) {
    var d = P - S.p, ad = Math.abs(d);
    if (ad < 0.0004) { S.p = P; return; }
    var k = S.clamp(Math.ceil(S.p + (d > 0 ? 0.0005 : -0.0005)), 2, NS), dur = S.stops[k].dur || 2;
    var vmax = (1 / dur) * (d < 0 ? 1.6 : 1) * (1 + 3.4 * Math.max(0, ad - 1.05));
    S.p += (d > 0 ? 1 : -1) * Math.min(ad, Math.min(ad * 7 + 0.04, vmax) * dt);
  }

  /* Dex: one live mark above the canvas, placed where its point in the world lands on screen.
     Faded only with its own fade(), never with CSS opacity. */
  var dexEl = document.getElementById("dex"), dex = null, dexNow = {}, dexVis = false, dexOff = 0, AWAY = "translate3d(-4000px,-4000px,0)", pr = { x: 0, y: 0, z: 0 };
  function dexUpdate() {
    var D = S.dexT;
    if (!window.DexMascot) return;
    if (D) S.project(D.p, pr);
    if (!D || D.a < 0.5 || pr.z > 1) {
      if (dex && dexVis) { dex.fade(0); dexVis = false; dexOff = S.time; }
      // once faded, or as soon as the story is at a stop with no Dex in it, the mark leaves the stage altogether
      if (dexEl && !dexVis && dexEl.style.transform !== AWAY && (!D || S.time - dexOff > 0.7)) dexEl.style.transform = AWAY;
      return;
    }
    if (!dex) {
      try { dex = DexMascot.mount(dexEl, { size: D.size, state: D.state, glow: "G3", tone: D.tone, reduced: false, interactive: false, label: "Dex" }); DexMascot.voice("sim"); } catch (e) { window.DexMascot = null; return; }
      dexNow = { size: D.size, state: D.state, tone: D.tone }; dex.fade(0, true);
    }
    var ch = null, key;
    dexEl.style.transform = "translate3d(" + (pr.x - D.size / 2).toFixed(1) + "px," + (pr.y - D.size / 2).toFixed(1) + "px,0)";
    for (key in dexNow) if (dexNow[key] !== D[key]) { ch = ch || {}; ch[key] = dexNow[key] = D[key]; }
    if (ch) dex.set(ch);
    if (!dexVis) { dex.fade(1); dexVis = true; }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (dead || document.hidden) { last = now; return; }
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    var r = stage.getBoundingClientRect(); if (r.bottom < -40) return; // scrolled past the story: nothing to draw
    S.time += dt;
    var P = S.hold != null ? S.hold : S.scroll.P(); // S.hold pins the playhead, for checking a moment between stops
    if (!started) { started = true; S.p = P; if (P > 1.02) { S.intro = 1; introOn = false; } }
    if (introOn) { S.intro = Math.min(1, S.intro + dt / 5.2); if (P > 1.02 || S.intro >= 1) { S.intro = 1; introOn = false; } }
    advance(P, dt);
    var k = S.p <= 1 ? 1 : S.clamp(Math.ceil(S.p - 1e-9), 2, NS), t = k === 1 ? S.intro : S.p - (k - 1), j;
    S.k = k; S.t = t; S.end = 0;
    S.resetCast();
    S.stops[k].cast(t);
    for (j = 1; j <= NS; j++) { // each stop's own things: the one on stage, and the one being left
      var vis = j === k || (j === k - 1 && t < 0.62);
      S.grp(j).visible = vis;
      if (vis) S.stops[j].props(j === k ? t : 1, j === k ? 0 : t);
    }
    S.stepCast(dt, needSettle);
    if (needSettle) { S.snapAir = true; needSettle = false; }
    S.render(dt);
    dexUpdate(); words(k, t); tags();
    var dk = S.sky.dark > 0.5; // the header's ink: while the dark is splitting open it stays light until the opening has reached it
    if (S.band.open > 0.0001) dk = S.band.y + S.band.open * S.band.open * 2.3 < 0.82;
    html.classList.toggle("is-dark", dk);
    if (rail) rail.style.transform = "scaleY(" + ((S.p - 1) / (NS - 1)).toFixed(4) + ")";
    if (railMark) railMark.style.top = (((S.p - 1) / (NS - 1)) * 100).toFixed(2) + "%";
    for (j = 0; j < railDots.length; j++) railDots[j].classList.toggle("on", S.p >= PARTS[j] - 0.5);
    if (skip) skip.classList.toggle("off", S.p > NS - 0.8);
    if (end) end.classList.toggle("on", S.end > 0.5);
    if (cue) { var cueOn = k === 1 && S.intro > 0.9 && P < 1.03 && S.p < 1.03; cue.classList.toggle("on", cueOn); if (!cueOn && (k > 1 || P > 1.3)) cue.style.display = "none"; else if (cue.style.display) cue.style.display = ""; }
    if (k !== k0) { k0 = k; stage.setAttribute("data-k", k); }
  }
  S.jump = function (k) { S.scroll.go(k, true); S.p = k; S.intro = 1; introOn = false; needSettle = true; }; // for checking a stop directly

  (function () {
    try { S.buildCast(); for (var k = 1; k <= NS; k++) S.stops[k].build(); S.forget(); S.setSky("burg"); }
    catch (e) { S.err = e; calm(); return; }
    S.scroll.init();
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else window.addEventListener("resize", size);
    S.started = true; html.classList.remove("loading");
    requestAnimationFrame(frame);
  })();
})();
