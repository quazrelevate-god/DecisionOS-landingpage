// Dex, the DecisionOS mark, everywhere on the page.
//
// vendor/dex-mascot.js is the app's own glass mascot (window.DexMascot). This file:
//  1. adds one motion of our own, "MS" (scroll count): the nodes sit as ONE drop, split
//     into TWO, then THREE, following window.__dexScroll = { stage: 0|1|2, frac: 0..1 },
//     which the pinned "before / during / after" band writes as you scroll;
//  2. mounts a mark into every [data-dex] element, lazily, with a preset per kind;
//  3. keeps the nav mark's glass in tune with the band behind it (dark over the bands).
//
// Never put opacity / filter / transform-with-opacity on an ancestor of a mark: it flattens
// the glass (see the mascot's own notes). Fade a mark with handle.fade(v).

(function () {
  const api = window.DexMascot;
  const need = window.__dexRequire;
  if (!api || !need) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. the scroll-count motion ---------- */
  const mo = need('components/dexmark/motions');
  const sp = need('components/dexmark/springs');
  const { G0, R0 } = mo;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  // node radii (× R0) for one drop, two drops and three
  const R1 = [0.86, 1.46, 0.86];
  const R2 = [1.2, 1.16, 1.16];
  const R3 = [1, 1, 1];

  if (!mo.MOTION_BY_ID.MS) {
    const MS = {
      id: 'MS',
      name: 'Scroll count',
      desc: 'One drop splits into two, then three, as the page scrolls; liquid between, still at rest.',
      init(v) {
        v.p = new sp.Spring(0, 62, 10.5); // the count, 0..2, on a soft spring: liquid, a little overshoot
        v.pre = new sp.Spring(0, 140, 12); // the pull toward the next split before it happens
      },
      step(v, t, dt, env, o) {
        const S = window.__dexScroll || { stage: 0, frac: 0 };
        v.p.step(S.stage, dt);
        v.pre.step(S.stage < 2 ? clamp((S.frac - 0.55) / 0.45, 0, 1) : 0, dt);
        const p = clamp(v.p.x, -0.12, 2.12);
        const a = clamp(p, 0, 1);
        const b = clamp(p - 1, 0, 1);
        const h = G0 * 0.7;
        const pull = v.pre.x * 0.09;
        // 1 → 2: the left node leaves the drop; 2 → 3: the middle comes home, the right one goes out
        const x0 = -h * a - (G0 - h) * b - (S.stage === 0 ? pull : 0);
        const x1 = h * a - h * b - (S.stage === 1 ? pull * 0.6 : 0);
        const x2 = h * a + (G0 - h) * b + (S.stage === 1 ? pull : 0);
        const rr = [0, 1, 2].map((i) => lerp(lerp(R1[i], R2[i], a), R3[i], b));
        const breathe = Math.sin(t * 1.35);
        o.nodes = [
          { x: x0, y: 0, r: R0 * rr[0] * (1 + 0.02 * breathe) },
          { x: x1, y: 0, r: R0 * rr[1] * (1 + 0.02 * breathe) },
          { x: x2, y: 0, r: R0 * rr[2] * (1 + 0.02 * breathe) },
        ];
        o.exact = false;
        o.nk = 95;
        o.nc = 9;
        o.neck = 0.5 + 0.12 * v.pre.x;
        // the glass: circle with one drop, squircle with two, rounded square with three
        o.s = env.lock == null ? clamp(p, 0, 2) : env.lock;
        const vel = v.p.v;
        o.sx = 1 + clamp(vel * 0.05, -0.07, 0.07) + v.pre.x * 0.025;
        o.sy = 1 / o.sx;
        o.wob = [[3, clamp(Math.abs(vel) * 0.025, 0, 0.035), t * 2.2]];
        o.scale = 1 + 0.014 * breathe;
        o.rot = clamp(vel * 0.04, -0.06, 0.06);
      },
    };
    mo.MOTIONS.push(MS);
    mo.MOTION_BY_ID.MS = MS;
  }

  /* ---------- 2. presets per kind ---------- */
  const PRESETS = {
    brand: { size: 30, tone: 'light', glow: 'G0', interactive: false },
    'brand-dark': { size: 30, tone: 'dark', glow: 'G0', interactive: false },
    tiny: { size: 22, tone: 'dark', glow: 'G0', interactive: false },
    'tiny-light': { size: 22, tone: 'light', glow: 'G0', interactive: false },
    ask: { size: 28, tone: 'light', glow: 'G0', interactive: false },
    cmp: { size: 26, tone: 'dark', glow: 'G0', interactive: false },
    setup: { size: 42, tone: 'light', glow: 'G3' },
    final: { size: 132, tone: 'dark', glow: 'G3' },
    pillars: { size: 300, tone: 'dark', glow: 'G3', state: null, motion: 'MS' },
  };
  const pillarsSize = () => Math.round(clamp(window.innerWidth * 0.24, 150, 340) * (window.innerWidth < 900 ? 0.62 : 1));

  const mountOne = (el) => {
    if (el._dex) return el._dex;
    const kind = el.dataset.dex;
    const o = { state: 'idle', ...PRESETS[kind], reduced: reduce, label: 'Dex' };
    if (kind === 'pillars') o.size = pillarsSize();
    if (kind === 'final' && window.innerWidth < 620) o.size = 96;
    const h = api.mount(el, o);
    el._dex = h;
    return h;
  };

  // Marks above the fold mount now; the rest when they come near the screen.
  const all = Array.from(document.querySelectorAll('[data-dex]'));
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { mountOne(e.target); io.unobserve(e.target); } }), { rootMargin: '300px 0px' })
    : null;
  all.forEach((el) => {
    if (!io || el.closest('.nav')) mountOne(el);
    else io.observe(el);
  });

  /* ---------- 3. the nav mark follows the band behind it ---------- */
  const nav = document.getElementById('nav');
  const navMark = nav && nav.querySelector('[data-dex]');
  if (nav && navMark) {
    let dark = null;
    const sync = () => {
      const d = nav.classList.contains('is-over-dark');
      if (d === dark || !navMark._dex) return;
      dark = d;
      navMark._dex.set({ tone: d ? 'dark' : 'light' });
    };
    new MutationObserver(sync).observe(nav, { attributes: true, attributeFilter: ['class'] });
    sync();
  }

  // The pinned band's mark resizes with the window.
  let rz;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      const el = document.querySelector('[data-dex="pillars"]');
      if (el && el._dex) el._dex.set({ size: pillarsSize() });
    }, 200);
  });

  window.Dex = { mount: mountOne };
})();
