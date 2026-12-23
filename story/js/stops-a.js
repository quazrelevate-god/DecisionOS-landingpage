/* DecisionOS story · stops 1 to 4, the weight (the dark burgundy world).
   Each stop has build() (make its one object, once), rest() (where the camera settles: level, composed),
   cast(t) (world colour, camera, people, owner, line: the things shared by the whole story) and
   props(t, nx) (its own object; nx is how far the next stop has gone). words: when its words come in.
   The words themselves are real text above the canvas; nothing here draws a letter. */
(function () {
  "use strict";
  var T = window.THREE, S = window.Story; if (!T || !S || !S.v) return;
  var PI = Math.PI, TAU = PI * 2, sm = S.sm, lin = S.lin, lerp = S.lerp, v = S.v, M = S.MAP, O = S.O, N = S.N, ph = S.phone, W = S.own;

  /* ---------- shared by all three stop files ---------- */
  var rests = {}, groups = {};
  S.def = function (k, d) { d.k = k; S.stops[k] = d; };
  S.rest = function (k) { return rests[k] || (rests[k] = S.stops[k].rest()); };
  S.forget = function () { rests = {}; };
  S.grp = function (k) { if (!groups[k]) { groups[k] = new T.Group(); S.scene.add(groups[k]); } return groups[k]; };
  S.ease = function (t, a, b) { return S.io(lin(a, b, t)); };
  S.fly = function (k, u, midPos, midLook) { S.flyTo(S.rest(k - 1), S.rest(k), u, midPos, midLook); };
  /* the two places the one object stands: under centred words, or beside words set on the left (on a phone the words are always on top) */
  S.heroA = ph ? { ox: 0, oy: -0.15 } : { ox: 0, oy: -0.14 };
  S.heroB = ph ? { ox: 0, oy: -0.15 } : { ox: 0.225, oy: -0.02 };
  S.resetCast = function () { // what every stop starts from, before it says otherwise
    var L = S.line, K = S.links, i;
    S.dexT = null; S.band.open = 0; S.mirror = 0; S.moteA = 1; S.mistA = 1; S.handA = 1;
    W.a = 0; W.ring = 1; W.light = 1; W.s = 0.55;
    L.trem = 0; L.from = 0; L.to = 0; L.head = 2;
    K.a = 0; K.tight = 0; K.grow = 0; K.r0 = 1.1;
    O.tbob = 0.1; for (i = 1; i < N; i++) { O.ta[i] = 0; O.tsp[i] = 0; }
    for (i = 0; i < S.tags.length; i++) S.tags[i].a = 0;
  };

  /* =====================================================================================
     1 · Forty people. One memory. Yours.        forty points of light, and one thin gold ring
     ===================================================================================== */
  var L1, th1 = [], s1 = [], a1 = [];
  S.def(1, {
    dur: 1, words: 0,
    build: function () {
      var r = S.rng(5), V = S.stops[1].rest(), tv = Math.tan((V.fov * PI) / 360), i, j, nx, ny, z, dz, n, ok, used = [], on = { x: (M.own1.x - V.pos.x) / (V.d * tv * S.aspect), y: (M.own1.y - V.pos.y) / (V.d * tv) };
      L1 = new Float32Array(N * 3);
      for (i = 1; i < N; i++) { // a quiet scatter with real depth, clear of the words and of the ring
        n = 0;
        do {
          nx = (r() * 2 - 1) * 0.93; ny = (r() * 2 - 1) * 0.84; ok = ph ? ny < -0.02 && ny > -0.8 : !(ny > -0.02 && Math.abs(nx) < 0.6);
          if (Math.abs(nx - on.x) * S.aspect < 0.2 && Math.abs(ny - on.y) < 0.2) ok = false;
          for (j = 0; ok && j < used.length; j++) if (Math.abs(used[j][0] - nx) * S.aspect < 0.085 && Math.abs(used[j][1] - ny) < 0.085) ok = false;
        } while (!ok && ++n < 200);
        used.push([nx, ny]); z = -17 + r() * 22; dz = V.pos.z - z;
        S.setL(L1, i, V.pos.x + nx * dz * tv * S.aspect, V.pos.y + ny * dz * tv, z);
        th1.push(r() * 0.5); s1.push(3.4 + r() * 2.2); a1.push(0.55 + r() * 0.45);
      }
    },
    rest: function () { return S.shot(M.C1, ph ? 13 : 30, 1, ph ? 44 : 36); },
    cast: function (t) {
      S.setSky("burg");
      var R = S.rest(1), c = S.cam, u = S.out(t);
      c.pos.copy(R.pos); c.look.copy(R.look); c.fov = R.fov; c.roll = 0; c.pos.z += (1 - u) * 7; c.look.z += (1 - u) * 7;
      for (var i = 1; i < N; i++) S.pt(i, L1[i * 3], L1[i * 3 + 1], L1[i * 3 + 2], a1[i - 1] * sm(th1[i - 1], th1[i - 1] + 0.16, t), s1[i - 1]);
      W.p.copy(M.own1); W.a = sm(0.5, 0.7, t); W.s = 0.55; W.ring = sm(0.55, 0.9, t);
    },
    props: function () {},
  });
  S.setL = function (L, i, x, y, z) { L[i * 3] = x; L[i * 3 + 1] = y; L[i * 3 + 2] = z; };

  /* =====================================================================================
     2 · Everything waits for you.   (flight one: the dive into the threads)
         every person's thread runs to the gold ring and pulls tight; the ring takes the strain, pressed small and trembling
     ===================================================================================== */
  var L2;
  S.def(2, {
    dur: 3.4, words: 0.66,
    build: function () {
      var r = S.rng(23), i, C = M.own1, a, d;
      L2 = new Float32Array(N * 3);
      for (i = 1; i < N; i++) { // a fan of far ends, on the side away from the words
        if (ph) { a = PI + 0.12 + r() * (PI - 0.24); d = 2.5 + r() * 2.6; S.setL(L2, i, C.x + Math.cos(a) * d * 0.82, C.y + Math.sin(a) * d * 0.9 + (Math.sin(a) > -0.5 ? -0.2 : 0), C.z - 3 + r() * 5); }
        else { a = (r() * 2 - 1) * 1.7; d = 2.3 + r() * 1.9; S.setL(L2, i, C.x + Math.max(-1.7, Math.cos(a) * d * 0.9), C.y + Math.sin(a) * d * 0.9, C.z - 3 + r() * 5); }
      }
    },
    rest: function () { return ph ? S.shot(M.own1, 7.6, 1, 44, S.heroB) : S.shot(M.own1, 1, 11.6, 36, S.heroB); },
    cast: function (t) {
      S.setSky("burg");
      S.fly(2, S.ease(t, 0.02, 0.72), v(0, 0.5, 0), null);
      var w = sm(0.08, 0.6, t), i, o, load = sm(0.45, 0.85, t);
      for (i = 1; i < N; i++) { o = i * 3; S.pt(i, lerp(L1[o], L2[o], w), lerp(L1[o + 1], L2[o + 1], w), lerp(L1[o + 2], L2[o + 2], w), lerp(a1[i - 1], 0.95, w), lerp(s1[i - 1], 3.2, w)); }
      // the strain: pressed a little smaller, and a fine tremor that never quite settles
      var tr = load * (0.012 * Math.sin(S.time * 23) + 0.008 * Math.sin(S.time * 37 + 1));
      W.p.set(M.own1.x + tr, M.own1.y + tr * 0.6, M.own1.z); W.a = 1; W.s = lerp(0.6, 0.47, load) * (1 + tr); W.light = 1 + 0.5 * load;
      var K = S.links; K.a = sm(0.1, 0.3, t); K.grow = lin(0.14, 0.62, t) * 1.36; K.tight = sm(0.4, 0.85, t); K.r0 = W.s * 1.02;
    },
    props: function () {},
  });

  /* =====================================================================================
     3 · Miscommunication. Missed communication.
         two strands leave you from one point, a mirror pair. The silver one arcs over and lands in the wrong place
         (heard, not understood). The gold one dips under and stops short (never arrived).
     ===================================================================================== */
  var C3W = v(12, -2.2, -5), own3 = v(C3W.x - 2.3, C3W.y + 0.1, C3W.z), per3 = v(C3W.x + 2.0, C3W.y + 0.1, C3W.z), PER = 4;
  var sil3, gold3, tagMis, tagMiss, ARC = 0.62, MISS = 0.9, SHORT = 0.58;
  function strand(n, f) { var a = new Float32Array(n * 3), i, p; for (i = 0; i < n; i++) { p = f(i / (n - 1)); a[i * 3] = p[0]; a[i * 3 + 1] = p[1]; a[i * 3 + 2] = p[2]; } return a; }
  function up3(u) { return [lerp(own3.x + 0.52, per3.x, u), own3.y + Math.sin(PI * u) * ARC + sm(0.35, 1, u) * MISS, own3.z]; } // over, and down beside them: wrong place
  function dn3(u) { return [lerp(own3.x + 0.52, per3.x, u), own3.y - Math.sin(PI * u) * ARC, own3.z]; }                           // under, and it stops short
  S.def(3, {
    dur: 3, words: 0.6,
    build: function () {
      var g = S.grp(3), wm = S.mat({ glow: 0.75, rough: 0.28, cap: true }).m;
      sil3 = S.wire(strand(90, up3), 0.012, wm, false); g.add(sil3);
      gold3 = S.wire(strand(90, function (u) { return dn3(u * SHORT); }), 0.012, S.goldRing, false); g.add(gold3);
      tagMis = S.tag("Misunderstood", 3); tagMiss = S.tag("Missed", 3, { cls: "au" });
    },
    rest: function () { var C = C3W; return ph ? S.shot(v(C.x, C.y - 0.6, C.z), 8.4, 1, 44, S.heroB) : S.shot(v(C.x - 1.4, C.y, C.z), 1, 11, 36, S.heroB); },
    cast: function (t) {
      S.setSky("burg");
      S.fly(3, S.ease(t, 0, 0.56), v(0, 0.6, 2), null);
      var out = sm(0.03, 0.26, t);
      S.layout(L2, 0.95 * (1 - out), 3.2);
      W.p.copy(t < 0.12 ? M.own1 : own3); W.a = 1; W.s = 0.5;
      var K = S.links; K.a = 1 - out; K.grow = 1.36; K.tight = 1; K.r0 = 0.62;
      S.ptV(PER, per3, sm(0.3, 0.42, t), 5.6);
    },
    props: function (t, nx) {
      var go = sm(0.05, 0.4, nx), dr = S.io(lin(0.34, 0.68, t)), p;
      sil3.visible = gold3.visible = t > 0.34 && go < 0.999;
      S.draw(sil3.geometry, go, dr); S.draw(gold3.geometry, go, dr); // they leave together, and part
      p = up3(1); tagMis.p.set(p[0], p[1] + 0.42, p[2]); tagMis.a = t > 0.7 && nx < 0.04 ? 1 : 0;
      p = dn3(SHORT); tagMiss.p.set(p[0] + 0.1, p[1] - 0.4, p[2]); tagMiss.a = t > 0.74 && nx < 0.04 ? 1 : 0;
    },
  });

  /* =====================================================================================
     4 · It's 9:40 pm. You're still chasing updates.        a watch face at 9:40, its second hand sweeping live, and one ember point falling away
     ===================================================================================== */
  var clock3, SLIP = 7, R3 = 2.4;
  S.def(4, {
    dur: 2.8, words: 0.62,
    build: function () { clock3 = S.makeClock(R3); clock3.g.position.copy(M.C3); S.grp(4).add(clock3.g); },
    rest: function () { var C = M.C3; return ph ? S.shot(v(C.x + 0.3, C.y - 0.9, C.z), 8.4, 1, 44, S.heroB) : S.shot(v(C.x + 0.2, C.y - 0.5, C.z), 1, 11, 36, S.heroB); },
    cast: function (t) {
      S.setSky("burg");
      S.fly(4, S.ease(t, 0, 0.62), v(0, 0.8, 3), null);
      var out = sm(0.03, 0.26, t), C = M.C3, w = sm(0.62, 0.98, t);
      W.p.copy(own3); W.a = 1 - out; W.s = 0.5;
      S.ptV(PER, per3, 1 - out, 5.6);
      // one point slips off the rim and falls
      S.pt(SLIP, C.x + lerp(2.08, 2.75, w), C.y + lerp(-1.2, -4.1, w * w), C.z + 0.2, t > 0.3 ? sm(0.48, 0.58, t) * lerp(1, 0.8, w) : 0, 5.6); S.ptFx(SLIP, t > 0.3 ? 1 : 0, S.EMBER);
    },
    props: function (t) { clock3.set(sm(0.2, 0.74, t)); },
  });

  /* =====================================================================================
     5 · Software hands you a template. Your business isn't one.
         your ring sits inside a box of thin bars: the template. It presses on the bars; the walls fall open flat,
         with a little bounce, and the ring rises out of the box and grows to its own size.
     ===================================================================================== */
  var cage, faces = [], E4 = 2, tagBox;
  function bounce(x) { x = S.clamp(x, 0, 1); var n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + 0.75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + 0.9375 : n * (x -= 2.625 / d) * x + 0.984375; }
  S.def(5, {
    dur: 3.2, words: 0.6,
    build: function () {
      var g = S.grp(5), h = E4 / 2, th = 0.024, m = S.mat({ glow: 0.6, rough: 0.3, cap: true }).m;
      var gx = new T.BoxGeometry(E4 + th, th, th), gy = new T.BoxGeometry(th, E4, th), gz = new T.BoxGeometry(th, th, E4 + th);
      function bar(geo, par, x, y, z) { var b = new T.Mesh(geo, m); b.position.set(x, y, z); par.add(b); return b; }
      cage = new T.Group(); cage.position.copy(M.C4); cage.rotation.set(0.32, 0.62, 0); g.add(cage);
      bar(gx, cage, 0, -h, h); bar(gx, cage, 0, -h, -h); bar(gz, cage, h, -h, 0); bar(gz, cage, -h, -h, 0); // its floor stays
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (n, i) { // each wall is hinged on the floor, and falls outward
        var p = new T.Group(), alongZ = n[0] !== 0; p.position.set(n[0] * h, -h, n[1] * h); cage.add(p);
        bar(alongZ ? gz : gx, p, 0, E4, 0); bar(gy, p, alongZ ? 0 : h, h, alongZ ? h : 0); bar(gy, p, alongZ ? 0 : -h, h, alongZ ? -h : 0);
        faces.push({ p: p, ax: alongZ ? "z" : "x", sign: alongZ ? -n[0] : n[1], d: [0, 0.035, 0.015, 0.05][i] });
      });
      tagBox = S.tag("Template", 5);
    },
    rest: function () { var C = M.C4; return ph ? S.shot(v(C.x, C.y + 0.2, C.z), 9.4, 1, 44, S.heroB) : S.shot(v(C.x + 0.2, C.y + 0.5, C.z), 1, 12.5, 36, S.heroB); },
    cast: function (t) {
      S.setSky("burg");
      S.fly(5, S.ease(t, 0, 0.56), v(0, 1.2, 3), null);
      S.pt(SLIP, M.C3.x + 2.75, M.C3.y - 4.1, M.C3.z + 0.2, 0.8 * (1 - sm(0, 0.2, t)), 5.6); S.ptFx(SLIP, 1, S.EMBER);
      var drop = (1 - S.out(lin(0.24, 0.46, t))) * 8, press = sm(0.46, 0.58, t) * (1 - sm(0.6, 0.66, t)), free = S.out(lin(0.7, 0.95, t));
      // inside the box, a size smaller than it; pressing out against the bars; then up, out of it, and its own size
      W.p.set(M.C4.x, M.C4.y + drop - 0.08 + free * 1.75, M.C4.z); W.a = sm(0.14, 0.32, t);
      W.s = lerp(0.56, 1.02, free) * (1 + 0.05 * press); W.light = 1 + 0.4 * free;
    },
    props: function (t) {
      var drop = (1 - S.out(lin(0.24, 0.46, t))) * 8, sq = sm(0.46, 0.58, t) * (1 - sm(0.6, 0.66, t)), i;
      cage.visible = t > 0.22; cage.position.set(M.C4.x, M.C4.y + drop, M.C4.z); cage.scale.set(1 + 0.03 * sq, 1 - 0.02 * sq, 1 + 0.03 * sq);
      for (i = 0; i < 4; i++) { var f = faces[i]; f.p.rotation[f.ax] = f.sign * bounce(lin(0.6 + f.d, 0.86 + f.d, t)) * (PI / 2); } // flat on the floor, after a small bounce
      tagBox.p.set(M.C4.x, M.C4.y + drop - E4 * 0.5 - 0.55, M.C4.z); tagBox.a = t > 0.38 && t < 0.6 ? 1 : 0; // named while it holds you; once open it needs no name
    },
  });
})();
