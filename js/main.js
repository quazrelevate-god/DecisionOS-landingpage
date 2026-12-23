// DecisionOS landing page · interactivity, no framework.

document.documentElement.classList.add('js');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
// Dex marks (js/dex.js) hang their handle on the element; this is a no-op until one has mounted.
const dexState = (sel, state) => { const el = document.querySelector(sel); if (el && el._dex) el._dex.set({ state }); };
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (t) => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

/* ---------- nav: light text over the dark bands, white bar elsewhere ---------- */
const nav = $('#nav');
const darkBands = $$('.hero, .pillars, .final');
const syncNav = () => {
  const y = nav.offsetHeight / 2;
  const overDark = darkBands.some(b => { const r = b.getBoundingClientRect(); return r.top <= y && r.bottom >= y; });
  nav.classList.toggle('is-over-dark', overDark);
};
syncNav();
window.addEventListener('scroll', syncNav, { passive: true });
window.addEventListener('resize', syncNav);

/* ---------- product mega menu ---------- */
const menuItem = $('.has-menu');
const menuBtn = $('#menu-product-btn');
const setMenu = (open) => {
  menuItem.classList.toggle('is-open', open);
  menuBtn.setAttribute('aria-expanded', String(open));
};
let menuTimer;
menuBtn.addEventListener('click', (e) => { e.stopPropagation(); setMenu(!menuItem.classList.contains('is-open')); });
if (window.matchMedia('(hover: hover)').matches) {
  menuItem.addEventListener('mouseenter', () => { clearTimeout(menuTimer); setMenu(true); });
  menuItem.addEventListener('mouseleave', () => { menuTimer = setTimeout(() => setMenu(false), 160); });
}
document.addEventListener('click', (e) => { if (!menuItem.contains(e.target)) setMenu(false); });
$$('.mega-link').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ---------- mobile menu ---------- */
const burger = $('#burger');
const mobileMenu = $('#mobile-menu');
burger.addEventListener('click', () => {
  const open = mobileMenu.hidden;
  mobileMenu.hidden = !open;
  burger.setAttribute('aria-expanded', String(open));
});
$$('#mobile-menu a').forEach(el => el.addEventListener('click', () => {
  mobileMenu.hidden = true;
  burger.setAttribute('aria-expanded', 'false');
}));

/* ---------- hero: the real Desk, drawn at 1400px and scaled to its frame ---------- */
const deskFrame = $('#desk-frame');
const desk = $('#desk');
if (deskFrame && desk) {
  // On phones, show the left 820px (greeting, score, Dex, first tiles) larger
  // and let the rest run off the edge, the way it does on wide screens.
  const fitDesk = () => {
    const s = deskFrame.clientWidth / (window.innerWidth < 600 ? 820 : 1400);
    deskFrame.style.setProperty('--dk-s', s.toFixed(4));
    deskFrame.style.setProperty('--dk-h', `${desk.offsetHeight}px`);
  };
  fitDesk();
  if ('ResizeObserver' in window) new ResizeObserver(fitDesk).observe(deskFrame);
  else window.addEventListener('resize', fitDesk);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitDesk);

  // The operating score counts up the first time, like it does in the app.
  const num = $('[data-count]', desk);
  if (num && !reduceMotion) {
    const to = +num.dataset.count;
    const t0 = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / 1100);
      num.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

