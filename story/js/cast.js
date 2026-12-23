/* DecisionOS story · cast: the few things the story is told with.
   People are small soft points of light; the owner is a thin gold ring with a light at its centre;
   one line runs through the whole world; the logo's shapes are built once from its two paths,
   and the story closes down a tunnel of the logo's outline.
   Stops place them; nothing here knows the script. */
(function () {
  "use strict";
  var T = window.THREE, X = window.THREEX, S = window.Story; if (!T || !S || !S.v) return;
  var PI = Math.PI, TAU = PI * 2, sm = S.sm, lerp = S.lerp, clamp = S.clamp, v = S.v, G = S.G, ph = S.phone;
  var skyMats = [], _v = new T.Vector3(), _w = new T.Vector3(), _c = new T.Color();

  /* ---------- the map: where everything stands. One world, the camera travels through it. ---------- */
  var C5 = v(40, -2, -72), CM = v(44, G + 3.52, -190), GX = 56, C8 = v(44, G + (ph ? 4.7 : 2.6), -292), C9 = v(60, G + 3.5, -352), C10 = v(60, G + 2.6, -420);
  var TS = 5, T0 = v(C10.x + (ph ? 0.4 : 0.6), G + 4.3, C10.z - 12); // the tunnel at the close: the size of its rings, and the middle of its mouth
  var MS5 = ph ? 2.5 : 3.0, own5 = ph ? v(C5.x - 1.5, C5.y - 1.4, C5.z) : v(C5.x - 3.7, C5.y - 1.5, C5.z);
  var KX = 0.2296, KY = 0.1272; // the logo, 1 high: its three nodes sit at x = -KX, 0, KX and y = KY above its middle
  var M = (S.MAP = {
    C1: v(0, 0, 0), own1: ph ? v(0, -4.6, 0) : v(0, -3.1, 0), C3: v(24, -1, -10), C4: v(46, -2, -30), C5: C5,
    own5: own5, MS5: MS5, tip5: v(own5.x + 0.066 * MS5, own5.y - (0.467 + KY) * MS5, own5.z), dex5: ph ? v(C5.x + 1.9, C5.y - 6.5, C5.z) : v(C5.x + 3.9, C5.y - 1.6, C5.z),
    CM: CM, MS6: 7, fri: v(CM.x - (ph ? 3.7 : 5.7), G + 1.25, CM.z + 2.2),
    gates: [0, 1, 2, 3].map(function (i) { return v(GX, G + 2.25, -216 - i * (ph ? 4.6 : 8)); }), CG: v(GX, G + 2.25, -216 - 1.5 * (ph ? 4.6 : 8)),
    C8: C8, MS8: 10.1, seal: ph ? v(C8.x + 1.5, C8.y - 3.5, C8.z + 0.2) : v(C8.x + 5.7, C8.y, C8.z),
    C9: C9, C10: C10, dex10: v(C10.x - (ph ? 2.3 : 5.2), C10.y, C10.z), own10: v(C10.x + (ph ? 0.8 : 0.4), C10.y, C10.z), team10: v(C10.x + (ph ? 4.2 : 6.4), C10.y, C10.z),
    T0: T0, TS: TS, tip11: v(T0.x + 0.0988 * TS, T0.y - 0.6268 * TS, T0.z), KX: KX, KY: KY, // tip11: the tip of the tail of the first ring, where the line ends
  });
  M.node6 = function (i) { return v(CM.x + (i - 1) * KX * M.MS6, CM.y + KY * M.MS6, CM.z); };
  M.node8 = function (i) { return v(C8.x + (i - 1) * KX * M.MS8, C8.y, C8.z); };

  /* ---------- metals that follow the world's colour ---------- */
  /* glow: how far it lifts into light in the dark worlds. fixed: a colour that never changes. */
  S.mat = function (o) {
    o = o || {};
    var e = { m: S.metal(0xffffff, o.rough == null ? 0.36 : o.rough, { fade: o.fade, double: o.double, metal: o.metal, cap: o.cap, grain: o.grain, bump: o.bump }), glow: o.glow || 0, fixed: o.fixed || null, a: 1, day: o.day || 0 };
    skyMats.push(e); return e;
  };

  /* ---------- a tube along a run of points, ordered along its length so it can be drawn by length ---------- */
  S.tube = function (pts, rad, radial, closed) {
    var n = pts.length / 3, R = radial || 8, pos = new Float32Array(n * R * 3), nor = new Float32Array(n * R * 3), side = new Float32Array(n * R * 3), uv = new Float32Array(n * R * 2), as = new Float32Array(n * R);
    var idx = new Uint32Array((closed ? n : n - 1) * R * 6), i, j, k = 0, t = new T.Vector3(), nn = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), len = 0;
    function P(i, out) { i = closed ? (i + n) % n : clamp(i, 0, n - 1); return out.set(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2]); }
    P(1, t).sub(P(0, d)).normalize();
    nn.set(0, 1, 0); if (Math.abs(t.y) > 0.9) nn.set(1, 0, 0);
    if (closed) nn.set(0, 0, 1); // flat closed curves keep their frame facing forward
    nn.addScaledVector(t, -nn.dot(t)).normalize();
    for (i = 0; i < n; i++) {
      P(i + 1, t).sub(P(i - 1, d)).normalize();
      nn.addScaledVector(t, -nn.dot(t)).normalize(); b.crossVectors(t, nn);
      if (i) len += P(i, d).distanceTo(P(i - 1, _v));
      var r = typeof rad === "function" ? rad(i / (n - 1), i) : rad;
      P(i, d);
      for (j = 0; j < R; j++) {
        var a = (j / R) * TAU, cx = Math.cos(a), sx = Math.sin(a), o = (i * R + j) * 3;
        var dx = cx * nn.x + sx * b.x, dy = cx * nn.y + sx * b.y, dz = cx * nn.z + sx * b.z;
        pos[o] = d.x + dx * r; pos[o + 1] = d.y + dy * r; pos[o + 2] = d.z + dz * r;
        nor[o] = dx; nor[o + 1] = dy; nor[o + 2] = dz; side[o] = nn.x; side[o + 1] = nn.y; side[o + 2] = nn.z;
        uv[(i * R + j) * 2] = len * 0.5; uv[(i * R + j) * 2 + 1] = j / R; as[i * R + j] = len;
      }
    }
    var segs = closed ? n : n - 1;
    for (i = 0; i < segs; i++) for (j = 0; j < R; j++) {
      var a0 = i * R + j, a1 = i * R + ((j + 1) % R), b0 = ((i + 1) % n) * R + j, b1 = ((i + 1) % n) * R + ((j + 1) % R);
      idx[k++] = a0; idx[k++] = b0; idx[k++] = a1; idx[k++] = a1; idx[k++] = b0; idx[k++] = b1;
    }
    var g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setAttribute("normal", new T.BufferAttribute(nor, 3)); g.setAttribute("uv", new T.BufferAttribute(uv, 2));
    g.setAttribute("aSide", new T.BufferAttribute(side, 3)); g.setAttribute("aS", new T.BufferAttribute(as, 1));
    g.setIndex(new T.BufferAttribute(idx, 1));
    g.userData = { segs: segs, per: R * 6, len: len };
    return g;
  };
  S.draw = function (geo, from, to) { // show only part of a tube, by fraction of its length
    var u = geo.userData, a = Math.round(clamp(from, 0, 1) * u.segs), b = Math.round(clamp(to, 0, 1) * u.segs);
    geo.setDrawRange(a * u.per, Math.max(0, b - a) * u.per);
  };
  function closer(m) { m.userData.close = function (f) { S.draw(m.geometry, 0, f); m.visible = f > 0.004; }; return m; }
  /* a thin wire along a closed or open run of points, that can draw itself */
  S.wire = function (pts, thick, mat, closed) { var m = new T.Mesh(S.tube(pts, thick, 6, closed !== false), mat); return closer(m); };
  /* a ring that can close: a circle of radius r in its own XY plane, starting at the top */
  S.ring = function (r, thick, mat, n) {
    n = n || 96; var pts = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) { var a = PI / 2 - (i / n) * TAU; pts[i * 3] = Math.cos(a) * r; pts[i * 3 + 1] = Math.sin(a) * r; pts[i * 3 + 2] = 0; }
    var m = new T.Mesh(S.tube(pts, thick, 8, true), mat); m.castShadow = true; return closer(m);
  };

  /* ---------- the logo, from its two paths (shape only; it takes the story's own colours) ---------- */
  var RING_D = "M406 0H838A406 406 0 0 1 1125.1 693.1L729.6 1088.6L588.15 947.15L723.3 812H406A406 406 0 0 1 406 0ZM406 200H838A206 206 0 0 1 983.66 551.66L723.3 812V664A52 52 0 0 0 671.3 612H406A206 206 0 0 1 406 200Z";
  var CHAIN_D = "M424.45 355.95A100.3 100.3 0 0 0 569.55 355.95A72.5 72.5 0 0 1 674.45 355.95A100.3 100.3 0 0 0 819.55 355.95A72.5 72.5 0 1 1 819.55 456.05A100.3 100.3 0 0 0 674.45 456.05A72.5 72.5 0 0 1 569.55 456.05A100.3 100.3 0 0 0 424.45 456.05A72.5 72.5 0 1 1 424.45 355.95Z";
  var LG = null;
  function logo() {
    if (LG) return LG;
    var d = new X.SVGLoader().parse('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1244 1089"><path fill-rule="evenodd" d="' + RING_D + '"/><path d="' + CHAIN_D + '"/></svg>');
    var ring = X.SVGLoader.createShapes(d.paths[0]), chain = X.SVGLoader.createShapes(d.paths[1]);
    if (ring.length > 1 && !ring[0].holes.length) { ring.sort(function (a, b) { return b.getLength() - a.getLength(); }); ring[0].holes.push(new T.Path(ring[1].getPoints(24))); ring = [ring[0]]; }
    return (LG = { ring: ring, chain: chain });
  }
  /* a thin plate of the logo: "ring" (the ring with its tail), "chain" (the three linked nodes) or "both"; size is its height */
  S.logoPlate = function (part, size, depth, mat) {
    var L = logo(), sh = part === "ring" ? L.ring : part === "chain" ? L.chain : L.ring.concat(L.chain), s = size / 1089, du = depth / s;
    var geo = new T.ExtrudeGeometry(sh, { depth: du, bevelEnabled: false, curveSegments: ph ? 24 : 40 });
    geo.applyMatrix4(new T.Matrix4().makeScale(s, -s, s).multiply(new T.Matrix4().makeTranslation(-622, -544.5, -du / 2)));
    var idx = geo.index; if (idx) { for (var i = 0; i < idx.count; i += 3) { var a = idx.getX(i); idx.setX(i, idx.getX(i + 2)); idx.setX(i + 2, a); } } // the flip in y turned the faces round; turn them back
    else { var p = geo.attributes.position, nrm = geo.attributes.normal, uvv = geo.attributes.uv, tmp; for (i = 0; i < p.count; i += 3) { [p, nrm, uvv].forEach(function (at) { if (!at) return; for (var c = 0; c < at.itemSize; c++) { tmp = at.array[i * at.itemSize + c]; at.array[i * at.itemSize + c] = at.array[(i + 2) * at.itemSize + c]; at.array[(i + 2) * at.itemSize + c] = tmp; } }); } }
    geo.computeVertexNormals();
    var pp = geo.attributes.position, uu = geo.attributes.uv; for (i = 0; i < pp.count; i++) uu.setXY(i, pp.getX(i), pp.getY(i) + pp.getZ(i)); // the grain runs across it at the scale of the world
    var m = new T.Mesh(geo, mat); m.castShadow = true; return m;
  };
  /* one of the logo's outlines as a run of points: "outer" (ring and tail), "inner" (the ring's hole) or "chain"; it starts nearest to (sx, sy) */
  S.logoPts = function (which, size, n, sx, sy) {
    var L = logo(), c = which === "chain" ? L.chain[0] : which === "inner" ? L.ring[0].holes[0] : L.ring[0], q = c.getSpacedPoints(n), out = new Float32Array(n * 3), i, best = 0, bd = 1e9;
    q.length = n; // the last point repeats the first
    for (i = 0; i < n; i++) { q[i] = { x: (q[i].x - 622) / 1089, y: -(q[i].y - 544.5) / 1089 }; var dd = (q[i].x - (sx || 0)) * (q[i].x - (sx || 0)) + (q[i].y - (sy || 0)) * (q[i].y - (sy || 0)); if (sx != null && dd < bd) { bd = dd; best = i; } }
    for (i = 0; i < n; i++) { var p = q[(i + best) % n]; out[i * 3] = p.x * size; out[i * 3 + 1] = p.y * size; out[i * 3 + 2] = 0; }
    return out;
  };

  /* ---------- points of light: flat, soft, a few pixels across with a faint halo ---------- */
  S.makePoints = function (n) {
    var geo = new T.BufferGeometry(), P = { n: n, pos: new Float32Array(n * 3), col: new Float32Array(n * 3), sz: new Float32Array(n), al: new Float32Array(n) };
    geo.setAttribute("position", new T.BufferAttribute(P.pos, 3)); geo.setAttribute("aCol", new T.BufferAttribute(P.col, 3)); geo.setAttribute("aSize", new T.BufferAttribute(P.sz, 1)); geo.setAttribute("aAlpha", new T.BufferAttribute(P.al, 1));
    P.mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { uPx: { value: S.pr || 1 }, uFar: { value: 200 }, uA: { value: 1 } },
      vertexShader: "attribute vec3 aCol; attribute float aSize, aAlpha; uniform float uPx, uFar, uA; varying vec3 vC; varying float vA;\nvoid main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z; vC = aCol; vA = aAlpha * uA * (1.0 - smoothstep(uFar * 0.5, uFar, d)); gl_PointSize = aSize * uPx * 2.8 * clamp(24.0 / max(d, 1.0), 0.5, 1.5); }",
      fragmentShader: "varying vec3 vC; varying float vA;\nvoid main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float core = 1.0 - smoothstep(0.24, 0.38, d); float halo = pow(max(0.0, 1.0 - d), 2.2) * 0.3; float a = vA * max(core, halo); if (a < 0.004) discard; gl_FragColor = vec4(vC, a); }",
    });
    P.m = new T.Points(geo, P.mat); P.m.frustumCulled = false; P.m.renderOrder = 6;
    P.touch = function () { geo.attributes.position.needsUpdate = true; geo.attributes.aCol.needsUpdate = true; geo.attributes.aSize.needsUpdate = true; geo.attributes.aAlpha.needsUpdate = true; };
    return P;
  };
  /* the forty (1..40) and the owner's light (0). Targets are set by the stops; soft springs carry them. */
  var N = S.N, O = (S.O = {
    n: N, x: new Float32Array(N * 3), vel: new Float32Array(N * 3), t: new Float32Array(N * 3), a: new Float32Array(N), ta: new Float32Array(N), s: new Float32Array(N), ts: new Float32Array(N),
    col: new Float32Array(N * 3), sp: new Float32Array(N), tsp: new Float32Array(N), k: new Float32Array(N), ph: new Float32Array(N), bob: 0.1, tbob: 0.1,
  });
  var people, ownRing, ownMat;
  S.own = { p: v(0, 0, 0), cur: v(0, 0, 0), a: 0, ca: 0, s: 0.55, cs: 0.55, ring: 1, light: 1 };
  function buildPeople() {
    var r = S.rng(7), i;
    for (i = 0; i < N; i++) { O.k[i] = 7 + r() * 8; O.ph[i] = r() * TAU; O.ts[i] = O.s[i] = 3.4; }
    people = S.people = S.makePoints(N); S.scene.add(people.m);
    ownMat = S.metal(S.GOLD, 0.3, { emissive: S.GOLD, e: 0.6 });
    ownRing = S.ring(1, 0.017, ownMat, 120); ownRing.castShadow = false; S.scene.add(ownRing);
  }
  S.pt = function (i, x, y, z, a, s) { var o = i * 3; O.t[o] = x; O.t[o + 1] = y; O.t[o + 2] = z; if (a != null) O.ta[i] = a; if (s != null) O.ts[i] = s; };
  S.ptV = function (i, p, a, s) { S.pt(i, p.x, p.y, p.z, a, s); };
  S.ptFx = function (i, special, color) { O.tsp[i] = special || 0; if (color) { O.col[i * 3] = color.r; O.col[i * 3 + 1] = color.g; O.col[i * 3 + 2] = color.b; } };
  S.ptAt = function (i, out) { return (out || new T.Vector3()).set(O.x[i * 3], O.x[i * 3 + 1], O.x[i * 3 + 2]); };
  S.layout = function (L, a, s) { for (var i = 1; i < N; i++) S.pt(i, L[i * 3], L[i * 3 + 1], L[i * 3 + 2], a, s); };
  var WARM = new T.Color(1, 0.9, 0.72);
  function stepPeople(dt, snap) {
    var i, j, o, e = 1 - Math.exp(-dt * 5), sk = S.sky, W = S.own, tm = S.time, b;
    O.bob += (O.tbob - O.bob) * (snap ? 1 : e);
    // the owner: a thin gold ring that faces you, and a small light at its centre
    if (snap || W.ca < 0.02) { W.cur.copy(W.p); W.cs = W.s; }
    else { W.cur.lerp(W.p, 1 - Math.exp(-dt * 7)); W.cs += (W.s - W.cs) * e; }
    W.ca += (W.a - W.ca) * (snap ? 1 : 1 - Math.exp(-dt * 7));
    ownRing.position.copy(W.cur); ownRing.scale.setScalar(Math.max(0.0001, W.cs)); ownRing.quaternion.copy(S.camera.quaternion);
    ownRing.userData.close(W.ring * sm(0.02, 0.9, W.ca)); ownMat.emissiveIntensity = lerp(0.95, 0.25, sk.day);
    S.pt(0, W.cur.x, W.cur.y, W.cur.z, W.ca * W.light, 5.2); O.sp[0] = O.tsp[0] = 1; O.col[0] = WARM.r; O.col[1] = WARM.g; O.col[2] = WARM.b;
    for (i = 0; i < N; i++) {
      o = i * 3;
      if (snap || O.a[i] < 0.02 || !i) { for (j = 0; j < 3; j++) { O.x[o + j] = O.t[o + j]; O.vel[o + j] = 0; } if (snap) { O.a[i] = O.ta[i]; O.s[i] = O.ts[i]; O.sp[i] = O.tsp[i]; } }
      else { var k = O.k[i], damp = Math.exp(-dt * 2.2 * Math.sqrt(k)); for (j = 0; j < 3; j++) { O.vel[o + j] = (O.vel[o + j] + (O.t[o + j] - O.x[o + j]) * k * dt) * damp; O.x[o + j] += O.vel[o + j] * dt; } }
      O.a[i] += (O.ta[i] - O.a[i]) * e; O.s[i] += (O.ts[i] - O.s[i]) * e; O.sp[i] += (O.tsp[i] - O.sp[i]) * e;
      b = i ? O.bob : 0;
      people.pos[o] = O.x[o] + Math.sin(tm * 0.31 + O.ph[i]) * b; people.pos[o + 1] = O.x[o + 1] + Math.sin(tm * 0.43 + O.ph[i] * 1.7) * b; people.pos[o + 2] = O.x[o + 2];
      people.col[o] = lerp(sk.ink.r, O.col[o], O.sp[i]); people.col[o + 1] = lerp(sk.ink.g, O.col[o + 1], O.sp[i]); people.col[o + 2] = lerp(sk.ink.b, O.col[o + 2], O.sp[i]);
      people.sz[i] = O.s[i]; people.al[i] = O.a[i];
    }
    people.mat.uniforms.uFar.value = S.sky.far * 1.2; people.touch();
  }

  /* ---------- the line: one silver stroke through the whole world, drawn as far as the story has gone.
     From the owner's yes onward it is gold. ---------- */
  var line = (S.line = { to: 0, from: 0, trem: 0, f: {}, head: 2 }), lineMesh, lineMirror, lineMat, headMesh, headMat, P = null, PN = 0;
  function buildLine() {
    var c = [], names = {}, g = M.gates, i, p;
    function add(p, name) { if (name) names[name] = c.length; c.push(p); }
    // 5: out of the tail of the mark, to Dex
    add(M.tip5, "own5");
    if (ph) { add(v(own5.x + 0.75, own5.y - 2.7, C5.z + 0.3)); add(v(C5.x - 0.2, C5.y - 5.3, C5.z + 0.5)); add(M.dex5, "dex5"); add(v(C5.x + 3.5, C5.y - 6.8, C5.z - 2)); add(v(C5.x + 5, C5.y - 5, C5.z - 13)); }
    else { add(v(own5.x + 1.2, own5.y - 2.6, C5.z + 0.4)); add(v(C5.x - 0.2, C5.y - 3.3, C5.z + 0.6)); add(v(C5.x + 2.4, C5.y - 2.6, C5.z + 0.4)); add(M.dex5, "dex5"); add(v(C5.x + 5.8, C5.y - 1.0, C5.z - 1.6)); add(v(C5.x + 7.5, C5.y - 1.8, C5.z - 13)); }
    // 6: into the silver world, through the small ring that carries the date, and behind the mark from node to node
    add(v(46, -4.2, -98)); add(v(44, G + 1.4, -126)); add(v(38.5, G + 0.42, -152)); add(v(36.2, G + 0.4, -171)); add(M.fri, "ravi");
    add(v(CM.x - 3.3, CM.y + KY * 7 - 0.5, CM.z + 0.4));
    for (i = 0; i < 3; i++) { p = M.node6(i); p.z -= 0.12; add(p, "n" + (i + 1)); }
    add(v(CM.x + 3.9, CM.y + 0.9, CM.z - 1.0)); add(v(CM.x + 8.6, G + 2.6, CM.z - 9)); add(v(GX, G + 2.25, CM.z - 18));
    // 7: straight through the four gates
    for (i = 0; i < 4; i++) add(g[i], "g" + (i + 1));
    add(v(GX, G + 2.1, g[3].z - 11)); add(v(50, G + 1.5, -266)); add(v(39, G + 1.2, -280)); add(v(C8.x - 9, G + 1.5, C8.z + 1.5)); add(v(C8.x - 4.6, C8.y - 0.06, C8.z + 0.2));
    // 8: behind the three nodes, then on to the seal
    for (i = 0; i < 3; i++) { p = M.node8(i); p.z -= 0.14; add(p, i === 0 ? "steps" : i === 2 ? "n8c" : null); }
    if (ph) { add(v(C8.x + 3.5, C8.y - 0.9, C8.z)); add(v(C8.x + 3.1, C8.y - 2.7, C8.z)); add(v(M.seal.x, M.seal.y, M.seal.z - 0.18), "seal"); add(v(C8.x - 0.4, G + 0.6, C8.z - 2.5)); add(v(C8.x + 7, G + 0.4, C8.z - 15)); }
    else { add(v(C8.x + 4.3, C8.y + 0.03, C8.z - 0.1)); add(v(M.seal.x, M.seal.y, M.seal.z - 0.18), "seal"); add(v(C8.x + 8.6, G + 1.2, C8.z - 4.5)); add(v(C8.x + 13, G + 0.42, C8.z - 15)); }
    // 9: along the floor, past the field
    add(v(66, G + 0.36, -322), "field"); add(v(70, G + 0.36, -346)); add(v(68.5, G + 0.36, -374), "fieldEnd");
    // 10: Dex, the owner, the team
    add(v(62.5, G + 0.7, -399)); add(v(C10.x - (ph ? 6 : 9.5), G + 1.5, C10.z + 2.6)); add(M.dex10, "dex10"); add(M.own10, "own10"); add(M.team10, "team10");
    // 11: round, and into the tail of the first ring of the tunnel. The line ends where it began: in the mark.
    add(v(M.team10.x + 2.6, G + 1.7, C10.z - 4.5)); add(v(T0.x + 3.4, G + 1.0, T0.z + 2.2)); add(M.tip11, "tip");
    var curve = new T.CatmullRomCurve3(c, false, "centripetal"); curve.arcLengthDivisions = 9000;
    var len = curve.getLength(); PN = Math.round(len / (ph ? 0.36 : 0.26));
    var sp = curve.getSpacedPoints(PN - 1); P = new Float32Array(PN * 3);
    for (i = 0; i < PN; i++) { P[i * 3] = sp[i].x; P[i * 3 + 1] = sp[i].y; P[i * 3 + 2] = sp[i].z; }
    var from = 0; // where each named point sits along the line, as a fraction
    Object.keys(names).forEach(function (nm) {
      var p = c[names[nm]], best = from, bd = 1e9;
      for (var j = from; j < PN; j++) { var d = (P[j * 3] - p.x) * (P[j * 3] - p.x) + (P[j * 3 + 1] - p.y) * (P[j * 3 + 1] - p.y) + (P[j * 3 + 2] - p.z) * (P[j * 3 + 2] - p.z); if (d < bd) { bd = d; best = j; } if (d > bd + 900) break; }
      line.f[nm] = best / (PN - 1); from = best;
    });
    line.f.end = 1; line.len = len;
    var f = line.f, rad = function (u) { return S.keys([[0, 0.02], [f.dex5, 0.022], [f.ravi, 0.04], [f.g4, 0.04], [f.seal, 0.04], [f.field, 0.05], [f.fieldEnd, 0.05], [f.dex10, 0.032], [f.team10, 0.032], [1, 0.026]], u); };
    var geo = S.tube(P, rad, ph ? 6 : 8, false);
    lineMat = new T.ShaderMaterial({
      fog: true,
      uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { uSilver: { value: new T.Color() }, uGold: { value: new T.Color() }, uTime: { value: 0 }, uTrem: { value: 0 }, uHead: { value: 0 }, uGoldS: { value: 1e9 }, uDay: { value: 0 }, uHdr: { value: 2 } }]),
      vertexShader: [
        "attribute vec3 aSide; attribute float aS; uniform float uTime, uTrem, uHead; varying vec3 vNv; varying float vS;",
        "#include <fog_pars_vertex>",
        "void main(){",
        "  vec3 p = position; float w = uTrem * (1.0 - smoothstep(0.0, 12.0, uHead - aS)) * smoothstep(0.0, 1.5, aS);",
        "  p += aSide * sin(aS * 2.6 - uTime * 9.0) * 0.035 * w + cross(aSide, normal) * sin(aS * 1.7 + uTime * 6.0) * 0.025 * w;",
        "  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0); vNv = normalMatrix * normal; vS = aS;",
        "  gl_Position = projectionMatrix * mvPosition;",
        "  #include <fog_vertex>",
        "}"].join("\n"),
      fragmentShader: [
        "uniform vec3 uSilver, uGold; uniform float uGoldS, uDay, uHdr; varying vec3 vNv; varying float vS;",
        "#include <fog_pars_fragment>",
        "void main(){",
        "  vec3 N = normalize(vNv); float up = N.y * 0.5 + 0.5;",
        "  vec3 base = mix(uSilver, uGold, smoothstep(uGoldS - 1.2, uGoldS + 1.2, vS));",
        "  float chrome = mix(0.3, 0.95, smoothstep(0.22, 0.8, up)) + 0.55 * pow(max(0.0, 1.0 - abs(up - 0.8) * 5.0), 2.0);",
        "  vec3 lit = base * chrome;",
        "  vec3 glow = base * uHdr * (0.62 + 0.38 * abs(N.z));",
        "  gl_FragColor = vec4(mix(glow, lit, uDay), 1.0);",
        "  #include <fog_fragment>",
        "}"].join("\n"),
    });
    lineMesh = S.lineMesh = new T.Mesh(geo, lineMat); lineMesh.frustumCulled = false; lineMesh.castShadow = true; S.scene.add(lineMesh);
    lineMirror = new T.Mesh(geo, lineMat); lineMirror.frustumCulled = false; lineMirror.scale.y = -1; lineMirror.position.y = 2 * G; lineMirror.visible = false; S.scene.add(lineMirror);
    headMat = S.mat({ glow: 1.5, fixed: new T.Color(), rough: 0.2 });
    headMesh = new T.Mesh(new T.SphereGeometry(1, 16, 12), headMat.m); S.scene.add(headMesh);
    line.rad = rad;
  }
  line.at = function (f, out) { // a point on the line
    var x = clamp(f, 0, 1) * (PN - 1), i = Math.min(PN - 2, Math.floor(x)), u = x - i, o = i * 3;
    return (out || new T.Vector3()).set(lerp(P[o], P[o + 3], u), lerp(P[o + 1], P[o + 4], u), lerp(P[o + 2], P[o + 5], u));
  };
  S.mirror = 0; // 1: the polished floor shows the line again, upside down
  function stepLine() {
    var sk = S.sky, u = lineMat.uniforms;
    S.draw(lineMesh.geometry, line.from, line.to);
    lineMesh.visible = line.to - line.from > 0.0002;
    u.uTime.value = S.time; u.uTrem.value = line.trem; u.uHead.value = line.to * lineMesh.geometry.userData.len;
    u.uSilver.value.copy(S.SILVER).lerp(_c.setHex(0x6f7783), sk.day); u.uGold.value.copy(S.GOLD).multiplyScalar(lerp(1.15, 0.9, sk.day));
    u.uGoldS.value = line.f.own10 * lineMesh.geometry.userData.len; u.uDay.value = sk.day; u.uHdr.value = sk.hdr;
    headMat.fixed.copy(line.to > line.f.own10 + 0.0005 ? S.GOLD : S.SILVER); headMat.day = 0.25;
    line.at(line.to, headMesh.position); headMesh.scale.setScalar(line.rad(line.to) * line.head); headMesh.visible = lineMesh.visible && line.to < 0.9995 && line.head > 0.01;
    lineMirror.visible = false; // the floor is brushed, not a mirror: one line, drawn once
  }

  /* ---------- threads: every person's fine wire to the owner ---------- */
  var LN = 40, LM = 26, links = (S.links = { a: 0, grow: 0, tight: 0, r0: 1.15 }), linkGeo, linkPos, linkCol, linkPar = [], linkMesh;
  function buildLinks() {
    var r = S.rng(31), i, total = LN * LM * 2;
    linkPos = new Float32Array(total * 3); linkCol = new Float32Array(total * 3);
    for (i = 0; i < LN; i++) linkPar.push({ amp: 0.5 + r() * 0.9, turns: (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.5), ph: r() * TAU, d: r() * 0.35 });
    linkGeo = new T.BufferGeometry(); linkGeo.setAttribute("position", new T.BufferAttribute(linkPos, 3)); linkGeo.setAttribute("color", new T.BufferAttribute(linkCol, 3));
    linkMesh = new T.LineSegments(linkGeo, new T.LineBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: true, toneMapped: false }));
    linkMesh.frustumCulled = false; S.scene.add(linkMesh);
  }
  var _fw = new T.Vector3(), _a3 = new T.Vector3(), _b3 = new T.Vector3(), _e1 = new T.Vector3(), _e2 = new T.Vector3(), _p0 = new T.Vector3(), _p1 = new T.Vector3();
  function linkPoint(i, u, A, B, out) {
    var p = linkPar[i], d = A.distanceTo(B), ang = p.ph + u * p.turns * TAU;
    var rad = d * 0.045 * p.amp * Math.sin(PI * u) + (0.08 + p.amp * 0.14) * links.tight * sm(0.5, 0.78, u) * (1 - sm(0.8, 0.97, u));
    out.lerpVectors(A, B, u).addScaledVector(_e1, Math.cos(ang) * rad).addScaledVector(_e2, Math.sin(ang) * rad);
  }
  function stepLinks() {
    linkMesh.visible = links.a > 0.004; if (!linkMesh.visible) return;
    S.camera.getWorldDirection(_fw);
    var i, j, o = 0, C = S.own.cur, hdr = 0.6 * links.a, cr = 0.87 * hdr, cg = 0.9 * hdr, cb = 0.95 * hdr;
    for (i = 0; i < LN; i++) {
      var A = S.ptAt(i + 1, _a3), p = linkPar[i], gr = clamp((links.grow - p.d) / (1 - 0.35), 0, 1), B = _b3.subVectors(A, C);
      // each thread ends exactly on the gold rim: the ring faces the camera, so the end sits in that same plane, at the ring's own radius
      B.addScaledVector(_fw, -B.dot(_fw)); if (B.lengthSq() < 1e-8) B.set(0, 1, 0); B.normalize().multiplyScalar(S.own.cs).add(C);
      _e1.subVectors(B, A).normalize(); _e2.set(0, 1, 0); if (Math.abs(_e1.y) > 0.9) _e2.set(1, 0, 0);
      _e2.cross(_e1).normalize(); _e1.crossVectors(_w.subVectors(B, A).normalize(), _e2);
      linkPoint(i, 0, A, B, _p0);
      for (j = 1; j <= LM; j++) {
        var u = j / LM, on = (u <= gr + 0.0001 ? 0.35 + 0.65 * u : 0) * O.a[i + 1]; linkPoint(i, u, A, B, _p1);
        linkPos[o] = _p0.x; linkPos[o + 1] = _p0.y; linkPos[o + 2] = _p0.z; linkPos[o + 3] = _p1.x; linkPos[o + 4] = _p1.y; linkPos[o + 5] = _p1.z;
        linkCol[o] = linkCol[o + 3] = cr * on; linkCol[o + 1] = linkCol[o + 4] = cg * on; linkCol[o + 2] = linkCol[o + 5] = cb * on;
        o += 6; _p0.copy(_p1);
      }
    }
    linkGeo.attributes.position.needsUpdate = true; linkGeo.attributes.color.needsUpdate = true;
  }

  /* ---------- the air: a little drifting dust, and faint streaks when the camera flies ---------- */
  var motes, moteMat, streaks, streakPos, SN = 90, sPar = [], travel = 0, speed = 0, lastCam = new T.Vector3(), haveLast = false;
  S.disc = function () {
    var cv = document.createElement("canvas"); cv.width = cv.height = 64; var c = cv.getContext("2d"), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.35, "rgba(255,255,255,0.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(cv);
  };
  function buildAir() {
    var r = S.rng(99), n = ph ? 500 : 900, p = new Float32Array(n * 3), i;
    for (i = 0; i < n; i++) { p[i * 3] = 30 + (r() - 0.5) * 150; p[i * 3 + 1] = (r() - 0.42) * 52; p[i * 3 + 2] = 40 - r() * 580; }
    var g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3));
    moteMat = new T.PointsMaterial({ size: 0.1, map: S.disc(), transparent: true, depthWrite: false, fog: true, toneMapped: false, sizeAttenuation: true });
    motes = new T.Points(g, moteMat); motes.frustumCulled = false; S.scene.add(motes);
    streakPos = new Float32Array(SN * 6);
    for (i = 0; i < SN; i++) { var a = r() * TAU, rr = 2.4 + r() * 13; sPar.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr * 0.75, z: r() * 70 }); }
    var sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(streakPos, 3));
    streaks = new T.LineSegments(sg, new T.LineBasicMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0 }));
    streaks.frustumCulled = false; S.camera.add(streaks);
  }
  function stepAir(dt, snap) {
    var cam = S.camera, i;
    if (snap || !haveLast) { lastCam.copy(cam.position); haveLast = true; speed = 0; }
    _v.subVectors(cam.position, lastCam); lastCam.copy(cam.position);
    cam.getWorldDirection(_w); var fwd = _v.dot(_w), sp = dt > 0 ? fwd / dt : 0;
    speed += (clamp(sp, -160, 160) - speed) * Math.min(1, dt * 6); travel += fwd; S.camSpeed = Math.abs(speed);
    var a = S.sm(12, 42, Math.abs(speed)), len = clamp(Math.abs(speed) * 0.06, 0, 8);
    streaks.visible = a > 0.01;
    if (streaks.visible) {
      for (i = 0; i < SN; i++) { var s = sPar[i], z = -((((s.z - travel) % 70) + 70) % 70) - 0.5; streakPos[i * 6] = s.x; streakPos[i * 6 + 1] = s.y; streakPos[i * 6 + 2] = z; streakPos[i * 6 + 3] = s.x; streakPos[i * 6 + 4] = s.y; streakPos[i * 6 + 5] = z - len; }
      streaks.geometry.attributes.position.needsUpdate = true;
      streaks.material.opacity = a * lerp(0.2, 0.07, S.sky.day); streaks.material.color.copy(S.sky.ink).multiplyScalar(lerp(1.2, 1, S.sky.day));
    }
    moteMat.color.copy(S.sky.ink); moteMat.opacity = lerp(0.1, 0.04, S.sky.day) * (S.moteA == null ? 1 : S.moteA);
    motes.position.y = Math.sin(S.time * 0.11) * 0.8;
  }

  /* ---------- the tunnel: the logo's outline, one behind another, down to a vanishing point ----------
     Every ring is the same two contours (the ring with its tail, and its hole), drawn as a thin stroke of one
     width on screen with a faint halo, in the story's gold. The rings stand on a treadmill ahead of the camera:
     near ones fade as they pass, new ones fade in at the far end, and the way bends a little so they never sit
     dead behind each other. o: size (a ring's height), gap (between rings), n (how many). */
  S.makeTunnel = function (o) {
    var L = logo(), div = ph ? 18 : 28, pos = [], nrm = [], side = [], idx = [], i;
    function contour(curve) { // a closed outline as a ribbon: two vertices a point, pushed apart in the shader
      var q = curve.getPoints(div), P = [], n, base = pos.length / 3, x, y, l;
      for (i = 0; i < q.length; i++) { x = (q[i].x - 622) / 1089; y = -(q[i].y - 406) / 1089; l = P.length; if (!l || Math.abs(x - P[l - 1][0]) + Math.abs(y - P[l - 1][1]) > 1e-5) P.push([x, y]); }
      l = P.length - 1; if (Math.abs(P[0][0] - P[l][0]) + Math.abs(P[0][1] - P[l][1]) < 1e-5) P.pop();
      n = P.length;
      for (i = 0; i < n; i++) {
        var a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], ax = a[1] - b[1], ay = b[0] - a[0], bx = b[1] - c[1], by = c[0] - b[0], la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1;
        ax /= la; ay /= la; bx /= lb; by /= lb;
        var mx = ax + bx, my = ay + by, ml = Math.hypot(mx, my) || 1, k; mx /= ml; my /= ml; k = 1 / Math.max(0.5, mx * ax + my * ay); // corners stay sharp
        pos.push(b[0], b[1], 0, b[0], b[1], 0); nrm.push(mx * k, my * k, mx * k, my * k); side.push(-1, 1);
      }
      for (i = 0; i < n; i++) { var p0 = base + i * 2, p1 = base + ((i + 1) % n) * 2; idx.push(p0, p0 + 1, p1, p1, p0 + 1, p1 + 1); }
    }
    contour(L.ring[0]); contour(L.ring[0].holes[0]);
    var sg = new T.ShapeGeometry(L.ring, ph ? 10 : 16), sp = sg.attributes.position, si = sg.index, base = pos.length / 3; // the faintest fill, so each ring reads as a plate of the mark
    for (i = 0; i < sp.count; i++) { pos.push((sp.getX(i) - 622) / 1089, -(sp.getY(i) - 406) / 1089, 0); nrm.push(0, 0); side.push(2); }
    for (i = 0; i < si.count; i++) idx.push(base + si.getX(i));
    sg.dispose();
    var geo = new T.InstancedBufferGeometry(), ids = new Float32Array(o.n); for (i = 0; i < o.n; i++) ids[i] = i;
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("aN", new T.Float32BufferAttribute(nrm, 2)); geo.setAttribute("aSide", new T.Float32BufferAttribute(side, 1));
    geo.setAttribute("aIdx", new T.InstancedBufferAttribute(ids, 1)); geo.setIndex(idx); geo.instanceCount = o.n;
    var BEND = "vec2 bend(float d){ return vec2(sin(d * 0.0875) * 0.38 + sin(d * 0.0396 + 1.0) * 0.23, cos(d * 0.0688) * 0.23) * smoothstep(0.0, 24.0, d); }";
    var mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false,
      uniforms: {
        uCol: { value: S.GOLD.clone() }, uA: { value: 0 }, uCamD: { value: 0 }, uDrift: { value: 0 }, uTime: { value: 0 }, uGap: { value: o.gap }, uSpan: { value: o.gap * o.n }, uSize: { value: o.size },
        uPxK: { value: 0.001 }, uW: { value: 5 }, uCore: { value: 0.6 }, uFill: { value: 0.022 }, uTwist: { value: 0.004 },
        uBox: { value: new T.Vector4(0, 0, 0, 0) }, uMask: { value: 0 }, uDim: { value: 0.1 }, uHead: { value: 0 }, uRes: { value: new T.Vector2(1, 1) },
      },
      vertexShader: [
        "attribute vec2 aN; attribute float aSide, aIdx;",
        "uniform float uCamD, uDrift, uTime, uGap, uSpan, uSize, uPxK, uW, uTwist; varying float vS, vF, vA, vNear;",
        BEND,
        "void main(){",
        "  float d = mod(aIdx * uGap - uDrift - uCamD, uSpan);", // how far ahead of the camera this ring stands
        "  float wd = uCamD + d;",                               // and how far down the tunnel that is
        "  float turn = sin(wd * 0.146 + uTime * 0.08) * 0.05 + d * uTwist, c = cos(turn), s = sin(turn);",
        "  mat2 R = mat2(c, s, -s, c); float fill = step(1.5, aSide);",
        "  vec3 p = vec3(bend(wd) + R * position.xy * uSize, -wd);",
        "  float depth = max(0.0, -(modelViewMatrix * vec4(p, 1.0)).z);",
        "  p.xy += R * aN * aSide * (1.0 - fill) * uW * uPxK * depth;", // the stroke keeps one width on screen
        "  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);",
        "  vS = aSide * (1.0 - fill); vF = fill; vNear = 1.0 - smoothstep(2.0, 34.0, d);",
        "  vA = smoothstep(0.7, 2.8, d) * (1.0 - smoothstep(uSpan * 0.18, uSpan * 0.9, d)) * smoothstep(0.6, 2.6, wd);",
        "}"].join("\n"),
      fragmentShader: [
        "uniform vec3 uCol; uniform float uA, uW, uCore, uFill, uMask, uDim, uHead; uniform vec4 uBox; uniform vec2 uRes; varying float vS, vF, vA, vNear;",
        "void main(){",
        "  float px = abs(vS) * uW;", // from the middle of the stroke, in pixels of the page
        "  float a = mix(max(1.0 - smoothstep(uCore - 0.35, uCore + 0.35, px), pow(max(0.0, 1.0 - abs(vS)), 2.0) * 0.15), uFill, vF);",
        "  float far = length(max(abs(gl_FragCoord.xy - uBox.xy) - uBox.zw, 0.0));", // quiet behind the words, and under the header
        "  a *= mix(1.0, mix(uDim, 1.0, smoothstep(0.0, uBox.w * 0.9 + 1.0, far)), uMask) * smoothstep(uHead * 0.5, uHead * 1.7 + 1.0, uRes.y - gl_FragCoord.y);",
        "  a *= vA * uA; if (a < 0.002) discard;",
        "  gl_FragColor = vec4(uCol * mix(0.5, 1.12, vNear), a);", // the nearest a little brighter
        "}"].join("\n"),
    });
    var m = new T.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 5;
    return { m: m, u: mat.uniforms, bend: function (d, out) { var g = sm(0, 24, d); out.x = (Math.sin(d * 0.0875) * 0.38 + Math.sin(d * 0.0396 + 1) * 0.23) * g; out.y = Math.cos(d * 0.0688) * 0.23 * g; return out; } };
  };

  /* ---------- the clock: a watch face, at 9:40. A polished bezel, a dark brushed dial, gold markers at the
     quarters and the mark's three nodes at twelve, tapered hands, and a gold second hand that sweeps live. ---------- */
  S.makeClock = function (R) {
    var g = new T.Group(), i, ticks = [];
    var bez = S.metal(0xdfe3e8, 0.2, { metal: 1, emissive: 0xdfe3e8, e: 0.06 }), gold = S.goldRing, steel = S.metal(0xd6dbe1, 0.26, { metal: 1, emissive: 0xd6dbe1, e: 0.12 });
    var dialM = S.metal(0x2a0a13, 0.46, { metal: 0.85, grain: S.grainS, fade: true });
    var ring = S.ring(R, R * 0.028, bez, 200); ring.castShadow = false; g.add(ring);              // the bezel
    var inner = S.ring(R * 0.955, R * 0.006, steel, 200); inner.castShadow = false; g.add(inner); // a fine inner rim
    var dial = new T.Mesh(new T.CircleGeometry(R * 0.95, 96), dialM); dial.position.z = -0.04; g.add(dial);
    for (i = 0; i < 60; i++) { // the minutes, fine; the hours, longer; the quarters in gold
      var a = (i / 60) * TAU, hr = i % 5 === 0, q = i % 15 === 0; if (i === 0) continue;
      var len = q ? R * 0.13 : hr ? R * 0.09 : R * 0.035, w = q ? R * 0.022 : hr ? R * 0.014 : R * 0.006;
      var tk = new T.Mesh(new T.BoxGeometry(w, len, R * 0.012), q ? gold : steel); tk.position.set(Math.sin(a) * (R * 0.86 - len / 2), Math.cos(a) * (R * 0.86 - len / 2), 0); tk.rotation.z = -a; g.add(tk); ticks.push(tk);
    }
    var mark = S.logoPlate("chain", R * 0.42, R * 0.02, gold); mark.position.set(0, R * 0.72 - M.KY * R * 0.42, 0.01); mark.castShadow = false; g.add(mark); // twelve o'clock is the mark
    function hand(len, w0, w1, mat, tail) { // a tapered blade, pointing up from its pivot
      var sh = new T.Shape(); sh.moveTo(-w0 / 2, -tail); sh.lineTo(w0 / 2, -tail); sh.lineTo(w1 / 2, len); sh.lineTo(-w1 / 2, len); sh.closePath();
      var p = new T.Group(), m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: R * 0.012, bevelEnabled: false }), mat); p.add(m); g.add(p); return p;
    }
    var hrH = hand(R * 0.5, R * 0.06, R * 0.026, steel, R * 0.08), mnH = hand(R * 0.78, R * 0.045, R * 0.016, steel, R * 0.1), scH = hand(R * 0.84, R * 0.012, R * 0.008, gold, R * 0.2);
    hrH.position.z = 0.02; mnH.position.z = 0.04; scH.position.z = 0.06;
    var cap = new T.Mesh(new T.CylinderGeometry(R * 0.04, R * 0.04, R * 0.03, 32), gold); cap.rotation.x = PI / 2; cap.position.z = 0.08; g.add(cap);
    return {
      g: g,
      set: function (a) { // 0 not there, 1 drawn, the hands turned to 9:40 and the second hand running
        g.visible = a > 0.004; ring.userData.close(S.sm(0, 0.6, a)); inner.userData.close(S.sm(0.1, 0.7, a));
        dialM.opacity = S.sm(0.15, 0.6, a); dial.visible = a > 0.15;
        var k = S.out(S.lin(0.35, 1, a)), sec = (S.time % 60) / 60;
        hrH.rotation.z = -((9 + 40 / 60) / 12) * TAU * k; mnH.rotation.z = -((40 / 60) * TAU) * k; scH.rotation.z = -sec * TAU * S.sm(0.5, 0.8, a);
        [hrH, mnH, scH, cap].forEach(function (h, j) { h.scale.setScalar(Math.max(0.001, S.sm(0.3 + j * 0.08, 0.6 + j * 0.08, a))); });
        mark.scale.setScalar(Math.max(0.001, S.out(S.lin(0.55, 0.85, a))));
        for (var i = 0; i < ticks.length; i++) ticks[i].visible = a > 0.25 + (i / ticks.length) * 0.4;
      },
    };
  };

  /* ---------- small labels: real text above the canvas, set where a point of the world lands on screen ---------- */
  var tagHost = null;
  S.tags = [];
  S.tag = function (text, k, o) {
    o = o || {};
    if (!tagHost) { tagHost = document.getElementById("tags"); if (!tagHost) { tagHost = document.createElement("div"); tagHost.id = "tags"; document.getElementById("stage").appendChild(tagHost); } tagHost.setAttribute("aria-hidden", "true"); }
    var el = document.createElement("span"); el.className = "tag" + (o.cls ? " " + o.cls : ""); el.textContent = text; tagHost.appendChild(el);
    var t = { el: el, p: new T.Vector3(), a: 0, k: k, dx: o.dx || 0, dy: o.dy || 0, on: false }; S.tags.push(t); return t;
  };

  /* ---------- build, and the per-frame step ---------- */
  S.buildCast = function () {
    S.goldMats = [S.metal(S.GOLD, 0.34, { emissive: S.GOLD, e: 0.3, grain: S.grainS }), S.metal(0x6a5224, 0.44, { grain: S.grainS })];
    S.goldRing = S.metal(S.GOLD, 0.3, { emissive: S.GOLD, e: 0.5 });
    buildPeople(); buildLine(); buildLinks(); buildAir();
  };
  S.stepCast = function (dt, snap) { stepPeople(dt, snap); stepLine(); stepLinks(); };
  S.beforeRender = function (dt) {
    var sk = S.sky, i, e;
    S.goldMats[0].emissiveIntensity = lerp(0.5, 0.12, sk.day); S.goldRing.emissiveIntensity = lerp(0.95, 0.3, sk.day);
    for (i = 0; i < skyMats.length; i++) {
      e = skyMats[i]; e.m.color.copy(e.fixed || sk.obj); e.m.emissive.copy(e.m.color); e.m.emissiveIntensity = e.glow * lerp(0.7, e.day, sk.day);
      if (e.m.transparent) e.m.opacity = e.a;
    }
    stepAir(dt, S.snapAir); S.snapAir = false;
  };
})();
