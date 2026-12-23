/* Coded phone screens for the guide (no screenshots): the Desk with a working
   Dex dock (slide right to decide, left to ask) and the onboarding screens.
   Every screen is drawn at the app's own 390×844 and scaled to the phone. */
(() => {
  "use strict";

  const P = {
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 13V9.5M10 2.5h4M18.5 6l1.2-1.2"/>',
    chat: '<path d="M4 18.5 5.3 15A8 8 0 1 1 9 19z"/><path d="M9 11h6M9 14h4"/>',
    coins: '<path d="M3 15h3l3 2h4a1.5 1.5 0 0 0 0-3h-2"/><path d="M6 15v4H3M13 17l5-2.5a1.6 1.6 0 0 1 2 2.3L15 20H9"/><circle cx="15" cy="7" r="3"/>',
    flow: '<circle cx="6" cy="17" r="2.2"/><circle cx="18" cy="7" r="2.2"/><path d="M8 16c4-1 2-7 8-8"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    down: '<path d="m7 10 5 5 5-5"/>',
    tray: '<path d="M4 5h16v14H4z"/><path d="M4 13h4.5l1 2h5l1-2H20"/>',
    work: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5.5h6v2M3.5 12.5h17"/>',
    wallet: '<rect x="3.5" y="6" width="17" height="13" rx="2"/><path d="M3.5 10h17M16 14.5h1.5"/>',
    dots: '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3"/>',
    ask: '<path d="M4 19.5 5.4 15.6A8 8 0 1 1 8.6 18.6z"/>',
    wave: '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2M21 12h0"/>',
    send: '<path d="M4 12 20 4l-5 16-3-7z"/><path d="m12 13 8-9"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    spark: '<path d="M12 2.5c.6 4.9 2.6 6.9 7.5 7.5-4.9.6-6.9 2.6-7.5 7.5-.6-4.9-2.6-6.9-7.5-7.5 4.9-.6 6.9-2.6 7.5-7.5z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M17.5 14.5a6.5 6.5 0 0 1 4 5.5"/>',
    build: '<path d="M3 21h18M5 21V9l5 3V9l5 3V5h4v16"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" stroke-width="2.2"/>',
    shield: '<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
    repeat: '<path d="M17 3l3 3-3 3"/><path d="M20 6H8a4 4 0 0 0-4 4v1M7 21l-3-3 3-3"/><path d="M4 18h12a4 4 0 0 0 4-4v-1"/>',
    rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2"/><path d="M9 15 7 13c1-4 5-9 12-10-1 7-6 11-10 12z"/><circle cx="14.5" cy="9.5" r="1.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    crown: '<path d="M4 18h16M5 15 4 7l5 4 3-6 3 6 5-4-1 8z"/>',
  };
  const s = (n, extra = "") => `<svg viewBox="0 0 24 24" ${extra} aria-hidden="true">${P[n]}</svg>`;

  /* ── Screens ─────────────────────────────────────────────────────── */
  const bars = Array.from({ length: 34 }, (_, i) => `<i style="--k2:${(i * 7) % 13}"></i>`).join("");
  const SCREENS = {
    desk: { cls: "ds", html: `
      <div class="ds-sky"></div>
      <div class="ds-top"><b>Decision<span>OS</span></b><span data-t="desk-topbar-bell">${s("bell")}</span></div>
      <div class="ds-hi">Good morning,<br><span>Rajesh.</span></div>
      <div class="ds-score" data-t="desk-score-link-phone"><b>72</b><small>/100</small>
        <svg class="ds-gauge" viewBox="0 0 70 38" style="position:static;margin-left:16px"><path d="M5 35a30 30 0 0 1 60 0" style="stroke:hsl(240 4% 30% / .14);stroke-width:2.4"/><path d="M5 35a30 30 0 0 1 51-21" style="stroke:#0c0c0d;stroke-width:2.4"/><path d="M33 34 57 11" style="stroke:#0c0c0d;stroke-width:1.2;stroke-dasharray:2 2.5"/></svg></div>
      <div class="ds-kpis" data-t="desk-kpi-grid">
        <div class="ds-tile"><span class="ds-ico">${s("timer")}<i></i></span><p>Delayed</p><b>1</b></div>
        <div class="ds-tile"><span class="ds-ico">${s("chat")}<i class="n">1</i></span><p>Complaints</p><b>1</b></div>
        <div class="ds-tile"><span class="ds-ico">${s("coins")}<i></i></span><p>To collect (overdue)</p><b><small>₹</small>6.8<small>L</small></b></div>
      </div>
      <div class="ds-wf">
        <div class="ds-wf-l"><span class="ds-ico">${s("flow")}<i></i></span><p>Workflows — need attention</p><em>3 cards forecast to miss their target date</em><b>3<small> / 13</small></b><div class="ds-wf-bar"></div><small>3 you</small></div>
        <i></i>
        <div class="ds-wf-r"><div class="ds-nu"><span>NEXT UP</span><em>Needs your sign-off</em></div><b>PO #221 — Cotton yarn (2 tonnes)</b><small>Requested · no tasks at this stage</small><div class="ds-pill ink">Approve</div><div class="ds-pill wh">Open Workflows</div></div>
      </div>
      <div class="ds-sheet">
        <div class="ds-tabs"><span class="on">Decisions <em>4</em></span><span>Approvals <i style="background:#4ade80"></i></span><span>Watch <i style="background:#60a5fa"></i></span></div>
        <div class="ds-rows" data-t="desk-phone-card-card">
          <div class="ds-row"><span><b>Approve Rs 78,000 for new motor on loom 4</b><small>Raised by you · You decide · Waiting 1 day · On approval: 1 task</small></span><em>₹78,000</em><i>${s("chev")}</i></div>
          <div class="ds-row"><span><b>Hire a second cutting master at ₹32,000 per month</b><small>Raised by you · You decide · Waiting 1 day · On approval: 1 task</small></span><i>${s("chev")}</i></div>
          <div class="ds-row"><span><b>Approve purchase of 12 tonnes of cotton yarn</b><small>Raised by you · You decide · Waiting 1 day · On approval: 2 tasks</small></span><em>₹4.8L</em><i>${s("chev")}</i></div>
        </div>
        <div class="ds-more" data-t="desk-phone-more">Show all 4 ⌄</div>
      </div>
      <div class="ds-dim"></div>
      <div class="ds-pop" aria-live="polite"></div>
      <div class="ds-dock">
        <span class="ds-end l"></span><span class="ds-end r"></span>
        <div class="ds-dest"><span class="on" data-t="dock-desk">${s("tray")}Desk</span><span data-t="dock-work">${s("work")}Work</span><span></span><span data-t="dock-money">${s("wallet")}Money</span><span data-t="dock-more">${s("dots")}More</span></div>
        <div class="ds-word"></div>
        <div class="ds-wave">${bars}</div><div class="ds-time">0:00</div>
        <button class="ds-knob" type="button" data-t="dex-slider-handle" aria-label="Slide left to ask Dex, right to record a decision">${s("ask")}</button>
      </div>` },

    "ob-basics": { cls: "ob", html: `
      <div class="ob-head">Decision<span>OS</span></div>
      <div class="ob-strip" data-t="ob-strip"><div class="ob-hub">ST</div><div><p>Your company so far</p><div class="ob-pcs"><span class="ob-pc"><i>${s("user")}</i>Rajesh Sharma</span><span class="ob-pc new"><i>${s("build")}</i>Sharma Textiles</span></div></div></div>
      <div class="ob-card"><div class="ob-art">${s("build")}</div><div class="ob-eb">Basics<span>3 of 5</span></div>
        <div class="ob-q">What's your company called?</div><div class="ob-sub">This is the name your team will see.</div>
        <div class="ob-in" data-t="ob-input">Sharma Textiles</div><div class="ob-btn">Next ${s("arrow")}</div></div>` },

    "ob-size": { cls: "ob", html: `
      <div class="ob-head">Decision<span>OS</span></div>
      <div class="ob-strip" data-t="ob-strip"><div class="ob-hub">ST</div><div><p>Your company so far</p><div class="ob-pcs"><span class="ob-pc"><i>${s("build")}</i>Sharma Textiles</span><span class="ob-pc new"><i>${s("users")}</i>11–50 people</span></div></div></div>
      <div class="ob-card"><div class="ob-art">${s("users")}</div><div class="ob-eb">Basics<span>5 of 5</span></div>
        <div class="ob-q">How many people work there?</div><div class="ob-sub">Dex sizes your teams and approvals to fit.</div>
        <div class="ob-chips" data-t="ob-size-chips"><span>Just me</span><span>2–10</span><span class="on">11–50</span><span>51–200</span><span>200+</span></div>
        <div class="ob-btn">Next ${s("arrow")}</div></div>` },

    "ob-world": { cls: "ob", html: `
      <div class="ob-head">Decision<span>OS</span></div>
      <div class="ob-strip" data-t="ob-strip"><div class="ob-hub">ST</div><div><p>Your company so far</p><div class="ob-pcs"><span class="ob-pc"><i>${s("users")}</i>11–50 people</span><span class="ob-pc new"><i>${s("spark")}</i>Textiles</span></div></div></div>
      <div class="ob-card"><div class="ob-eb">Your world</div>
        <div class="ob-q sm">Here's what we learned.</div>
        <div class="ob-learn" data-t="ob-learned"><p>Sharma Textiles makes cotton fabric and sells it to retailers and boutiques across North India.</p>
          <dl><div><dt>Industry</dt><dd>Textiles &amp; apparel</dd></div><div><dt>You sell to</dt><dd><div class="ob-chips sm"><span>Retailers</span><span>Boutiques</span><span>Wholesalers</span></div></dd></div></dl></div>
        <div class="ob-btn">Looks right ${s("arrow")}</div></div>` },

    "ob-interview": { cls: "ob", html: `
      <div class="ob-head">Decision<span>OS</span></div>
      <div class="ob-strip" data-t="ob-strip"><div class="ob-hub">ST</div><div><p>Your company so far</p><div class="ob-pcs"><span class="ob-pc"><i>${s("flow")}</i>Order to dispatch</span><span class="ob-pc new"><i>${s("shield")}</i>Lot check</span></div></div></div>
      <div class="ob-card" data-t="ob-card">
        <div class="ob-dex"><i>${s("mic")}</i><div><b>Dex · your COO interview</b><small>Question 2 · up to 6</small></div></div>
        <div class="ob-builds" data-t="ob-builds"><i>${s("shield")}</i>This builds: an approval rule</div>
        <div class="ob-q sm" data-t="ob-question">Who checks the finished lot before it ships — and can anyone ship without that check?</div>
        <div class="ob-why">So nothing leaves without the right sign-off.</div>
        <div class="ob-ans" data-t="ob-answer">Amit checks every lot. Nobody ships a failed lot without my OK.<div><span>${s("spark")} Speak</span><span class="ink">${s("up")} Send</span></div></div>
      </div>` },

    "ob-review": { cls: "obr", html: `
      <div class="g2">
        <div class="g2-head"><span class="g2-mono">ST</span><div><b>Sharma Textiles</b><small>Dex built this · check it</small></div></div>
        <div class="g2-rail" data-t="ob-rail">
          <span class="g2-rs done"><i>${s("check")}</i>Teams</span><span class="g2-rs done"><i>${s("check")}</i>Work</span><span class="g2-rs on"><i>${s("shield")}</i>Approval</span><span class="g2-rs"><i>${s("repeat")}</i>Repeat</span><span class="g2-rs"><i>${s("rocket")}</i>Start</span>
        </div>
        <div class="g2-body">
          <div class="g2-hero" data-t="ob-summary"><b>Your company, built</b><small>${s("check")}From your 6 answers</small>
            <div class="g2-stats"><div>${s("users")}<b>4</b><small>Teams</small></div><div>${s("flow")}<b>3</b><small>Workflows</small></div><div>${s("shield")}<b>5</b><small>Approvals</small></div><div>${s("repeat")}<b>3</b><small>Repeats</small></div></div></div>
          <div class="g2-parts" data-t="ob-approvals">
            <div class="g2-part"><i>${s("wallet")}</i><span>Purchases above ₹50,000<small>Waits for your OK</small></span><em>♛ You</em></div>
            <div class="g2-part"><i>${s("list")}</i><span>Discounts above 5%</span><em>♛ You</em></div>
            <div class="g2-part"><i>${s("shield")}</i><span>Shipping a failed lot</span><em>♛ You</em></div>
          </div>
        </div>
        <div class="g2-dock" data-t="ob-dock"><span class="g2-ask">${s("spark")}Ask Dex</span><span class="g2-start">Start ${s("arrow")}</span></div>
      </div>` },
  };

  /* ── Mounting ────────────────────────────────────────────────────── */
  const ros = new WeakMap();
  /* Same box as the screenshots: 390×844 scaled to cover the screen, centred. */
  function place(screen, dz) {
    const w = screen.clientWidth || 300, h = screen.clientHeight || 650;
    const k = Math.max(w / 390, h / 844);
    dz.style.setProperty("--k", String(k));
    dz.style.left = `${(w - 390 * k) / 2}px`;
    dz.style.top = `${(h - 844 * k) / 2}px`;
  }
  function fit(screen, dz) {
    place(screen, dz);
    if (!ros.has(screen)) {
      const ro = new ResizeObserver(() => screen.querySelectorAll(":scope > .coded .dz").forEach((z) => place(screen, z)));
      ro.observe(screen);
      ros.set(screen, ro);
    }
  }
  function mount(p, shot) {
    let c = p.screen.querySelector(":scope > .coded");
    if (c && c.dataset.shot === shot) return c;
    if (!c) { c = document.createElement("div"); c.className = "coded"; p.screen.insertBefore(c, p.ring.closest(".frame") || p.ring); }
    const sc = SCREENS[shot];
    c.dataset.shot = shot;
    c.innerHTML = `<div class="dfit"><div class="dz ${sc.cls}">${sc.html}</div></div>`;
    c.querySelectorAll("[data-t]").forEach((e) => e.removeAttribute("data-t"));
    fit(p.screen, c.querySelector(".dz"));
    if (shot === "desk") wireDock(c, {});
    return c;
  }
  function unmount(p) { p.screen.querySelector(":scope > .coded")?.remove(); }

  /* Ring targets come from the coded layout itself, measured at 1x. */
  async function measure(SHOTS) {
    try { await document.fonts?.ready; } catch { /* fine */ }
    const host = document.createElement("div");
    host.style.cssText = "position:absolute;left:-10000px;top:0;width:390px;height:844px;visibility:hidden;pointer-events:none";
    document.body.append(host);
    for (const [shot, sc] of Object.entries(SCREENS)) {
      host.innerHTML = `<div class="dz ${sc.cls}" style="--k:1">${sc.html}</div>`;
      const dz = host.firstElementChild, o = dz.getBoundingClientRect();
      const t = (SHOTS[shot] = SHOTS[shot] || {});
      dz.querySelectorAll("[data-t]").forEach((e) => {
        const r = e.getBoundingClientRect();
        t[e.dataset.t] = [r.left - o.left, r.top - o.top, r.width, r.height].map((v) => Math.round(v * 10) / 10);
      });
    }
    host.remove();
  }

  /* ── The Dex dock ────────────────────────────────────────────────── */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function wireDock(root, { onUser } = {}) {
    const dock = root.querySelector(".ds-dock"), knob = root.querySelector(".ds-knob");
    const dest = root.querySelector(".ds-dest"), word = root.querySelector(".ds-word");
    const pop = root.querySelector(".ds-pop"), dim = root.querySelector(".ds-dim"), time = root.querySelector(".ds-time");
    const dz = root.querySelector(".dz");
    const MAX = 143;
    let dx = 0, run = 0, busy = false;
    const scale = () => parseFloat(dz.style.getPropertyValue("--k")) || 0.7;
    const glyph = (g) => { knob.innerHTML = g ? s(g) : s("ask"); knob.querySelector("svg").style.opacity = g ? "1" : "0"; };

    function set(x) {
      dx = Math.max(-MAX, Math.min(MAX, x));
      knob.style.transform = `translateX(${dx}px)`;
      const p = Math.abs(dx) / MAX;
      dest.style.opacity = String(Math.max(0, 1 - p * 2.4));
      word.style.opacity = String(Math.min(1, p * 1.6));
      word.textContent = dx < 0 ? "Ask" : dx > 0 ? "Decide" : "";
      glyph(dx < -4 ? "ask" : dx > 4 ? "wave" : null);
      dock.classList.toggle("at-l", dx <= -MAX * 0.8);
      dock.classList.toggle("at-r", dx >= MAX * 0.8);
    }
    function tween(to, ms = 650) {
      const from = dx, t0 = performance.now();
      knob.classList.add("drag");
      return new Promise((res) => {
        const f = (t) => {
          const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3);
          set(from + (to - from) * e);
          if (k < 1) requestAnimationFrame(f); else { knob.classList.remove("drag"); res(); }
        };
        requestAnimationFrame(f);
      });
    }
    function reset() {
      pop.classList.remove("on"); dim.classList.remove("on"); dock.classList.remove("rec");
      knob.classList.remove("drag"); set(0); busy = false;
    }
    async function type(el, text, my, cps = 34) {
      for (let i = 1; i <= text.length; i++) { if (my !== run) return false; el.textContent = text.slice(0, i); await wait(1000 / cps); }
      return true;
    }

    async function decide(my) {
      busy = true; set(MAX); dock.classList.add("rec"); dim.classList.add("on"); glyph("send");
      word.style.opacity = "0";
      pop.innerHTML = `<div class="k"><span class="rec"></span>Listening · speak your decision</div><p class="said"></p>`;
      pop.classList.add("on");
      let sec = 0; const tick = setInterval(() => { sec++; time.textContent = `0:0${Math.min(9, sec)}`; }, 1000);
      const ok = await type(pop.querySelector(".said"), "“Priya, send Kapoor Retail the revised festive quote by Friday, and chase them every week until they confirm.”", my);
      clearInterval(tick); time.textContent = "0:00";
      if (!ok) return;
      await wait(700); if (my !== run) return;
      dock.classList.remove("rec"); glyph("wave");
      pop.innerHTML = `<div class="k">${s("spark")}Dex</div><div class="ds-bub dx" style="max-width:100%;margin-top:10px">Got it. I wrote <b>2 tasks for Priya Nair</b>: send the revised quote by Fri 11 Dec, then a weekly follow-up until Kapoor Retail confirms.<div class="ds-src"><span><small>Status</small>Waiting for your OK</span><span><small>Due</small>11 Dec</span></div></div>`;
      await wait(3600); if (my !== run) return;
      reset();
    }
    async function ask(my) {
      busy = true; set(-MAX); dim.classList.add("on"); word.style.opacity = "0";
      pop.innerHTML = `<div class="k">${s("spark")}Ask Dex · listening</div><div class="ds-bub me"></div>`;
      pop.classList.add("on");
      const ok = await type(pop.querySelector(".ds-bub.me"), "Who still owes us money?", my, 26);
      if (!ok) return;
      pop.insertAdjacentHTML("beforeend", `<div class="ds-bub dx"><div class="ds-dots"><i></i><i></i><i></i></div></div>`);
      await wait(1100); if (my !== run) return;
      pop.querySelector(".ds-bub.dx").innerHTML = `<b>₹6.8L</b> is overdue across 5 invoices. Delhi Retailer is the oldest, 18 days late.<div class="ds-src"><span><small>From</small>INV-1042 · Delhi Retailer</span><span>INV-1039 · Mumbai Boutique</span></div>`;
      await wait(3600); if (my !== run) return;
      reset();
    }
    async function play(which, my = ++run) {
      reset(); await tween(which === "ask" ? -MAX : MAX); if (my !== run) return;
      await (which === "ask" ? ask(my) : decide(my));
    }

    // Drag it yourself.
    let start = null;
    knob.addEventListener("pointerdown", (e) => {
      run++; onUser?.(); reset();
      start = { x: e.clientX, d: 0 }; knob.classList.add("drag"); knob.setPointerCapture(e.pointerId);
    });
    knob.addEventListener("pointermove", (e) => { if (start) set((e.clientX - start.x) / scale()); });
    const release = () => {
      if (!start) return; start = null; knob.classList.remove("drag");
      const my = ++run;
      if (dx <= -MAX * 0.7) { set(-MAX); ask(my); }
      else if (dx >= MAX * 0.7) { set(MAX); decide(my); }
      else set(0);
    };
    knob.addEventListener("pointerup", release);
    knob.addEventListener("pointercancel", release);
    knob.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); onUser?.(); play("ask"); }
      if (e.key === "ArrowRight") { e.preventDefault(); onUser?.(); play("decide"); }
    });
    dim.addEventListener("click", () => { run++; reset(); });
    dim.style.pointerEvents = "auto";

    root._dock = { play, reset, get busy() { return busy; }, stop() { run++; reset(); } };
    return root._dock;
  }

  /* The hero phone: plays the two moves on its own until someone takes over. */
  function hero(p, stage) {
    p.ring.style.display = "none";
    const c = p.screen.querySelector(":scope > .coded");
    if (!c) return;
    let auto = !reduce.matches, visible = false;
    const d = wireDock(c, { onUser: () => { auto = false; } });
    stage?.querySelectorAll("[data-swipe]").forEach((b) => b.addEventListener("click", () => { auto = false; d.play(b.dataset.swipe); }));
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0.4 }).observe(p.phone);
    (async () => {
      await wait(1600);
      let next = "decide";
      while (auto) {
        if (visible && !d.busy) { await d.play(next); next = next === "decide" ? "ask" : "decide"; await wait(1800); }
        else await wait(500);
      }
    })();
  }

  window.DexCoded = { has: (shot) => shot in SCREENS, mount, unmount, measure, hero };
})();