/* ---------- how it works: raw input in, structured work out ---------- */
const ic = (n, fill) => `<svg class="ic${fill ? ' kf' : ''}"><use href="#${n}"/></svg>`;
const RING_DOING = '<svg class="kp-ring" viewBox="0 0 14 14"><circle cx="7" cy="7" r="5.25" fill="none" stroke="#bfdbfe" stroke-width="2.5"/><circle cx="7" cy="7" r="5.25" fill="none" stroke="#3b82f6" stroke-width="2.5" stroke-dasharray="23.7 33" transform="rotate(-90 7 7)"/></svg>';
const gpStep = (icon, label, st) => `<span class="gp-s${st ? ' is-' + st : ''}"><i>${ic(st === 'past' ? 'i-check' : icon, st === 'on')}</i>${label}</span>`;
const field = (k, v) => `<div class="rp-f"><small>${k}</small><span>${v}</span></div>`;
// What arrived, and the screen Dex hands back for it (karma-redesign: GuidedPanel, CaptureCard, ReviewPanel, TaskSummaryCard).
const EXTRACT = {
  voice: {
    icon: 'i-mic', from: 'Voice note · Rajesh · 0:09',
    said: 'Priya, send Kapoor Retail the revised festive quote by Friday, and chase them every week until they confirm.',
    out: `<div class="x-card kp">
      <div class="gp-head"><span class="gp-disc">${ic('i-spark', 1)}</span><div><b>Send Kapoor Retail the revised festive quote</b><small>Nothing is created until you approve</small></div></div>
      <div class="gp-steps">${gpStep('i-spark', 'Decision', 'past')}${gpStep('k-list', 'Tasks', 'on')}${gpStep('i-users', 'People')}${gpStep('p-cal', 'Dates')}${gpStep('i-shield', 'Approve')}</div>
      <div class="gp-body"><p class="gp-k">The tasks it creates</p>
        <div class="gp-row"><span class="gp-n">1</span><div><b>Send revised festive quote to Kapoor Retail</b><small><i class="pd is-high"></i>High · Priya Nair · 11 Dec</small></div></div>
        <div class="gp-row"><span class="gp-n">2</span><div><b>Chase Kapoor Retail until they confirm</b><small><i class="pd is-med"></i>Medium · Priya Nair · 18 Dec</small></div></div>
      </div>
      <div class="gp-foot"><span class="kp-btn kp-btn-36 kp-light">${ic('k-pencil')}Edit</span><em>2 of 5</em><span class="kp-btn kp-btn-36 kp-ink">OK ${ic('i-arrow')}</span></div>
    </div>`
  },
  whatsapp: {
    icon: 'i-chat', from: 'WhatsApp · Accounts group · 09:42',
    said: 'Threads Boutique 45k still not paid, 3 weeks now',
    out: `<div class="x-card kp cc">
      <div class="cc-top"><span class="cc-tile">${ic('k-wa')}</span><div class="cc-tags"><span class="kp-chip">review: Finance</span><span class="kp-chip is-green">AI 86%</span><span class="kp-chip is-amber">${ic('i-shield')}Owner approval</span></div></div>
      <p class="cc-sum">Threads Boutique has not paid ₹45,000 for three weeks</p>
      <p class="cc-why">Read as “payment” · money item → routed to Finance · high priority · high AI confidence (86%)</p>
      <p class="cc-quote">“Threads Boutique 45k still not paid, 3 weeks now”</p>
      <p class="cc-ext">Extracted: 1 invoice, 0 payment, 1 contact · ₹45,000</p>
      <div class="cc-acts"><span class="kp-btn kp-btn-36 kp-ink">${ic('k-cc')}Approve</span><span class="kp-btn kp-btn-36 kp-glass">Clarify</span><span class="kp-btn kp-btn-36 kp-glass">Reassign</span><span class="kp-btn kp-btn-36 kp-glass">Reject</span></div>
    </div>`
  },
  photo: {
    icon: 'i-image', from: 'Photo · no caption',
    said: 'IMG_2291.jpg, a supplier bill',
    out: `<div class="x-card kp rp">
      <div class="rp-head"><span class="rp-tile">${ic('i-spark', 1)}</span><div><b>Review extracted data</b><small>Purchase bill from Gujarat Cotton Mills</small><div class="rp-tags"><span class="kp-chip">purchase bill</span><em>confidence 92%</em></div></div></div>
      <div class="rp-acts"><span class="kp-btn kp-btn-36 kp-glass">${ic('k-eye')}View</span><span class="kp-btn kp-btn-36 kp-glass">Discard</span><span class="kp-btn kp-btn-36 kp-ink">${ic('k-cc')}File it</span></div>
      <div class="rp-dir">${ic('k-swap')}<div><b>Purchase Bill</b><small>Money you owe a SUPPLIER. The other party is your supplier.</small></div></div>
      <p class="rp-group">${ic('k-receipt')}Invoices &amp; bills <span class="kp-chip">1</span></p>
      <div class="rp-row">${field('Type', 'Purchase bill')}${field('Book as', 'Inventory')}${field('Number', 'GCM/2291')}${field('Party', 'Gujarat Cotton Mills')}${field('Amount', '₹29,500')}${field('Due date', '24 Dec')}</div>
      <p class="rp-gst">GST ₹4,500 (CGST ₹2,250 + SGST ₹2,250) on ₹25,000 · claimable as input credit</p>
    </div>`
  },
  text: {
    icon: 'i-type', from: 'Text · Amit · 18:10',
    said: 'delhi dispatch stuck',
    out: `<div class="x-card tc kp is-high">
      <div class="tc-r1"><div><span class="tc-st is-doing">${RING_DOING}Doing</span><em class="tc-late">Late · 2 days</em></div><div class="tc-due"><span class="is-over">${ic('p-cal')}8 Dec</span><small>Assigned 4 days ago</small></div></div>
      <h4>Order #4821 — Delhi Retailer (500 units)</h4>
      <p class="tc-desc">Escalated from Amit’s text: “delhi dispatch stuck”. Rajesh and Dispatch are told.</p>
      <div class="tc-pf"><div><small>Assigned to</small><span class="kp-avs"><i class="kp-av">AV</i><i class="kp-av">RS</i></span></div><i></i><div><small>${ic('i-clip')}1 attachment</small><p>Dispatch slip, 6 Dec</p></div></div>
      <div class="tc-sp"><span>Steps</span><b>1 of 4</b></div><div class="tc-bar"><i style="width:25%"></i></div>
    </div>`
  }
};

