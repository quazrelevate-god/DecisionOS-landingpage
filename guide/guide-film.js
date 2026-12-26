/* The build film: the app's own film, recorded from the karma-redesign build.
   It plays (muted, looping) while it is on screen and pauses when it is not. */
(() => {
  "use strict";
  const v = document.querySelector("[data-build-film] video");
  if (!v) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.removeAttribute("loop"); return; }
  let touched = false;
  v.addEventListener("pause", (e) => { if (e.isTrusted && !v.dataset.auto) touched = true; delete v.dataset.auto; });
  new IntersectionObserver(([e]) => {
    if (touched) return;
    if (e.isIntersecting) v.play().catch(() => {});
    else { v.dataset.auto = "1"; v.pause(); }
  }, { threshold: 0.4 }).observe(v);
})();
