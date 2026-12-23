/* DecisionOS story · stops 10 and 11: your yes (gold), and step away (green, down the tunnel of the mark). */
(function () {
  "use strict";
  var T = window.THREE, S = window.Story; if (!T || !S || !S.def) return;
  var sm = S.sm, lin = S.lin, lerp = S.lerp, v = S.v, M = S.MAP, O = S.O, N = S.N, G = S.G, ph = S.phone, L = S.line, W = S.own;

  /* =====================================================================================
     10 · Hand over more, as trust grows.
          Dex's reach toward you and your team is drawn in dashes. The dial says how much Dex runs on its own:
          Digitise, Understand, Assist, Execute, Learn. The line fills the dashes as far as you allow, through your
          gold ring (your authority) and on to the team; and as it does, you step back a little.
     ===================================================================================== */
  var dash10 = [], ND = 14, lev = 1, lvT = 0, dial = null, dialSay = null, lastR = 0, dialNames = [], NAMES = ["Digitise", "Understand", "Assist", "Execute", "Learn"];
  var SAYS = ["Dex keeps the record. You run the rest.", "Dex knows why each thing was decided.", "Dex drafts. You approve.", "Dex acts, within the limits you set.", "Dex learns, and the business runs better."];
  S.trustUser = null; // the level the visitor chose on the dial, once they have touched it
  function dialSet(n) { // the dial shows the level the picture is at
    if (!dial) return; var r = Math.round(n);
    if (+dial.value !== r && document.activeElement !== dial) dial.value = r;
    dial.setAttribute("aria-valuetext", NAMES[r - 1]); dial.style.setProperty("--f", ((n - 1) / 4).toFixed(3));
    for (var i = 0; i < 5; i++) dialNames[i].classList.toggle("on", i === r - 1);
    if (dialSay && r !== lastR) { lastR = r; dialSay.textContent = SAYS[r - 1]; }
  }
  S.def(10, {
    dur: 4.8, words: 0.56,
    build: function () {
      var g = S.grp(10), f = L.f, m = S.mat({ glow: 0.9, rough: 0.3, cap: true }).m, geo = new T.BoxGeometry(0.17, 0.02, 0.02), i, fi, b;
      for (i = 0; i < ND; i++) { fi = lerp(f.dex10, f.team10, lerp(0.08, 0.94, (i + 0.5) / ND)); b = new T.Mesh(geo, m); L.at(fi, b.position); g.add(b); dash10.push({ m: b, f: fi }); }
      dial = document.getElementById("trust"); dialSay = document.getElementById("trust-say"); dialNames = [].slice.call(document.querySelectorAll(".dial-names li"));
      if (dial) dial.addEventListener("input", function () { S.trustUser = +dial.value; dialSet(+dial.value); });
      dialNames.forEach(function (li, i) { li.addEventListener("click", function () { S.trustUser = i + 1; dial.value = i + 1; dialSet(i + 1); }); });
    },
    rest: function () { var C = M.C10; return ph ? S.shot(v(C.x + 0.4, C.y - 0.3, C.z), 7.8, 1, 44, { oy: -0.13 }) : S.shot(v(C.x + 0.6, C.y, C.z), 16, 1, 34, { oy: -0.15 }); },
    cast: function (t) {
      var f = L.f, df = 1 / L.len, now = S.time, k = 1 - Math.exp(-Math.min(0.1, now - lvT) * 4);
      lvT = now;
      // while it plays, the dial turns from Digitise to Assist by itself; once it rests, it is the visitor's
      var aim = t < 0.92 ? 1 + 2 * S.io(lin(0.5, 0.9, t)) : S.trustUser || 3;
      lev = t < 0.5 ? 1 : lev + (aim - lev) * (t < 0.92 ? 1 : k);
      var l01 = (lev - 1) / 4;
      S.setSky("silver", "gold", sm(0.04, 0.4, t)); S.mirror = 1;
      L.to = t < 0.4 ? S.keys([[0, f.seal], [0.14, f.field], [0.28, f.fieldEnd], [0.4, f.dex10]], t) : lerp(f.dex10, f.team10 + 6 * df, l01);
      S.ridePose(Math.min(L.to, f.dex10), 8.5, 1.1, 8, 60); // ride the line along the floor from the seal, then settle on Dex and you
      S.pose3(S.rest(9), S.rest(10), sm(0, 0.12, t), sm(0.3, 0.6, t));
      W.p.copy(M.own10); W.a = sm(0.3, 0.4, t); W.s = (ph ? 0.6 : 0.86) * lerp(1, 0.7, l01); W.light = lerp(1, 0.55, l01); W.ring = sm(0.6, 0.76, t); // you step back a little as Dex takes more
      S.dexT = { p: M.dex10, size: ph ? 54 : 80, state: t < 0.56 ? "loading" : l01 > 0.99 ? "done" : "idle", tone: "dark", a: sm(0.36, 0.44, t) };
      if (S.k === 10) dialSet(lev);
    },
    props: function (t) { for (var i = 0; i < ND; i++) dash10[i].m.visible = t > 0.44 + i * 0.01 && L.to < dash10[i].f; },
  });

  /* =====================================================================================
     11 · Step away. It runs your way.   Effortlessly organized. Even when you're away.
          the gold line runs into the tail of the mark, and the camera flies through it: a tunnel of the logo's
          outline, ring behind ring, in dim gold on the green. It comes to rest looking down the last stretch.
     ===================================================================================== */
  var plates, pAl, ord11 = [], glow11, lamp11, GAP11 = ph ? 3.4 : 2.4, NP11 = ph ? 28 : 40, _m4 = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _z = new T.Vector3(0, 0, 1), WARM11 = new T.Color(0xcdbb82);
  var tun, gateO, gateI, cd11 = 0, _b = { x: 0, y: 0 }, box = { W: 0, H: 0, on: -1 };
  var DR = ph ? 54 : 50, PITCH = ((ph ? 10.6 : 7.5) * S.PI) / 180, F11 = ph ? 46 : 40, LOOK = 14; // where the camera rests in the tunnel; it looks up a little, so the far end sits below the words
  function quiet11() { // where the closing words stand on the stage: the tunnel is dimmed behind them, and under the header
    var on = S.end > 0.5 ? 1 : 0; if (box.W === S.W && box.H === S.H && box.on === on) return;
    box.W = S.W; box.H = S.H; box.on = on;
    var u = tun.u, e = document.getElementById("end"), h = e && e.querySelector(".end-h"), ch = document.getElementById("chrome"), pr = S.pr, hw = 0, hh = 0, top = 0, r;
    if (e && h && document.createRange) { r = document.createRange(); r.selectNodeContents(h); hw = Math.min(S.W, r.getBoundingClientRect().width + 80) / 2; hh = e.offsetHeight / 2 + 12; top = e.offsetTop - 12; }
    u.uBox.value.set((S.W / 2) * pr, (S.H - top - hh) * pr, hw * pr, hh * pr); u.uHead.value = (ch ? ch.offsetHeight : 64) * pr; u.uRes.value.set(S.W * pr, S.H * pr);
  }
  S.def(11, {
    dur: 4.6, words: 0.3, wordsOff: 0.8,
    build: function () {
      var g = S.grp(11), T0 = M.T0, ts = M.TS;
      tun = S.makeTunnel({ size: ts, gap: GAP11, n: NP11 }); tun.m.position.copy(T0); g.add(tun.m);
      // the rings themselves: solid plates of the mark in polished gold, ring behind ring. Their outlines (above) are the light on their edges.
      var geo = S.logoPlate("ring", ts, 0.16, null).geometry; geo.translate(0, -M.KY * ts, 0);
      pAl = new T.InstancedBufferAttribute(new Float32Array(NP11), 1); pAl.setUsage(T.DynamicDrawUsage); geo.setAttribute("aAl", pAl);
      var pm = S.metal(0xb08a44, 0.34, { metal: 1, grain: S.grainS, double: true, fade: true }), g0 = pm.onBeforeCompile;
      pm.onBeforeCompile = function (sh) { // each ring has its own strength: the near ones thin away to their outline, the far ones into the light
        g0(sh);
        sh.vertexShader = sh.vertexShader.replace("void main() {", "attribute float aAl; varying float vAl;\nvoid main() {\n vAl = aAl;");
        sh.fragmentShader = sh.fragmentShader.replace("void main() {", "varying float vAl;\nvoid main() {").replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.a *= vAl;");
      };
      plates = new T.InstancedMesh(geo, pm, NP11);
      plates.instanceMatrix.setUsage(T.DynamicDrawUsage); plates.frustumCulled = false; plates.position.copy(T0); g.add(plates);
      // and at the far end, the light it all opens onto
      glow11 = new T.Sprite(new T.SpriteMaterial({ map: S.disc(), color: 0xfff0c8, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); glow11.renderOrder = 3; g.add(glow11);
      lamp11 = new T.PointLight(0xffdc9c, 0, 0, 1.05); g.add(lamp11);
      // the first ring is a real gold wire: the line ends in its tail and runs on round it
      gateO = S.wire(S.logoPts("outer", ts, 300, 0.0988, -0.4996), 0.012, S.goldRing); gateI = S.wire(S.logoPts("inner", ts, 240, 0.093, -0.246), 0.012, S.goldRing);
      [gateO, gateI].forEach(function (m) { m.position.set(T0.x, T0.y - M.KY * ts, T0.z); g.add(m); });
    },
    rest: function () { var T0 = M.T0, b = tun.bend(DR, _b), p = v(T0.x + b.x, T0.y + b.y, T0.z - DR); return { pos: p, look: v(p.x, p.y + Math.sin(PITCH) * LOOK, p.z - Math.cos(PITCH) * LOOK), fov: F11, roll: 0 }; },
    cast: function (t) {
      var f = L.f, df = 1 / L.len, A = S.rest(10), T0 = M.T0, c = S.cam, u = sm(0.03, 0.66, t), d = lerp(T0.z - A.pos.z, DR, u), b = tun.bend(Math.max(0, d), _b), on = sm(0, 0.3, t);
      var a = PITCH * S.io(lin(0.42, 0.8, t)), lk = lerp(A.pos.distanceTo(A.look), LOOK, u);
      S.setSky("gold", "green", sm(0.03, 0.36, t)); S.mirror = 1; O.tbob = 0.02;
      var sk = S.sky, inT = sm(0.12, 0.55, t); // inside the tunnel the air thickens toward the light at its end
      sk.near = lerp(sk.near, 10, inT); sk.far = lerp(sk.far, 92, inT); sk.fog.lerp(WARM11, 0.5 * inT); sk.bloom = lerp(sk.bloom, 0.28, inT); S.mistA = 1 - inT; sk.gA = lerp(sk.gA, 0, inT); sk.rays *= lerp(1, 0.55, inT);
      // straight on from where stop 10 stood: over its things, through the first ring, and down the tunnel's own bending middle
      c.pos.set(lerp(A.pos.x, T0.x + b.x, on), lerp(A.pos.y, T0.y + b.y, on), T0.z - d);
      c.look.set(c.pos.x, c.pos.y + Math.sin(a) * lk, c.pos.z - Math.cos(a) * lk);
      c.fov = lerp(A.fov, F11, sm(0, 0.5, t)); c.roll = 0; cd11 = d;
      L.to = S.keys([[0.02, f.team10 + 6 * df], [0.15, 1]], t);
      S.end = sm(0.84, 0.9, t);
    },
    props: function (t) {
      var u = tun.u;
      gateO.userData.close(sm(0.15, 0.27, t)); gateI.userData.close(sm(0.19, 0.28, t));
      u.uCamD.value = cd11; u.uTime.value = S.time; u.uDrift.value = S.time * 0.7; // at rest the rings still ease toward you
      u.uA.value = sm(0.05, 0.3, t) * 0.6; u.uMask.value = sm(0.2, 0.32, t); u.uPxK.value = (2 * Math.tan((S.cam.fov * S.PI) / 360)) / S.H;
      var span = GAP11 * NP11, i, d, wd, b, sc, turn, T0 = M.T0;
      for (i = 0; i < NP11; i++) ord11[i] = (((i * GAP11 - u.uDrift.value - cd11) % span) + span) % span; // the same march as the outlines: each ring eases toward you
      ord11.sort(function (a, b) { return b - a; }); // drawn from the far end in, so the near ones lie over the far
      for (i = 0; i < NP11; i++) {
        d = ord11[i]; wd = cd11 + d;
        sc = wd > 0.6 ? 1 : 0; pAl.array[i] = sm(5, 15, d) * (1 - sm(span * 0.6, span * 0.92, d)) * sm(0.05, 0.3, t);
        turn = Math.sin(wd * 0.146 + S.time * 0.08) * 0.05 + d * 0.004; tun.bend(wd, _b);
        _p.set(_b.x, _b.y, -wd); _q.setFromAxisAngle(_z, turn); _s.setScalar(Math.max(sc, 1e-4)); plates.setMatrixAt(i, _m4.compose(_p, _q, _s));
      }
      plates.instanceMatrix.needsUpdate = true; pAl.needsUpdate = true; plates.visible = t > 0.04;
      wd = cd11 + span * 0.8; tun.bend(wd, _b); glow11.position.set(T0.x + _b.x, T0.y + _b.y + 0.4, T0.z - wd); glow11.scale.setScalar(34); glow11.material.opacity = 0.55 * sm(0.1, 0.5, t);
      wd = cd11 + 16; tun.bend(wd, _b); lamp11.position.set(T0.x + _b.x, T0.y + _b.y, T0.z - wd); lamp11.intensity = 11 * sm(0.1, 0.4, t);
      quiet11(); // the hour itself is a small line of the closing words (.end-time)
    },
  });
})();