const xIn = $('#x-input');
const xOut = $('#x-output');
const xTabs = $$('.stepper-list [role="tab"]');
const renderExtract = (key) => {
  const d = EXTRACT[key];
  xIn.innerHTML = `<i>${ic(d.icon)}</i><span><small>${esc(d.from)}</small><q>${esc(d.said)}</q></span>`;
  xOut.innerHTML = d.out;
  [xIn, xOut].forEach(el => { el.classList.remove('fade-swap'); void el.offsetWidth; el.classList.add('fade-swap'); });
  xTabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.x === key)));
};
renderExtract('voice');

let xAuto = !reduceMotion;
let xTimer;
const nextExtract = () => {
  const i = xTabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
  renderExtract(xTabs[(i + 1) % xTabs.length].dataset.x);
};
const startX = () => { clearInterval(xTimer); if (xAuto) xTimer = setInterval(nextExtract, 6500); };
xTabs.forEach(t => t.addEventListener('click', () => { xAuto = false; clearInterval(xTimer); renderExtract(t.dataset.x); }));
const stepper = $('.stepper');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? startX() : clearInterval(xTimer)), { threshold: .3 }).observe(stepper);
}

/* ---------- flow: messy input sliced into structured work ----------
   [y offset, tilt, what was said, type, what it became] */
