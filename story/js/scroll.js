/* DecisionOS story · scroll: one tall track, one fixed stage, 11 rest points.
   Scrolling moves the story forward and it settles on the next stop by itself. */
(function () {
  "use strict";
  var S = window.Story, track, stage, Y = [], LONG = { 2: 1.5, 7: 1.7, 8: 1.7, 10: 1.3 }, NS = 11, snaps = [], touch = false, target = 1, lastKey = 0, lastW = 0;

  function layout() {
    var vh = stage.offsetHeight || window.innerHeight, k;
    Y = [0, 0];
    for (k = 2; k <= NS; k++) Y[k] = Y[k - 1] + Math.round(vh * (LONG[k] || 1));
    track.style.height = Y[NS] + vh + "px";
    for (k = 1; k <= NS; k++) if (snaps[k]) snaps[k].style.top = Y[k] + "px";
    lastW = window.innerWidth;
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  function top() { return track.getBoundingClientRect().top + window.scrollY; }
  function P() { // the playhead the scroll position asks for, 1..11
    var y = window.scrollY - top();
    if (y <= 0) return 1;
    for (var k = 2; k <= NS; k++) if (y <= Y[k]) return k - 1 + (y - Y[k - 1]) / (Y[k] - Y[k - 1]);
    return NS;
  }
  function go(k, instant) {
    target = k = S.clamp(k, 1, NS);
    window.scrollTo({ top: top() + Y[k], behavior: instant ? "auto" : "smooth" });
  }
  function init() {
    track = document.getElementById("track"); stage = document.getElementById("stage");
    touch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    if (touch) {
      document.documentElement.classList.add("touch");
      for (var k = 1; k <= NS; k++) { var d = document.createElement("div"); d.className = "snap"; track.appendChild(d); snaps[k] = d; }
    }
    layout();
    if (!touch && window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.create({
        trigger: track, start: "top top", end: function () { return "+=" + Y[NS]; }, invalidateOnRefresh: true,
        snap: {
          snapTo: function (v, self) {
            var y = v * Y[NS], dir = self ? self.direction : 0, k;
            for (k = 2; k <= NS; k++) if (y <= Y[k]) break;
            k = Math.min(k, NS);
            var f = (y - Y[k - 1]) / (Y[k] - Y[k - 1]), to = dir > 0 ? (f > 0.04 ? k : k - 1) : dir < 0 ? (f < 0.96 ? k - 1 : k) : f < 0.5 ? k - 1 : k;
            return Y[to] / Y[NS];
          },
          directional: false, duration: { min: 0.4, max: 0.95 }, delay: 0.07, ease: "power2.inOut",
        },
      });
    }
    window.addEventListener("resize", function () { if (!touch || Math.abs(window.innerWidth - lastW) > 2) layout(); });
    window.addEventListener("keydown", function (e) {
      var el = e.target, inCtl = el && el.closest && el.closest("a,button,summary,input,textarea,select");
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (el && el.type === "range") return; // the trust dial keeps its own arrow keys
      if (window.scrollY > top() + Y[NS] + 8) return; // past the story: keys scroll the page as usual
      var dir = 0, now = Date.now();
      if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === "ArrowRight" || (e.key === " " && !e.shiftKey && !inCtl)) dir = 1;
      else if (e.key === "ArrowUp" || e.key === "PageUp" || e.key === "ArrowLeft" || (e.key === " " && e.shiftKey && !inCtl)) dir = -1;
      else if (e.key === "Home") { e.preventDefault(); go(1); return; }
      else if (e.key === "End") { e.preventDefault(); go(NS); return; }
      if (!dir) return;
      var base = now - lastKey < 1200 ? target : Math.round(P());
      lastKey = now;
      if (dir > 0 && base >= NS) return; // let the page run on into the questions
      e.preventDefault(); go(base + dir);
    });
    var skip = document.getElementById("skip");
    if (skip) skip.addEventListener("click", function (e) { e.preventDefault(); go(NS); });
    // the logo is a plain link home to the landing page
  }
  S.scroll = { init: init, P: P, go: go, layout: layout, y: function (k) { return top() + Y[k]; } };
})();
