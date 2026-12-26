/* DecisionOS story · stops 6 to 9: the turn, and the pale silver world it opens into.
   The logo's own shapes carry these stops: the ring with its tail (your word), the whole mark (the product),
   the chain of three (person, manager, you). */
(function () {
  "use strict";
  var T = window.THREE, S = window.Story; if (!T || !S || !S.def) return;
  var PI = Math.PI, sm = S.sm, lin = S.lin, lerp = S.lerp, v = S.v, M = S.MAP, G = S.G, ph = S.phone, L = S.line, W = S.own;
  var R = { pos: v(0, 0, 0), look: v(0, 0, 0), fov: 58, roll: 0 }, _t = v(0, 0, 0), STEEL = 0x949ba5;

  /* a camera that follows the head of the line: so far behind it, so far above, looking so far ahead */
  S.ridePose = function (f, back, up, ahead, fov) {
    var df = 1 / L.len; L.at(f - back * df, R.pos); R.pos.y += up; L.at(f + ahead * df, R.look); R.fov = fov || 58; return R;
  };
  /* leave view A, ride, arrive at view B */
  S.pose3 = function (A, B, w1, w2) {
    var c = S.cam;
    c.pos.lerpVectors(A.pos, R.pos, w1).lerp(B.pos, w2); c.look.lerpVectors(A.look, R.look, w1).lerp(B.look, w2);
    c.fov = lerp(lerp(A.fov, R.fov, w1), B.fov, w2); c.roll = 0;
  };
  function steel(plane) { var m = S.metal(STEEL, 0.38, { grain: S.grainP, bump: 0.1, metal: 0.7 }); m.clippingPlanes = [plane]; m.clipShadows = true; return m; }

  /* =====================================================================================
     6 · Say it once. Everything you meant goes with it.
         the owner's ring becomes the logo's ring with its tail: your word. The line leaves from the tail.
     ===================================================================================== */
  var out5, in5;
  S.def(6, {
    dur: 3.6, words: 0.5,
    build: function () {
      var g = S.grp(6), ms = M.MS5, m = new T.Group();
      out5 = S.wire(S.logoPts("outer", ms, 280, 0.066, -0.467), 0.015, S.goldRing); in5 = S.wire(S.logoPts("inner", ms, 220, 0.093, -0.246), 0.015, S.goldRing);
      m.add(out5); m.add(in5); m.position.set(M.own5.x, M.own5.y - M.KY * ms, M.own5.z); g.add(m);
    },
    rest: function () { var C = M.C5; return ph ? S.shot(v(C.x, C.y - 3.6, C.z), 7.8, 1, 44, { oy: -0.14 }) : S.shot(v(C.x, C.y - 1.9, C.z), 15, 1, 36, { oy: -0.17 }); },
    cast: function (t) {
      S.setSky("burg");
      S.fly(6, S.ease(t, 0, 0.52), v(0, 1.5, 4), null);
      W.p.copy(M.own5); W.a = 1; W.s = lerp(1.22, 0.56, sm(0, 0.34, t)); W.ring = 1 - sm(0.4, 0.58, t);
      L.to = L.f.dex5 * S.io(lin(0.62, 0.9, t)); L.trem = lerp(1, 0.16, sm(0.9, 1, t));
      S.dexT = { p: M.dex5, size: ph ? 54 : 72, state: t < 0.96 ? "loading" : "idle", tone: "dark", a: sm(0.86, 0.92, t) };
    },
    props: function (t) { out5.userData.close(sm(0.4, 0.7, t)); in5.userData.close(sm(0.48, 0.76, t)); },
  });

  /* =====================================================================================
     7 · Your word, remembered. This is DecisionOS.   (flight two: the dark opens into silver)
         the brand: the ring rises out of the floor, and the line draws the three linked nodes inside it
     ===================================================================================== */
  var ring6, chain6, fri6, tagsN = [], clipY = new T.Plane(v(0, 1, 0), -G), clipX = new T.Plane(v(-1, 0, 0), 0);
  S.def(7, {
    dur: 4.8, words: 0.66,
    build: function () {
      var g = S.grp(7);
      S.renderer.localClippingEnabled = true;
      ring6 = S.logoPlate("ring", M.MS6, 0.14, steel(clipY)); ring6.position.copy(M.CM); g.add(ring6);
      chain6 = S.logoPlate("chain", M.MS6, 0.14, steel(clipX)); chain6.position.copy(M.CM); g.add(chain6);
      fri6 = S.ring(0.46, 0.012, S.mat({ glow: 0, rough: 0.3 }).m, 72); fri6.position.copy(M.fri); fri6.rotation.y = -0.22; g.add(fri6);
      ["Records", "Reasons", "Results"].forEach(function (n) { tagsN.push(S.tag(n, 7)); }); // what the three nodes of the mark stand for
    },
    rest: function () { return ph ? S.shot(M.CM, 11.6, 1, 44, { oy: -0.13 }) : S.shot(M.CM, 1, 17, 36, { oy: -0.215 }); },
    cast: function (t) {
      var f = L.f, df = 1 / L.len;
      L.to = t < 0.5 ? lerp(f.dex5, f.ravi, S.io(lin(0.03, 0.5, t))) : S.keys([[0.5, f.ravi], [0.66, f.n1 - 1.4 * df], [0.88, f.n3 + 0.9 * df], [1, f.n3 + 5 * df]], t);
      L.trem = 0.16 * (1 - sm(0, 0.2, t));
      S.setSky("burg", "silver", sm(0.36, 0.6, t));
      S.ridePose(Math.min(L.to, f.ravi), 9, 1.5, 9, 60);
      S.pose3(S.rest(6), S.rest(7), sm(0.02, 0.22, t), sm(0.48, 0.9, t));
      var open = lin(0.27, 0.58, t); S.band.open = open < 1 ? open : 0; S.band.y = S.horizonY(); S.band.to = "silver";
      S.dexT = { p: M.dex5, size: ph ? 54 : 72, state: "done", tone: "dark", a: 1 - sm(0.03, 0.09, t) }; // Dex hands over to the mark
      S.mirror = t > 0.5 ? 1 : 0;
    },
    props: function (t, nx) {
      var f = L.f, df = 1 / L.len, rise = S.out(lin(0.44, 0.72, t));
      ring6.visible = t > 0.44; ring6.position.y = M.CM.y - (1 - rise) * 7.4;
      chain6.visible = L.to > f.n1 - 1.4 * df; clipX.constant = L.to > f.n3 + 0.85 * df ? 1e5 : L.at(L.to, _t).x + 0.3;
      fri6.userData.close(sm(0.36, 0.5, t));
      for (var i = 0; i < 3; i++) { tagsN[i].p.copy(M.node6(i)).y += 0.86; tagsN[i].a = t > 0.9 && nx < 0.04 ? 1 : 0; }
    },
  });

  /* =====================================================================================
     8 · Nothing drifts. When things change, you know first.   (flight three: along the line, through the gates)
         four thin rings in a row; at the third something changes, the line holds, and the gold ring closes on your call
     ===================================================================================== */
  var gates7 = [], tags7 = [], RG = [1.5, 1.5, 1.74, 1.5], fin7, ruleF = 0, rT = 0, t8 = 0;
  /* the rule the visitor picks: 0, the team approves up to 5% and anything over is your call (gold); 1, finance reviews every one and you are never pulled in */
  var RULES = [["Discount asked", "Team approves", "Over 5%: your call", "Moving"], ["Discount asked", "Finance reviews", "Approved", "Moving"]];
  S.rule = 0; S.replay8 = -9;
  S.setRule = function (r) {
    if (r === S.rule) return; S.rule = r; S.replay8 = S.time; // the line runs the gates again under the new rule
    tags7.forEach(function (g, i) { g.el.textContent = RULES[r][i]; g.el.classList.toggle("au", r === 0 && i === 2); });
  };
  S.def(8, {
    dur: 5, words: 0.8,
    build: function () {
      var g = S.grp(8), m = S.mat({ glow: 0, rough: 0.3 }).m;
      RULES[0].forEach(function (name, i) {
        var r = S.ring(RG[i], i === 2 ? 0.03 : 0.02, i === 2 ? S.goldRing : m, 144); r.position.copy(M.gates[i]); g.add(r); gates7.push(r);
        tags7.push(S.tag(name, 8, { cls: i === 2 ? "au" : "" }));
      });
      [].forEach.call(document.querySelectorAll(".rules .chip"), function (b, i, all) {
        b.addEventListener("click", function () { S.setRule(+b.getAttribute("data-rule")); [].forEach.call(all, function (c) { var on = c === b; c.classList.toggle("on", on); c.setAttribute("aria-pressed", on); }); });
      });
      fin7 = S.ring(RG[1] * 1.12, 0.026, m, 144); fin7.position.copy(M.gates[1]); g.add(fin7); // the review the other team holds every request at
    },
    rest: function () { return ph ? S.shot(M.CG, 13.8, 1, 44, { ox: 0.055, oy: -0.13 }, 40, 0) : S.shot(M.CG, 31, 1, 36, { ox: 0.074, oy: -0.15 }, 58, 0); },
    cast: function (t) {
      var f = L.f, df = 1 / L.len, rp = (S.time - S.replay8) / 2.6, tl = t > 0.97 && rp < 1 ? lerp(0.12, 0.8, S.io(rp)) : t;
      S.setSky("silver"); S.mirror = 1; t8 = tl;
      var h3 = f.g3 - 1.1 * df, h2 = f.g2 - 1.1 * df;
      L.to = S.rule ? S.keys([[0, f.n3 + 5 * df], [0.2, f.g1], [0.3, h2], [0.46, f.g2 + 1.6 * df], [0.56, f.g3], [0.64, f.g4], [0.76, f.g4 + 14 * df]], tl)
        : S.keys([[0, f.n3 + 5 * df], [0.2, f.g1], [0.3, f.g2], [0.4, h3], [0.56, f.g3 + 1.6 * df], [0.66, f.g4], [0.76, f.g4 + 14 * df]], tl);
      S.ridePose(L.to, 8.5, 1.0, 8, 60);
      S.pose3(S.rest(7), S.rest(8), sm(0, 0.15, t), sm(0.6, 0.97, t));
    },
    props: function (t, nx) {
      var now = S.time, k = 1 - Math.exp(-Math.min(0.1, now - rT) * 5); rT = now; ruleF += (S.rule - ruleF) * k; t = t > 0.97 ? t8 : t;
      fin7.userData.close(sm(0.32, 0.44, t) * ruleF);
      for (var i = 0; i < 4; i++) {
        var d = (L.to - L.f["g" + (i + 1)]) * L.len, c = i === 2 ? lerp(sm(0.42, 0.55, t), sm(-10, -3, d), ruleF) : sm(-10, -3, d), up = ph && i % 2;
        if (i === 2) gates7[2].material = ruleF > 0.5 ? gates7[1].material : S.goldRing;
        gates7[i].userData.close(c);
        tags7[i].p.set(M.gates[i].x, M.gates[i].y + (up ? RG[i] + 0.55 : -RG[i] - 0.6), M.gates[i].z); tags7[i].a = S.t > 0.86 && nx < 0.04 && (S.t < 0.97 || S.time - S.replay8 > 1.4) ? 1 : 0;
      }
    },
  });

  /* =====================================================================================
     9 · Relentless with the promise. Gentle with people.
         the late light answers (it is waiting on someone), its reminders stop, and help moves to the next node; kept is sealed
     ===================================================================================== */
  var CALM = new T.Color(0xe4ebf2), _col = new T.Color(), chain8, seal8, rim8, clip8 = new T.Plane(v(-1, 0, 0), 0), tags8 = [], EMB = 1;
  S.def(9, {
    dur: 4.2, words: 0.5,
    build: function () {
      var g = S.grp(9), C = M.C8, disc, emb;
      chain8 = S.logoPlate("chain", M.MS8, 0.16, steel(clip8)); chain8.position.set(C.x, C.y - M.KY * M.MS8, C.z); g.add(chain8);
      seal8 = new T.Group(); seal8.position.copy(M.seal); g.add(seal8);
      disc = new T.Mesh(new T.CylinderGeometry(0.84, 0.84, 0.05, 80), S.goldMats[0]); disc.rotation.x = PI / 2; disc.castShadow = true; seal8.add(disc);
      emb = S.logoPlate("both", 0.9, 0.05, S.goldMats[1]); emb.position.z = 0.03; emb.castShadow = false; seal8.add(emb); // the seal carries the mark
      rim8 = S.ring(0.98, 0.014, S.goldRing, 96); rim8.position.copy(M.seal); rim8.castShadow = false; g.add(rim8);
      ["Follow-up sent", "Unblocked", "Kept"].forEach(function (name) { tags8.push(S.tag(name, 9)); });
    },
    rest: function () { var C = M.C8; return ph ? S.shot(v(C.x, C.y - 1.7, C.z), 7.8, 1, 44, { oy: -0.13 }) : S.shot(v(C.x + 1.5, C.y, C.z), 16, 1, 36, { oy: -0.15 }); },
    cast: function (t) {
      var f = L.f, df = 1 / L.len, C = M.C8;
      S.setSky("silver"); S.mirror = 1;
      S.swing(S.rest(8), S.rest(9), S.ease(t, 0, 0.52), v(0, 1.2, 0));
      L.to = S.keys([[0, f.g4 + 14 * df], [0.3, f.steps - 1.5 * df], [0.5, f.n8c + 0.9 * df], [0.76, f.seal]], t); L.head = 2 * (1 - sm(0.78, 0.86, t));
      // the late one: ember while it waits; it answers, turns calm, and the help walks on to the next node and to kept
      var u = S.keys([[0.52, 0], [0.6, 1], [0.66, 1], [0.74, 2]], t), sp = M.KX * M.MS8;
      S.pt(EMB, C.x + (u - 1) * sp, C.y, C.z + 0.16, sm(0.5, 0.53, t) * (1 - sm(0.8, 0.86, t)), 6); S.ptFx(EMB, 1, _col.copy(S.EMBER).lerp(CALM, sm(0.56, 0.62, t)));
    },
    props: function (t, nx) {
      var f = L.f, df = 1 / L.len, C = M.C8, sp = M.KX * M.MS8, at = [0.4, 0.6, 0.74], i;
      chain8.visible = L.to > f.steps - 1.5 * df; clip8.constant = L.to > f.n8c + 0.85 * df ? 1e5 : L.at(L.to, _t).x + 0.3;
      seal8.visible = t > 0.78; seal8.scale.setScalar(Math.max(0.001, S.out(lin(0.78, 0.9, t))));
      rim8.userData.close(sm(0.84, 0.98, t));
      for (i = 0; i < 3; i++) { tags8[i].p.set(C.x + (i - 1) * sp, C.y - 0.67 - 0.52, C.z); tags8[i].a = t > at[i] && nx < 0.04 ? 1 : 0; }
    },
  });
})();