const FLOW = [
  ['-130px', '-6deg', '“tell Ravi to chase the Salem payment”', 'Task', 'Chase Salem receivable · Ravi Kumar · Due Fri'],
  ['90px', '5deg', '“₹45,000 Gupta Traders??”', 'Payment', 'Gupta Traders ₹45,000 · Finance · Due today'],
  ['-60px', '7deg', 'photo of a bill, no caption', 'Bill', 'AP-2291 read & filed to ledger · Auto'],
  ['140px', '-4deg', '“delhi dispatch stuck”', 'Escalation', 'Delhi dispatch · Meena · 2 days overdue'],
  ['-155px', '3deg', '“approve the freight rate na”', 'Decision', 'Chennai freight +8% · Owner approved'],
  ['40px', '-8deg', '“chef says paneer supplier late again”', 'Vendor flag', 'Paneer supplier · 3rd delay this month'],
  ['-95px', '6deg', '“reschedule the 4pm patients”', 'Task', 'Move 6 appointments · Front desk · Today'],
  ['120px', '2deg', '“size 42 sold out in Coimbatore”', 'Stock alert', 'Size 42 · Reorder raised to vendor'],
  ['-25px', '-7deg', '“site 3 cement short by 20 bags”', 'Purchase order', 'Cement × 20 · Site 3 · Approved'],
  ['160px', '4deg', '“Priya wants leave next week”', 'Leave', 'Priya · 4 days · Cover assigned'],
  ['-140px', '8deg', '“batch B-771 expiring soon?”', 'Alert', 'Batch B-771 · Clear stock before 12 Oct'],
  ['65px', '-3deg', '“3 parents asked about fee refund”', 'Ticket', 'Fee refund × 3 · Accounts · Due Mon'],
  ['-80px', '5deg', '“client wants the deck by tomorrow”', 'Task', 'Client deck · Design · Due 10am tomorrow'],
  ['130px', '-6deg', '“machine 2 down since morning”', 'Escalation', 'Machine 2 · Maintenance · 6 hrs lost'],
  ['-45px', '7deg', '“gold rate changed, update tags”', 'Task', 'Reprice 240 tags · Store team · Today'],
  ['100px', '3deg', '“test drive booking for saturday”', 'Booking', 'Test drive · Sat 11am · Confirmed'],
  ['-165px', '-5deg', '“buyer wants revised quote, Delhi flat”', 'Quote', 'Delhi unit · ₹3,20,000 revision · Sent'],
  ['20px', '6deg', '“paper stock won’t cover next week”', 'Purchase order', 'Art paper · Raised to vendor'],
  ['-110px', '-2deg', '“chamber 4 temp rising”', 'Critical', 'Chamber 4 · Technician dispatched'],
  ['150px', '7deg', '“12 memberships expiring this month”', 'Campaign', '12 renewals · Follow-ups scheduled'],
  ['-35px', '-8deg', '“customer complained about last invoice”', 'Complaint', 'Invoice #4471 · Owner review'],
  ['75px', '4deg', '“500 plates for the 22nd”', 'Order', '500 plates · 22 Nov · Kitchen notified'],
  ['-125px', '2deg', '“milk collection short at 2 routes”', 'Alert', 'Routes 4 & 7 · Field officer notified'],
  ['110px', '-6deg', '“buyer asking for shipping docs”', 'Task', 'Export docs · Ship desk · Due today']
];
const flowStage = $('#flow-stage');
if (flowStage) {
  const buildItem = ([y, r, raw, tag, done], i) => {
    const item = document.createElement('div');
    item.className = 'flow-item';
    item.style.cssText = `--i:${i};--y:${y};--r:${r}`;
    const rawEl = document.createElement('span');
    rawEl.className = 'fi-raw';
    rawEl.textContent = raw;
    const doneEl = document.createElement('span');
    doneEl.className = 'fi-done';
    doneEl.innerHTML = '<b></b><span></span><i>✓</i>';
    doneEl.children[0].textContent = tag;
    doneEl.children[1].textContent = done;
    item.append(rawEl, doneEl);
    return item;
  };
  $$('.flow-track', flowStage).forEach(track => FLOW.forEach((d, i) => track.appendChild(buildItem(d, i))));

  // Both halves of one pill must share one box, but still hug a single line of text.
  const rawItems = $$('.lane-raw .flow-item', flowStage);
  const doneItems = $$('.lane-done .flow-item', flowStage);
  const pair = () => rawItems.forEach((rawItem, i) => {
    const all = [rawItem, doneItems[i]].flatMap(h => $$('.fi-raw, .fi-done', h));
    all.forEach(el => { el.style.width = 'auto'; });
    const w = Math.ceil(Math.max(
      $('.fi-raw', rawItem).getBoundingClientRect().width,
      $('.fi-done', doneItems[i]).getBoundingClientRect().width
    )) + 1;
    all.forEach(el => { el.style.width = `${w}px`; });
  });
  pair();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(pair);
  let pairTimer;
  window.addEventListener('resize', () => { clearTimeout(pairTimer); pairTimer = setTimeout(pair, 180); });

  // Only spend frames on it while it is on screen.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => flowStage.classList.toggle('is-paused', !es[0].isIntersecting), { rootMargin: '120px' }).observe(flowStage);
  }
}

/* ---------- statement: words light up as you read down the page ---------- */
const statement = $('#statement');
if (statement) {
  const words = statement.textContent.trim().split(/\s+/);
  statement.innerHTML = words.map(w => `<span class="w">${esc(w)}</span>`).join(' ');
  const spans = $$('.w', statement);
  const lightStatement = () => {
    const r = statement.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = reduceMotion ? 1 : Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
    const n = Math.round(p * spans.length);
    spans.forEach((s, i) => s.classList.toggle('is-lit', i < n));
  };
  lightStatement();
  window.addEventListener('scroll', lightStatement, { passive: true });
}

