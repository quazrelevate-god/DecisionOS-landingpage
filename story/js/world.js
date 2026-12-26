/* DecisionOS story · world: the renderer, the sky, the light, the camera and the glow.
   Everything on screen is a function of the playhead (S.p); springs add weight on top.
   The look is royal metal: dark burgundy, pale brushed silver, antique gold, deep green. */
(function () {
  "use strict";
  var T = window.THREE, X = window.THREEX || {};
  var S = (window.Story = { N: 41, NS: 11, stops: {}, time: 0, p: 1, k: 1, t: 0, intro: 0, ptr: { nx: 0, ny: 0, on: false }, G: -3 });
  var PI = Math.PI, TAU = PI * 2;
  S.PI = PI; S.TAU = TAU; S.phone = window.innerWidth < 760;

  /* ---------- small maths ---------- */
  S.clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  S.lerp = function (a, b, t) { return a + (b - a) * t; };
  S.sm = function (a, b, x) { x = S.clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  S.lin = function (a, b, x) { return S.clamp((x - a) / (b - a), 0, 1); };
  S.io = function (x) { x = S.clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  S.out = function (x) { x = S.clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); };
  S.back = function (x) { x = S.clamp(x, 0, 1); var c = 1.55; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  S.keys = function (kf, x) { // piecewise linear through [[x,y],...]
    if (x <= kf[0][0]) return kf[0][1];
    for (var i = 1; i < kf.length; i++) if (x <= kf[i][0]) return S.lerp(kf[i - 1][1], kf[i][1], (x - kf[i - 1][0]) / (kf[i][0] - kf[i - 1][0]));
    return kf[kf.length - 1][1];
  };
  S.rng = function (seed) {
    var a = seed >>> 0;
    return function () { a = (a + 0x6d2b79f5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  if (!T) return;
  S.v = function (x, y, z) { return new T.Vector3(x, y, z); };

  /* ---------- the four worlds, as colour. Each colour has one meaning:
     burgundy the weight, silver your word and clarity, gold your yes, green all clear. ----------
     face / side: the heavy letters. ink: thin type and the air. obj: rings, cage, clock. orb: people. */
  function C(h) { return new T.Color(h); }
  var SKY = {
    burg: { top: C(0x150308), bot: C(0x3b0d18), fog: C(0x1d060c), near: 14, far: 96, face: C(0x7a1731), faceE: 0.12, side: C(0xa32a43), rim: 2.6, tEnv: 1.3, ink: C(0xdde2e8), obj: C(0xc6ccd4), orb: C(0xe4e7ec), hdr: 1.4, env: 0.5, hemi: 0.22, key: 2.2, keyC: C(0xffe6ec), day: 0, bloom: 0.34, ground: C(0x14060a), gA: 0, dark: 1, sx: -0.45, sy: 0.9, grain: 0.05, brush: 0.016, mist: 0.6, rays: 0.5, stars: 0.8, fm: 0.16, ux: 0.42, uy: 0.95 },
    silver: { top: C(0xa9aeb9), bot: C(0xd2d5dc), fog: C(0xc2c6ce), near: 40, far: 170, face: C(0x5e1224), faceE: 0, side: C(0x2c0812), rim: 0.7, tEnv: 0.9, ink: C(0x2a0b14), obj: C(0x4e101f), orb: C(0xb4bbc5), hdr: 1, env: 0.9, hemi: 0.85, key: 1.6, keyC: C(0xffffff), day: 1, bloom: 0.08, ground: C(0xb9bdc6), gA: 0.6, dark: 0, sx: -0.55, sy: 0.85, grain: 0.035, brush: 0.03, mist: 0.55, rays: 0.45, stars: 0, fm: 0.42, ux: -0.6, uy: 0.85 },
    gold: { top: C(0x170e05), bot: C(0x5a3f18), fog: C(0x2e2110), near: 30, far: 150, face: C(0xcdd2d8), faceE: 0.08, side: C(0x6b5a38), rim: 1.8, tEnv: 1.1, ink: C(0xdcc084), obj: C(0xcbb07a), orb: C(0xe6e1d6), hdr: 1.3, env: 0.5, hemi: 0.3, key: 1.8, keyC: C(0xffd8a0), day: 0, bloom: 0.3, ground: C(0x3b2a11), gA: 0.58, dark: 1, sx: -0.9, sy: 0.32, grain: 0.05, brush: 0.02, mist: 0.8, rays: 1.25, stars: 0.5, fm: 0.4, ux: -0.9, uy: 0.32 },
    green: { top: C(0x030d08), bot: C(0x173f2a), fog: C(0x0b2218), near: 30, far: 150, face: C(0xc9a95e), faceE: 0.2, side: C(0x135039), rim: 1.8, tEnv: 1.1, ink: C(0xe2cd94), obj: C(0xccd1d7), orb: C(0xe4e7ec), hdr: 1.35, env: 0.55, hemi: 0.4, key: 1.5, keyC: C(0xe6fff1), day: 0, bloom: 0.34, ground: C(0x1c5238), gA: 0.6, dark: 1, sx: -0.5, sy: 0.7, grain: 0.05, brush: 0.016, mist: 0.8, rays: 1, stars: 0.6, fm: 0.42, ux: 0.02, uy: 0.02 },
  };
  var COLS = ["top", "bot", "fog", "face", "side", "ink", "obj", "orb", "keyC", "ground"], NUMS = ["near", "far", "faceE", "hdr", "env", "hemi", "key", "day", "bloom", "gA", "dark", "sx", "sy", "grain", "brush", "rim", "tEnv", "mist", "rays", "stars", "fm", "ux", "uy"];
  S.SKY = SKY;
  S.sky = {}; COLS.forEach(function (c) { S.sky[c] = C(0); }); NUMS.forEach(function (n) { S.sky[n] = 0; });
  var skyA = "burg", skyB = "burg", skyF = 0;
  S.setSky = function (a, b, f) {
    var A = SKY[a], B = SKY[b || a], sk = S.sky, i; f = b ? S.clamp(f, 0, 1) : 0;
    for (i = 0; i < COLS.length; i++) sk[COLS[i]].copy(A[COLS[i]]).lerp(B[COLS[i]], f);
    for (i = 0; i < NUMS.length; i++) sk[NUMS[i]] = S.lerp(A[NUMS[i]], B[NUMS[i]], f);
    skyA = a; skyB = b || a; skyF = f;
  };
  S.EMBER = C(0xdc4420); S.GOLD = C(0xc39a4c); S.SILVER = C(0xdde2e8);

  /* No photographs anywhere: the sky, the mist and the light are all drawn live, every frame. */
  /* the drawn grain: fine brushed noise, used as roughness and bump on every metal */
  S.grains = [];
  function drawGrain() {
    var n = 256, cv = document.createElement("canvas"), c, d, r = S.rng(77), x, y, row, run = 0, o;
    cv.width = cv.height = n; c = cv.getContext("2d"); d = c.createImageData(n, n);
    for (y = 0; y < n; y++) {
      row = r();
      for (x = 0; x < n; x++) {
        if (!(x % 24)) run = r();
        var v = 150 + 105 * (0.5 * r() + 0.3 * row + 0.2 * run); o = (y * n + x) * 4;
        d.data[o] = d.data[o + 1] = d.data[o + 2] = v; d.data[o + 3] = 255;
      }
    }
    c.putImageData(d, 0, 0); return cv;
  }
  S.grain = function (rx, ry, prx, pry) { // the grain at a given repeat (and the repeat to use once the photo of brushed metal is in)
    var g = new T.Texture(S.grainPhoto || S.grainCv); g.wrapS = g.wrapT = T.RepeatWrapping; g.repeat.set(rx, ry || rx); g.anisotropy = 8; g.needsUpdate = true;
    g.userData.pr = [prx || rx * 0.5, pry || prx || (ry || rx) * 0.5]; if (S.grainPhoto) g.repeat.set(g.userData.pr[0], g.userData.pr[1]);
    S.grains.push(g); return g;
  };
  /* a metal: fine grain, soft reflection */
  var GRAIN = "#include <roughnessmap_fragment>\n#ifdef USE_ROUGHNESSMAP\n diffuseColor.rgb *= 1.0 + (texture2D(roughnessMap, vRoughnessMapUv).g - 0.8) * 1.1;\n#endif";
  function grainFn(sh) { sh.fragmentShader = sh.fragmentShader.replace("#include <roughnessmap_fragment>", GRAIN); }
  function capFn(sh) { // never brighter than this, so it cannot bloom
    sh.fragmentShader = sh.fragmentShader.replace("#include <roughnessmap_fragment>", GRAIN).replace("#include <opaque_fragment>", "#include <opaque_fragment>\n gl_FragColor.rgb = min(gl_FragColor.rgb, vec3(0.82));");
  }
  S.metal = function (color, rough, o) {
    o = o || {};
    var g = o.grain || S.grainA, m = S.metal0(color, rough, o, g);
    m.onBeforeCompile = o.cap ? capFn : grainFn;
    return m;
  };
  S.metal0 = function (color, rough, o, g) {
    return new T.MeshStandardMaterial({ color: color, metalness: o.metal == null ? 0.9 : o.metal, roughness: rough == null ? 0.42 : rough, roughnessMap: g, bumpMap: g, bumpScale: o.bump == null ? 0.4 : o.bump, emissive: o.emissive || 0x000000, emissiveIntensity: o.e || 0, transparent: !!o.fade, side: o.double ? T.DoubleSide : T.FrontSide });
  };

  /* ---------- renderer, scene, post ---------- */
  var renderer, scene, camera, composer, bloom, bg, hemi, key, rim, ground, film = null;
  /* the film's own finish, last of all: the lens pulls the frame toward the middle when the camera flies,
     its colours part a little at the edges, the corners fall off, a gentle S of contrast, and fine moving grain. */
  var FILM = {
    uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uGrain: { value: 0.05 }, uVig: { value: 0.5 }, uCA: { value: 0.004 }, uSpeed: { value: 0 }, uRes: { value: new T.Vector2(1, 1) } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: [
      "uniform sampler2D tDiffuse; uniform float uTime, uGrain, uVig, uCA, uSpeed; uniform vec2 uRes; varying vec2 vUv;",
      "float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }",
      "vec3 tap(vec2 u, float r){ vec2 o = (u - 0.5) * uCA * r; return vec3(texture2D(tDiffuse, u + o).r, texture2D(tDiffuse, u).g, texture2D(tDiffuse, u - o).b); }",
      "void main(){",
      "  vec2 c = vUv - 0.5; float r = length(c * vec2(uRes.x / uRes.y, 1.0));",
      "  vec3 col;",
      "  if (uSpeed < 0.01) col = tap(vUv, r);",
      "  else { col = vec3(0.0); float j = h(vUv * uRes + fract(uTime) * 13.0); for (int i = 0; i < 10; i++){ float f = (float(i) + j) / 10.0; col += tap(0.5 + c * (1.0 - uSpeed * 0.07 * f * smoothstep(0.05, 0.5, r)), r); } col /= 10.0; }",
      "  col *= 1.0 - uVig * smoothstep(0.35, 1.15, r);",
      "  col = mix(col, col * col * (3.0 - 2.0 * col), 0.22);",
      "  float l = dot(col, vec3(0.299, 0.587, 0.114));",
      "  col += (h(vUv * uRes + fract(uTime * 7.31) * 91.0) - 0.5) * uGrain * (1.0 - l * 0.6);",
      "  gl_FragColor = vec4(col, 1.0);",
      "}"].join("\n"),
  };
  S.cam = { pos: S.v(0, 0, 30), look: S.v(0, 0, 0), fov: 45, roll: 0 };
  S.band = { open: 0, y: 0, to: "silver" }; // the dark splitting open along a horizon
  var par = { x: 0, y: 0 };

  S.initWorld = function (cv, w, h) {
    S.cv = cv;
    renderer = S.renderer = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: "high-performance" });
    S.pr = Math.min(window.devicePixelRatio || 1, S.phone ? 1.5 : 2);
    renderer.setPixelRatio(S.pr);
    renderer.toneMapping = T.NeutralToneMapping || T.NoToneMapping; renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = S.scene = new T.Scene();
    scene.fog = new T.Fog(0x180609, 14, 96);
    camera = S.camera = new T.PerspectiveCamera(45, w / h, 0.1, 520);
    scene.add(camera);

    // what the metal reflects: a soft studio room, made here
    if (X.RoomEnvironment) {
      var pm = new T.PMREMGenerator(renderer);
      scene.environment = pm.fromScene(new X.RoomEnvironment(), 0.04).texture; pm.dispose();
    }
    S.grainCv = drawGrain(); S.grainA = S.grain(5); S.grainG = S.grain(300, 300, 50, 50); S.grainT = S.grain(0.9, 0.9, 0.16, 0.16); S.grainS = S.grain(1.4, 0.6, 0.2, 0.08); S.grainP = S.grain(0.1, 0.36, 0.035, 0.1);

    // sky: one quad behind everything, drawn as a real sky around the camera (it turns with the head, so it has depth):
    // a deep gradient, a lit horizon, slow banks of mist that drift and part as the camera travels, a low sun whose
    // rays pour through the haze, and in the dark worlds a fine gold dust of light. It also holds the hairline horizon that opens the dark into silver.
    bg = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
      depthTest: false, depthWrite: false, fog: false,
      uniforms: { uTop: { value: C(0) }, uBot: { value: C(0) }, uTop2: { value: C(0) }, uBot2: { value: C(0) }, uOpen: { value: 0 }, uHy: { value: 0 }, uTime: { value: 0 }, uDark: { value: 1 },
        uCR: { value: S.v(1, 0, 0) }, uCU: { value: S.v(0, 1, 0) }, uCF: { value: S.v(0, 0, -1) }, uTan: { value: new T.Vector2(1, 1) }, uCamP: { value: S.v(0, 0, 0) },
        uSun: { value: S.v(0, 0.4, -1) }, uSunC: { value: C(0xffffff) }, uMist: { value: 0.7 }, uRays: { value: 1 }, uStars: { value: 1 }, uMist2: { value: 0.7 }, uRays2: { value: 1 }, uSun2: { value: S.v(0, 0.4, -1) }, uSunC2: { value: C(0xffffff) } },
      vertexShader: "varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }",
      fragmentShader: [
        "uniform vec3 uTop, uBot, uTop2, uBot2; uniform float uOpen, uHy, uTime, uDark; varying vec2 vP;",
        "uniform vec3 uCR, uCU, uCF, uCamP, uSun, uSunC, uSun2, uSunC2; uniform vec2 uTan; uniform float uMist, uRays, uStars, uMist2, uRays2;",
        "float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }",
        "float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }",
        "float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n2(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }",
        "vec3 sky(vec3 d, vec3 bot, vec3 top, vec3 sun, vec3 sunC, float mist, float rays){",
        "  float e = d.y, az = atan(d.x, -d.z);",
        "  vec3 c = mix(bot, top, smoothstep(-0.2, 0.7, e));",
        "  c += bot * 0.6 * exp(-pow((e - 0.015) / 0.11, 2.0));",                                      // the horizon, lit from below
        "  float s = max(dot(d, sun), 0.0);",
        "  c += sunC * (pow(s, 900.0) * 0.9 + pow(s, 48.0) * 0.28 + pow(s, 5.0) * 0.12) * rays;",          // the sun and its haze
        "  vec3 t1 = normalize(cross(sun, vec3(0.0, 1.0, 0.0))), t2 = cross(t1, sun); float ang = atan(dot(d, t2), dot(d, t1));",
        "  float r = n2(vec2(ang * 11.0, uTime * 0.07)) * n2(vec2(ang * 27.0 + 3.0, uTime * 0.11 + 4.0));",
        "  c += sunC * smoothstep(0.12, 0.75, r) * pow(s, 4.0) * 0.3 * rays * smoothstep(-0.05, 0.12, e);", // rays through the haze, slowly turning
        "  vec2 q = vec2(az * 2.4 + uTime * 0.006, e * 7.5) + vec2(uCamP.x, -uCamP.z) * 0.0035;",
        "  float w = fbm(q * 0.8 + vec2(uTime * 0.011, 0.0));",
        "  float m = fbm(q + vec2(w * 1.7, w * 0.6) - vec2(uTime * 0.017, 0.0));",                        // banks of mist that fold into themselves
        "  float band = exp(-pow((e - 0.07) / 0.26, 2.0));",
        "  vec3 lit = mix(bot, top, 0.55) * 1.25 + sunC * 0.16 * (0.4 + pow(s, 3.0));",
        "  c = mix(c, lit, smoothstep(0.42, 0.86, m) * band * mist);",
        "  c -= (bot + top) * 0.05 * smoothstep(0.55, 0.3, m) * band * mist;",                            // and the gaps between them a little deeper
        "  return c;",
        "}",
        "vec3 dust(vec3 d){",                                                                               // a fine dust of light, high in the dark worlds
        "  vec2 g = vec2(atan(d.x, -d.z) * 70.0, d.y * 140.0), i = floor(g); float k = h(i);",
        "  float tw = 0.55 + 0.45 * sin(uTime * (0.6 + k * 1.7) + k * 40.0);",
        "  float p = smoothstep(0.42, 0.0, length(fract(g) - 0.5 - (vec2(h(i + 3.1), h(i + 7.7)) - 0.5) * 0.6));",
        "  return vec3(1.0, 0.86, 0.62) * step(0.982, k) * p * tw * smoothstep(0.05, 0.4, d.y) * 0.55;",
        "}",
        "void main(){",
        "  vec3 d = normalize(uCF + vP.x * uTan.x * uCR + vP.y * uTan.y * uCU);",
        "  vec3 a = sky(d, uBot, uTop, uSun, uSunC, uMist, uRays) + dust(d) * uStars;",
        "  a *= 1.0 - uDark * 0.35 * smoothstep(0.5, 1.5, length(vP * vec2(0.9, 1.0)));",
        "  vec3 col = a;",
        "  if (uOpen > 0.0001) {",
        "    vec3 b = sky(d, uBot2, uTop2, uSun2, uSunC2, uMist2, uRays2);",
        "    float hw = uOpen * uOpen * 2.3, dd = abs(vP.y - uHy);",
        "    float inb = 1.0 - smoothstep(hw, hw + 0.003 + 0.03 * uOpen, dd);",
        "    col = mix(a, b, inb);",
        "    float e = exp(-pow((dd - hw) / (0.006 + 0.022 * uOpen), 2.0)) * (1.0 - smoothstep(0.4, 0.95, uOpen));",
        "    col += vec3(0.95, 0.97, 1.0) * e * 1.5 * smoothstep(0.0, 0.04, uOpen);",
        "  }",
        "  gl_FragColor = vec4(col, 1.0);",
        "}"].join("\n"),
    }));
    bg.frustumCulled = false; bg.renderOrder = -1000; scene.add(bg);

    // mist on the ground: two wide sheets of slow, folding haze. They follow the camera, but their pattern is fixed
    // in the world, so as the camera flies the mist streams past underneath and in front of things.
    var MV = "varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }";
    var MF = ["uniform vec3 uCol, uCam; uniform float uTime, uA, uSc; varying vec3 vW;",
      "float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }",
      "float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }",
      "float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n2(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }",
      "void main(){",
      "  vec2 p = vW.xz * uSc; float w = fbm(p * 0.6 + uTime * 0.012);",
      "  float m = fbm(p + vec2(w * 2.0, -w) + vec2(uTime * 0.03, uTime * 0.018));",
      "  float d = length(vW.xz - uCam.xz);",
      "  float a = smoothstep(0.38, 0.82, m) * uA * smoothstep(2.5, 16.0, d) * (1.0 - smoothstep(70.0, 150.0, d));",
      "  if (a < 0.003) discard;",
      "  gl_FragColor = vec4(uCol, a);",
      "}"].join("\n");
    S.mists = [[0.08, 0.05], [1.5, 0.028]].map(function (q) {
      var m = new T.Mesh(new T.PlaneGeometry(320, 320), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: T.DoubleSide,
        uniforms: { uCol: { value: C(0) }, uCam: { value: S.v(0, 0, 0) }, uTime: { value: 0 }, uA: { value: 0 }, uSc: { value: q[1] } }, vertexShader: MV, fragmentShader: MF }));
      m.rotation.x = -PI / 2; m.userData.y = q[0]; m.renderOrder = 4; m.frustumCulled = false; scene.add(m); return m;
    });

    // the light in your hand: a soft lamp that follows the pointer through the world, so the metal answers the mouse
    S.hand = new T.PointLight(0xffffff, 0, 0, 1.6); scene.add(S.hand);

    hemi = new T.HemisphereLight(0xffffff, 0x8a8478, 1); scene.add(hemi);
    key = S.key = new T.DirectionalLight(0xffffff, 1.5);
    key.castShadow = true; key.shadow.mapSize.set(S.phone ? 1024 : 2048, S.phone ? 1024 : 2048);
    var sc = key.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 160;
    key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
    scene.add(key); scene.add(key.target);
    rim = new T.DirectionalLight(0xffffff, 1); scene.add(rim); scene.add(rim.target); // from the side and behind: it only finds edges

    // the floor: one sheet of brushed metal. A little see-through, so what stands on it shows again below.
    ground = S.ground = new T.Mesh(new T.PlaneGeometry(900, 900), S.metal(0xc2c7cd, 0.5, { metal: 0.82, grain: S.grainG, bump: 0.25, fade: true }));
    ground.rotation.x = -PI / 2; ground.position.y = S.G; ground.receiveShadow = true; ground.renderOrder = -10; ground.visible = false; scene.add(ground);

    var rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: S.phone ? 2 : 4 });
    composer = S.composer = new X.EffectComposer(renderer, rt);
    composer.addPass(new X.RenderPass(scene, camera));
    bloom = new X.UnrealBloomPass(new T.Vector2(w, h), 0.9, S.phone ? 0.5 : 0.62, 1.02);
    composer.addPass(bloom);
    composer.addPass(new X.OutputPass());
    if (X.ShaderPass) { film = new X.ShaderPass(FILM); composer.addPass(film); }
    S.resize(w, h);
  };

  S.resize = function (w, h) {
    S.W = w; S.H = h; S.aspect = w / h;
    if (!renderer) return;
    renderer.setSize(w, h, false); composer.setPixelRatio(S.pr); composer.setSize(w, h);
    camera.aspect = S.aspect; camera.updateProjectionMatrix();
  };

  /* how far back the camera must stand for a w × h frame (world units) to fit the screen */
  S.fit = function (w, h, fov, fill) {
    var tv = Math.tan((fov * PI) / 360);
    return Math.max(h / (2 * tv), w / (2 * tv * S.aspect)) / (fill || 0.9);
  };
  /* a camera standing off a centre: yaw and pitch in degrees, 0/0 looks down −Z from +Z */
  S.view = function (c, yaw, pitch, dist, fov, roll) {
    var y = (yaw * PI) / 180, p = (pitch * PI) / 180;
    return { pos: S.v(c.x + Math.sin(y) * Math.cos(p) * dist, c.y + Math.sin(p) * dist, c.z + Math.cos(y) * Math.cos(p) * dist), look: c.clone(), fov: fov, roll: roll || 0 };
  };
  var _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3();
  /* a level, composed frame: a w × h piece of the world at c fills the screen, and c itself lands at (ox, oy) of the frame (0, 0 is the middle, 0.5 an edge) */
  S.shot = function (c, w, h, fov, lay, yaw, pitch) {
    var d = S.fit(w, h, fov, 1), fh = 2 * d * Math.tan((fov * PI) / 360), fw = fh * S.aspect, V = S.view(c, yaw || 0, pitch || 0, d, fov, 0);
    _a.subVectors(V.look, V.pos).normalize(); _b.set(-_a.z, 0, _a.x).normalize(); _c.crossVectors(_b, _a);
    var ox = lay ? lay.ox || 0 : 0, oy = lay ? lay.oy || 0 : 0;
    V.pos.addScaledVector(_b, -ox * fw).addScaledVector(_c, -oy * fh); V.look.addScaledVector(_b, -ox * fw).addScaledVector(_c, -oy * fh);
    V.fw = fw; V.fh = fh; V.d = d; return V;
  };
  /* from one view to another by turning the head, not by dragging the point looked at (for turns of more than a little) */
  S.swing = function (A, B, u, mid) {
    var c = S.cam, w = 4 * u * (1 - u);
    _a.subVectors(A.look, A.pos); _b.subVectors(B.look, B.pos);
    var la = _a.length(), lb = _b.length(), ya = Math.atan2(_a.x, _a.z), yb = Math.atan2(_b.x, _b.z), pa = Math.asin(_a.y / la), pb = Math.asin(_b.y / lb), dy = yb - ya;
    while (dy > PI) dy -= TAU; while (dy < -PI) dy += TAU;
    var y = ya + dy * u, p = S.lerp(pa, pb, u), l = S.lerp(la, lb, u);
    c.pos.lerpVectors(A.pos, B.pos, u); if (mid) c.pos.addScaledVector(mid, w);
    c.look.set(c.pos.x + Math.sin(y) * Math.cos(p) * l, c.pos.y + Math.sin(p) * l, c.pos.z + Math.cos(y) * Math.cos(p) * l);
    c.fov = S.lerp(A.fov, B.fov, u); c.roll = 0;
  };
  /* fly from one view to the next; mid points (optional) bend the way */
  S.flyTo = function (A, B, u, midPos, midLook) {
    var c = S.cam, w = 4 * u * (1 - u);
    c.pos.lerpVectors(A.pos, B.pos, u); c.look.lerpVectors(A.look, B.look, u);
    if (midPos) c.pos.addScaledVector(midPos, w);
    if (midLook) c.look.addScaledVector(midLook, w);
    c.fov = S.lerp(A.fov, B.fov, u); c.roll = S.lerp(A.roll || 0, B.roll || 0, u);
  };
  /* where the horizon sits on screen for the camera as it is set, −1 bottom to 1 top */
  S.horizonY = function () {
    var c = S.cam; _a.subVectors(c.look, c.pos).normalize();
    return S.clamp(-Math.tan(Math.asin(_a.y)) / Math.tan((c.fov * PI) / 360), -1.4, 1.4);
  };

  function sunDir(out, sx, sy) { return out.set(sx * 0.75, 0.1 + Math.max(0, sy) * 0.32, -1).normalize(); } // where the low sun stands: ahead, a little to one side, just above the horizon
  S.render = function (dt) {
    var sk = S.sky, c = S.cam, u = bg.material.uniforms, B = SKY[S.band.to], lerp = S.lerp;
    // camera: where the stop puts it, plus a lean toward the pointer and a slow breath
    par.x += ((S.ptr.on ? S.ptr.nx : 0) - par.x) * Math.min(1, dt * 2.2); par.y += ((S.ptr.on ? S.ptr.ny : 0) - par.y) * Math.min(1, dt * 2.2);
    camera.position.copy(c.pos); camera.up.set(0, 1, 0); camera.lookAt(c.look);
    var d = c.pos.distanceTo(c.look), px = (par.x * 0.045 + Math.sin(S.time * 0.23) * 0.008) * d, py = (-par.y * 0.03 + Math.sin(S.time * 0.31 + 1) * 0.006) * d;
    _a.setFromMatrixColumn(camera.matrixWorld, 0); _b.setFromMatrixColumn(camera.matrixWorld, 1);
    camera.position.addScaledVector(_a, px).addScaledVector(_b, py); camera.lookAt(c.look);
    if (c.roll) camera.rotateZ(c.roll);
    if (Math.abs(camera.fov - c.fov) > 0.001) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld(true);

    // sky, air, light
    u.uTop.value.copy(sk.top); u.uBot.value.copy(sk.bot); u.uTop2.value.copy(B.top); u.uBot2.value.copy(B.bot);
    u.uOpen.value = S.band.open; u.uHy.value = S.band.y; u.uTime.value = S.time; u.uDark.value = sk.dark;
    _a.setFromMatrixColumn(camera.matrixWorld, 0); u.uCR.value.copy(_a); _b.setFromMatrixColumn(camera.matrixWorld, 1); u.uCU.value.copy(_b); camera.getWorldDirection(u.uCF.value);
    var tv = Math.tan((camera.fov * PI) / 360); u.uTan.value.set(tv * S.aspect, tv); u.uCamP.value.copy(camera.position);
    sunDir(u.uSun.value, sk.ux, sk.uy); u.uSunC.value.copy(sk.keyC).lerp(sk.top, 0.15).multiplyScalar(lerp(1, 0.55, sk.day));
    sunDir(u.uSun2.value, B.ux, B.uy); u.uSunC2.value.copy(B.keyC).multiplyScalar(lerp(1, 0.55, B.day));
    u.uMist.value = sk.mist; u.uRays.value = sk.rays; u.uStars.value = sk.stars; u.uMist2.value = B.mist; u.uRays2.value = B.rays;
    if (S.band.open > 0.0001) { var A0 = SKY[skyA]; u.uTop.value.copy(A0.top); u.uBot.value.copy(A0.bot); u.uDark.value = A0.dark; u.uMist.value = A0.mist; u.uRays.value = A0.rays; u.uStars.value = A0.stars; sunDir(u.uSun.value, A0.ux, A0.uy); }
    for (var mi = 0; mi < S.mists.length; mi++) { // the ground mist follows the camera; its pattern stays in the world
      var ms = S.mists[mi], mu = ms.material.uniforms;
      ms.position.set(camera.position.x, S.G + ms.userData.y - (sk.gA > 0.01 ? 0 : 1.6), camera.position.z - 40);
      mu.uCam.value.copy(camera.position); mu.uTime.value = S.time; mu.uA.value = sk.fm * (S.mistA == null ? 1 : S.mistA) * (mi ? 0.7 : 1);
      mu.uCol.value.copy(sk.fog).lerp(sk.keyC, sk.day ? 0.35 : 0.22).multiplyScalar(lerp(1.12, 1.02, sk.day));
    }
    scene.fog.color.copy(sk.fog); scene.fog.near = sk.near; scene.fog.far = sk.far;
    scene.environmentIntensity = sk.env;
    hemi.intensity = sk.hemi; hemi.color.copy(sk.keyC); hemi.groundColor.copy(sk.ground).lerp(sk.fog, 0.5);
    key.intensity = sk.key; key.color.copy(sk.keyC);
    _c.set(sk.sx, sk.sy, 0.55).normalize();
    key.target.position.copy(c.look); key.position.copy(c.look).addScaledVector(_c, 80);
    S.lightDir = _c;
    _a.setFromMatrixColumn(camera.matrixWorld, 0); _b.setFromMatrixColumn(camera.matrixWorld, 1); camera.getWorldDirection(_c);
    rim.intensity = sk.rim; rim.color.copy(sk.keyC); rim.target.position.copy(c.look);
    rim.position.copy(c.look).addScaledVector(_a, 68).addScaledVector(_b, 24).addScaledVector(_c, 32);
    ground.visible = sk.gA > 0.01; ground.material.opacity = sk.gA; ground.material.color.copy(sk.ground);
    ground.position.x = c.look.x; ground.position.z = c.look.z;
    S.grainG.offset.set(c.look.x / 3, -c.look.z / 3); // the floor's grain stays put in the world while the sheet follows the camera, so it streams toward you as you fly forward
    renderer.shadowMap.autoUpdate = ground.visible; if (ground.visible) renderer.shadowMap.needsUpdate = true;
    bloom.strength = sk.bloom;
    // the lamp in your hand: where the pointer points, a little short of what the camera looks at
    var P0 = S.ptr, hd = c.pos.distanceTo(c.look) * 0.62;
    _c.set(par.x * 1.15, -par.y * 1.15, 0.5).unproject(camera).sub(camera.position).normalize();
    S.hand.position.copy(camera.position).addScaledVector(_c, hd);
    S.hand.intensity += ((P0.on ? lerp(55, 10, sk.day) * (S.handA == null ? 1 : S.handA) : 0) - S.hand.intensity) * Math.min(1, dt * 3);
    S.hand.color.copy(sk.keyC).lerp(S.GOLD, 0.35);
    if (S.beforeRender) S.beforeRender(dt);
    if (film) { var fu = film.uniforms; fu.uTime.value = S.time; fu.uGrain.value = sk.grain; fu.uVig.value = lerp(0.62, 0.3, sk.day); fu.uSpeed.value = S.sm(14, 70, S.camSpeed || 0); fu.uRes.value.set(S.W, S.H); }
    composer.render(dt);
  };
  /* where a world point lands on the stage, in CSS pixels; z > 1 means behind the camera */
  S.project = function (v, out) {
    _a.copy(v).project(camera);
    out.x = (_a.x * 0.5 + 0.5) * S.W; out.y = (-_a.y * 0.5 + 0.5) * S.H; out.z = _a.z;
    return out;
  };
})();