/* ---------- before / during / after: a pinned band; Dex counts 1 → 2 → 3 as you scroll ---------- */
const pillarsEl = $('#pillars');
if (pillarsEl) {
  const items = $$('.pillar', pillarsEl);
  const layers = $$('.atmo-layer', pillarsEl);
  const caps = $$('.pd-cap span', pillarsEl);
  let current = -1;
  const setPillar = (i) => {
    if (i === current) return;
    current = i;
    items.forEach((el, j) => el.classList.toggle('is-active', j === i));
    layers.forEach((el, j) => el.classList.toggle('is-on', j === i));
    caps.forEach((el, j) => el.classList.toggle('is-on', j <= i));
  };
  const syncPillars = () => {
    const r = pillarsEl.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    const p = span > 0 ? Math.min(.999, Math.max(0, -r.top / span)) : 0;
    const x = p * items.length;
    const i = Math.floor(x);
    setPillar(i);
    // js/dex.js's "scroll count" motion reads this every frame
    window.__dexScroll = { stage: i, frac: reduceMotion ? 0 : x - i };
  };
  syncPillars();
  window.addEventListener('scroll', syncPillars, { passive: true });
  window.addEventListener('resize', syncPillars);
}

/* ---------- one voice note, two ways: the manual steps fade, Dex's tick in ---------- */
const twoways = $('#twoways');
if (twoways) {
  if (reduceMotion || !('IntersectionObserver' in window)) twoways.classList.add('is-on');
  else {
    const twIO = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { twoways.classList.add('is-on'); twIO.disconnect(); }
    }, { threshold: 0.4 });
    twIO.observe(twoways);
  }
}

/* ---------- setup: Dex's interview (VoiceInterview), then the proposed workspace (Guide) ---------- */
// [question, why we ask, what it builds, the answer]. Q1 is the app's fixed opener; the rest are examples.
const SETUP_QA = [
  ['Hi Rajesh — I can see Sharma Textiles is in Textiles. Walk me through how your day-to-day operations actually run.', 'Your own words become your OS', 'Workflow',
   'Buyers confirm an order, we book dyeing and stitching, QC checks the lot, then dispatch and payment.'],
  ['Who checks the finished lot before it ships — and can anyone ship a failed one?', 'So nothing ships by mistake', 'Rule',
   'Meena runs quality. Only I can release a failed lot.'],
  ['Above what amount do you want to approve a yarn purchase yourself?', 'So it waits for you', 'Approval',
   'Anything over fifty thousand comes to me.'],
];
const suChat = $('#setup-chat');
if (suChat) {
  const q = $('#su-question'), why = $('#su-why'), ans = $('#su-answer'), count = $('#su-count'),
        mode = $('#su-mode'), builds = $('#su-builds'), bars = $$('#su-bars i');
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, reduceMotion ? 0 : ms));
  const type = (el, text, at, speed) => {
    if (reduceMotion) { later(() => { el.textContent = text; }, at); return at; }
    for (let i = 1; i <= text.length; i++) later(() => { el.textContent = text.slice(0, i); }, at + i * speed);
    return at + text.length * speed;
  };
  const setMode = (m, label) => { suChat.dataset.mode = m; mode.textContent = label; };
  const play = () => {
    timers.splice(0).forEach(clearTimeout);
    suChat.classList.remove('is-built');
    let t = 200;
    SETUP_QA.forEach(([text, w, piece, a], k) => {
      later(() => {
        q.textContent = ''; ans.textContent = ''; why.textContent = '';
        count.textContent = `Question ${k + 1} · up to 6 · speaking`;
        builds.textContent = `This builds ${piece}`;
        setMode('speaking', 'Speaking · read along');
        bars.forEach((b, j) => { b.className = j < k ? 'is-done' : j === k ? 'is-now' : ''; });
      }, t);
      t = type(q, text, t + 100, 22);
      later(() => { why.textContent = `Why we ask — ${w}`; setMode('listening', 'Read or listen'); count.textContent = `Question ${k + 1} · up to 6 · listening`; }, t + 200);
      t = type(ans, a, t + 700, 26);
      later(() => setMode('thinking', 'Dex is thinking'), t + 500);
      t += 1500;
    });
    later(() => { bars.forEach((b) => { b.className = 'is-done'; }); suChat.classList.add('is-built'); }, t);
    if (!reduceMotion) later(play, t + 8000);
  };
  if (reduceMotion || !('IntersectionObserver' in window)) play();
  else {
    let seen = false;
    new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting) && !seen) { seen = true; play(); }
    }, { threshold: 0.35 }).observe(suChat);
  }
}

/* ---------- for your team: owner / employee ---------- */
const seats = $('#seats');
if (seats) {
  const tabs = $$('.seat-switch [role="tab"]');
  let auto = !reduceMotion;
  const show = (who) => {
    seats.dataset.seat = who;
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.seat === who)));
    $('.seat-switch').dataset.seat = who;
  };
  tabs.forEach((t) => t.addEventListener('click', () => { auto = false; show(t.dataset.seat); }));
  setInterval(() => { if (auto && document.visibilityState === 'visible') show(seats.dataset.seat === 'owner' ? 'employee' : 'owner'); }, 7000);
}

/* ---------- Company Brain: Ask Dex (/brain), answering over the sample company ---------- */
// [record icon, title, type word]
const ANSWERS = [
  {
    q: 'Show outstanding customer invoices',
    a: 'You have <b>₹4,82,000</b> outstanding across 5 invoices. The Delhi retailer’s is the oldest — 18 days past due.',
    figs: [['Billed', '₹12,40,000'], ['Outstanding', '₹4,82,000'], ['Received', '₹7,58,000']],
    src: [['k-receipt', 'INV-1042 · Delhi Retailer', 'Invoice'], ['k-receipt', 'INV-1039 · Mumbai Boutique', 'Invoice'], ['k-checksq', 'Task: Prepare revised quote for Delhi retailer', 'Task']], more: 5,
    next: ['Which of these are overdue?', 'Who owns follow-up on the Delhi retailer?']
  },
  {
    q: 'Who approved the cotton yarn order?',
    a: '<b>Nobody yet.</b> PO #221 for 2 tonnes of cotton yarn — ₹2,40,000 from Gujarat Cotton Mills — is waiting for your approval.',
    src: [['k-flow', 'PO #221 — Cotton yarn (2 tonnes)', 'Workflow'], ['k-scales', 'Push festive season stock and lock supplier rates', 'Decision'], ['k-checksq', 'Task: Confirm cotton supplier rates for Q3', 'Task']],
    next: ['What did Gujarat Cotton Mills charge last quarter?', 'Who raised PO #221?']
  },
  {
    q: 'What did we decide about festive stock?',
    a: 'You decided to <b>push festive season stock and lock supplier rates</b>. It created 2 tasks: Amit is confirming cotton rates, due in 3 days, and Priya’s revised quote for the Delhi retailer is a day late.',
    src: [['k-scales', 'Push festive season stock and lock supplier rates', 'Decision'], ['k-checksq', 'Task: Confirm cotton supplier rates for Q3', 'Task'], ['k-checksq', 'Task: Prepare revised quote for Delhi retailer', 'Task']],
    next: ['Is the Delhi quote done?', 'What discount did we offer?']
  },
  {
    q: 'Which employees have the most overdue tasks?',
    a: '<b>Priya Nair</b> has the only overdue task right now: the revised quote for the Delhi retailer, one day late. Everyone else is on time.',
    figs: [['Overdue', '1'], ['Due this week', '4'], ['Done on time', '86%']],
    src: [['k-checksq', 'Task: Prepare revised quote for Delhi retailer', 'Task'], ['k-user', 'Priya Nair', 'Person']],
    next: ['What is Priya working on?', 'Show tasks due this week']
  }
];
const FALLBACK = {
  a: 'This preview runs on a sample company. In your workspace, Dex answers from your own decisions, tasks, invoices and documents, and shows you which.',
  src: [], next: ANSWERS.slice(0, 2).map(x => x.q)
};

const brn = $('#brain-demo');
const askForm = $('#ask-form');
const askInput = $('#ask-input');
const answer = $('#answer');
const readArea = $('#brn-read');
const chips = $$('#ask-chips button');
const mic = $('.ask-mic');
let askTimer;

const pickAnswer = (q) => {
  const t = q.toLowerCase();
  const hit = ANSWERS.find(x => x.q.toLowerCase() === t);
  if (hit) return hit;
  if (/invoice|outstanding|owe|receiv/.test(t)) return ANSWERS[0];
  if (/yarn|po|purchase|approv/.test(t)) return ANSWERS[1];
  if (/festive|decid|stock|quote/.test(t)) return ANSWERS[2];
  if (/overdue|late|employee/.test(t)) return ANSWERS[3];
  return FALLBACK;
};
const mark = () => `<p class="brn-mark"><i>${ic('i-spark', 1)}</i>Dex</p>`;

const renderAnswer = (q) => {
  clearTimeout(askTimer);
  const d = pickAnswer(q);
  brn.classList.add('has-thread');
  answer.innerHTML = `<p class="brn-you brn-in"></p><div class="brn-in">${mark()}<p class="brn-think">Reading your records</p></div>`;
  answer.firstChild.textContent = q;
  readArea.scrollTop = 0;
  askTimer = setTimeout(() => {
    const figs = d.figs ? `<div class="brn-box brn-figs">${d.figs.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>` : '';
    const recs = d.src.length ? `<section class="brn-box"><p class="brn-rec-h">From your records<span>${d.more || d.src.length}</span></p>${
      d.src.map(([i, t, k]) => `<div class="brn-rec"><i>${ic(i)}</i><span><b>${esc(t)}</b><small>${k}</small></span>${ic('i-chev-r')}</div>`).join('')}${
      d.more ? `<p class="brn-more">Show all ${d.more} records ${ic('i-chev-d')}</p>` : ''}</section>` : '';
    const acts = `<div class="brn-acts"><span>${ic('k-copy')}Copy</span><span>${ic('k-reload')}Ask again</span><span>${ic('k-mark')}Save to Company Brain</span><span>${ic('k-pin')}Pin to task</span></div>`;
    const next = `<div class="brn-next"><p>Ask next</p><div>${d.next.map(n => `<button type="button">${esc(n)}<i>${ic('k-up')}</i></button>`).join('')}</div></div>`;
    answer.lastChild.innerHTML = `${mark()}<div style="display:grid;gap:14px"><p class="brn-prose">${d.a}</p>${figs}${recs}${acts}${next}</div>`;
    $$('.brn-next button', answer).forEach(b => b.addEventListener('click', () => ask(b.textContent)));
  }, reduceMotion ? 0 : 1100);
};

const syncDisc = () => askForm.classList.toggle('has-text', !!askInput.value.trim());
const ask = (q) => {
  if (!q.trim()) return;
  askInput.value = '';
  syncDisc();
  renderAnswer(q.trim());
};
askInput.addEventListener('input', syncDisc);
askForm.addEventListener('submit', (e) => { e.preventDefault(); ask(askInput.value); });
chips.forEach(ch => ch.addEventListener('click', () => ask(ANSWERS[+ch.dataset.q].q)));

const typeInto = (q, done) => {
  if (reduceMotion) { askInput.value = q; syncDisc(); done(); return; }
  askInput.value = '';
  let i = 0;
  const tick = () => {
    askInput.value = q.slice(0, ++i);
    syncDisc();
    if (i < q.length) setTimeout(tick, 28); else setTimeout(done, 250);
  };
  tick();
};

mic.addEventListener('click', () => {
  if (askInput.value.trim()) { ask(askInput.value); return; }
  mic.classList.add('is-listening');
  askInput.placeholder = 'Listening…';
  setTimeout(() => {
    mic.classList.remove('is-listening');
    askInput.placeholder = 'Ask about your company';
    typeInto(ANSWERS[1].q, () => ask(ANSWERS[1].q));
  }, reduceMotion ? 0 : 1300);
});

$('#demo-focus').addEventListener('click', () => {
  brn.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  setTimeout(() => askInput.focus({ preventScroll: true }), 500);
});
$('#demo-play').addEventListener('click', () => {
  brn.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  setTimeout(() => typeInto(ANSWERS[0].q, () => ask(ANSWERS[0].q)), 500);
});

/* ---------- role scenarios ---------- */
const SCENES = [
  { role: 'Founder / CEO', img: 'icp-founder.jpg', name: 'The founder',
    text: 'You say it once, in the car. By the time you reach the office the task has an owner, a due date and a reminder set for Friday. It only comes back to you if it needs you.' },
  { role: 'Family business owner', img: 'icp-family.jpg', name: 'The family business',
    text: 'Finance, inventory and dispatch run on their own loop. Payments are chased, stock is watched, and tomorrow’s dispatch waits for your approval before 9am.' },
  { role: 'Team member / new joiner', img: 'icp-ops.jpg', name: 'The team',
    text: 'You open one list with only what is yours, each task broken into clear steps. Stuck? Ask Dex how it was done last time, instead of waiting for a manager.' },
  { role: 'Finance / accounts', img: 'icp-finance.jpg', name: 'The finance desk',
    text: 'Ask what you owed Gupta Traders last month and get the answer in seconds, with the original bill and the approval trail attached.' }
];
const scCard = $('#sc-card');
if (scCard) {
const scTabs = $$('.scene-tabs [role="tab"]');
const scBar = $('#sc-bar');
let scIndex = 0;
let scTimer = null;
let scPaused = false;
const renderScene = (i) => {
  scIndex = (i + SCENES.length) % SCENES.length;
  const d = SCENES[scIndex];
  $('#sc-text').textContent = d.text;
  $('#sc-name').textContent = d.name;
  $('#sc-role').textContent = d.role;
  $('#sc-img').src = `assets/img/${d.img}`;
  $$('.scene-text, .scene-img', scCard).forEach(el => { el.classList.remove('fade-swap'); void el.offsetWidth; el.classList.add('fade-swap'); });
  scTabs.forEach((t, j) => t.setAttribute('aria-selected', String(j === scIndex)));
  scBar.classList.remove('is-run'); void scBar.offsetWidth;
  if (!reduceMotion && !scPaused) scBar.classList.add('is-run');
};
const startScenes = () => {
  clearInterval(scTimer);
  if (reduceMotion || scPaused) return;
  scTimer = setInterval(() => renderScene(scIndex + 1), 6000);
};
scTabs.forEach((t, i) => t.addEventListener('click', () => { renderScene(i); startScenes(); }));
$('#sc-prev').addEventListener('click', () => { renderScene(scIndex - 1); startScenes(); });
$('#sc-next').addEventListener('click', () => { renderScene(scIndex + 1); startScenes(); });
scCard.addEventListener('mouseenter', () => { scPaused = true; clearInterval(scTimer); scBar.classList.remove('is-run'); });
scCard.addEventListener('mouseleave', () => { scPaused = false; renderScene(scIndex); startScenes(); });
renderScene(0);
startScenes();
}

/* ---------- FAQ: one open at a time ---------- */
$$('.qa').forEach(d => d.addEventListener('toggle', () => {
  if (d.open) $$('.qa').forEach(o => { if (o !== d) o.open = false; });
}));

/* ---------- modals ---------- */
let lastFocus = null;
let openModal = null;
const focusables = (root) => $$('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])', root);
const showModal = (id) => {
  const m = $(`#modal-${id}`);
  if (!m) return;
  lastFocus = document.activeElement;
  m.hidden = false;
  openModal = m;
  document.body.style.overflow = 'hidden';
  setMenu(false);
  const first = $('.modal-x', m);
  setTimeout(() => first.focus(), 30);
};
const hideModal = () => {
  if (!openModal) return;
  openModal.hidden = true;
  openModal = null;
  document.body.style.overflow = '';
  if (lastFocus) lastFocus.focus();
};
$$('[data-open]').forEach(b => b.addEventListener('click', () => showModal(b.dataset.open)));
$$('[data-close]').forEach(b => b.addEventListener('click', hideModal));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { hideModal(); setMenu(false); return; }
  if (e.key !== 'Tab' || !openModal) return;
  const f = focusables(openModal);
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

/* ---------- reveal on scroll ---------- */
const reveals = $$('.reveal');
if ('IntersectionObserver' in window && !reduceMotion) {
  const vh = window.innerHeight;
  let ioAlive = false;
  const io = new IntersectionObserver(es => {
    ioAlive = true;
    es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('pre'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  reveals.forEach(el => {
    if (el.getBoundingClientRect().top > vh * .92) { el.classList.add('pre'); io.observe(el); }
  });
  // A throttled observer (background tab, headless preview) must never leave content hidden.
  setTimeout(() => { if (!ioAlive) reveals.forEach(el => el.classList.remove('pre')); }, 2500);
}

$('#year').textContent = new Date().getFullYear();

/* ---------- Business DNA: the graph draws itself once, when it is seen ---------- */
const dnaStage = $('#dna-stage');
if (dnaStage) {
  if (reduceMotion || !('IntersectionObserver' in window)) dnaStage.classList.add('is-on');
  else {
    const dnaIO = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { dnaStage.classList.add('is-on'); dnaIO.disconnect(); }
    }, { threshold: 0.45 });
    dnaIO.observe(dnaStage);
  }
}
