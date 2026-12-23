/* ==========================================================================
   Claude × Zoho Books demo animations, from the design team's animation assets (one per idea in the
   home "See what you can do" modal). A question is typed into Claude, Claude thinks and reads the
   books, then answers: either in an artifact panel beside the chat (dashboard, overdue reminders) or
   in a card inside the thread (every other scene). Drawn on a 572 × 318 canvas and scaled to the
   slot width. Styles live in app/styles/mcp-claude-demo.scss.

   createClaudeDemo(media, { scene, serviceName, label }) → { start(), stop(), destroy() }
   ========================================================================== */

const SLOW = 1 / 0.75; /* whole animation plays at 0.75x */
const CANVAS_WIDTH = 572;
const CANVAS_HEIGHT = 318;
const SIGN_OFF = 'Warm regards, Aaron Brown · Saffron Table';
const inr = (n) => `₹${new Intl.NumberFormat('en-IN').format(Math.round(n))}`;
const usd = (n) => `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;
const escapeHtml = (text) => String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' })[ch]);
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const pct = (part, whole) => `${(part / whole * 100).toFixed(1)}%`;

/* ---- icons --------------------------------------------------------------- */
const BOOKS = '<svg viewBox="0 0 512 512" aria-hidden="true"><path d="M361 502.5H24.5c-8 0-14.4-6.5-14.4-14.4V365.8c0-26.7 17-50.5 42.2-59.2l373-128c29-10 48.6-37.3 48.6-68 0-39.6-32.3-71.9-71.9-71.9H39v238.1c0 8-6.5 14.4-14.4 14.4S10 284.9 10 276.9V24.3c0-8 6.5-14.4 14.4-14.4h377.5c55.6 0 100.8 45.2 100.8 100.8 0 43-27.3 81.3-68.1 95.3l-373 128a33.72 33.72 0 0 0-22.7 31.9v107.8H361c30.1 0 58.5-11.7 79.8-33a112 112 0 0 0 33-79.8c0-21.3-6-42.1-17.4-60.1a113.42 113.42 0 0 0-46.1-41.3 14.41 14.41 0 0 1-6.7-19.3c3.5-7.2 12.1-10.2 19.3-6.7 23.8 11.5 43.8 29.5 58 51.9 14.3 22.6 21.8 48.8 21.8 75.6 0 37.8-14.7 73.4-41.5 100.2A141.24 141.24 0 0 1 361 502.5z"></path><path d="M172.4 211.9c-31.8 0-57.7-25.9-57.7-57.7s25.9-57.7 57.7-57.7 57.7 25.9 57.7 57.7-25.9 57.7-57.7 57.7zm0-86.6c-15.9 0-28.9 13-28.9 28.9s13 28.9 28.9 28.9 28.9-13 28.9-28.9-13-28.9-28.9-28.9zM317.1 415.7c-31.8 0-57.7-25.9-57.7-57.7s25.9-57.7 57.7-57.7 57.7 25.9 57.7 57.7-25.8 57.7-57.7 57.7zm0-86.6c-15.9 0-28.9 13-28.9 28.9s13 28.9 28.9 28.9 28.9-13 28.9-28.9-12.9-28.9-28.9-28.9z"></path></svg>';
const I = {
  plus: '<svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>',
  tools: '<svg viewBox="0 0 16 16"><path d="M2.5 5h7M12.5 5h1M2.5 11h1M6.5 11h7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" fill="none"/><circle cx="11" cy="5" r="1.6" stroke="currentColor" stroke-width="1.3" fill="none"/><circle cx="5" cy="11" r="1.6" stroke="currentColor" stroke-width="1.3" fill="none"/></svg>',
  up: '<svg viewBox="0 0 16 16"><path d="M8 13V3.5M4 7.5 8 3.5l4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  check: '<svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  chev: '<svg viewBox="0 0 16 16"><path d="m6 3.5 4.5 4.5L6 12.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  doc: '<svg viewBox="0 0 16 16"><rect x="2.5" y="2.5" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.3" fill="none"/><path d="M5 10.5V8M8 10.5V5.5M11 10.5V7" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>',
  mail: '<svg viewBox="0 0 16 16"><rect x="2" y="3.5" width="12" height="9" rx="1.8" stroke="currentColor" stroke-width="1.3" fill="none"/><path d="m2.8 4.6 5.2 4 5.2-4" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" fill="none"/></svg>',
  copy: '<svg viewBox="0 0 16 16"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6" stroke="currentColor" stroke-width="1.3" fill="none"/><path d="M10.5 3.5V3A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" stroke="currentColor" stroke-width="1.3" fill="none"/></svg>',
  code: '<svg viewBox="0 0 16 16"><path d="M6 4.5 2.5 8 6 11.5M10 4.5 13.5 8 10 11.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>',
  eye: '<svg viewBox="0 0 16 16"><path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z" stroke="currentColor" stroke-width="1.3" fill="none"/><circle cx="8" cy="8" r="2" fill="currentColor"/></svg>',
  link: '<svg viewBox="0 0 16 16"><path d="M7 9a2.5 2.5 0 0 0 3.5 0l2-2A2.5 2.5 0 0 0 9 3.5l-.7.7M9 7a2.5 2.5 0 0 0-3.5 0l-2 2A2.5 2.5 0 0 0 7 12.5l.7-.7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>',
  cursor: '<svg viewBox="0 0 15 21"><path d="M1.2 1.2v15.6l4-3.9 2.6 6.2 2.7-1.1-2.6-6.1h5.6Z" fill="#111" stroke="#fff" stroke-width="1.3" stroke-linejoin="round"/></svg>'
};

/* Claude spark: the official mark. The live (thinking) version slices the same outline into one wedge
   per ray so each ray can ease in and out on its own, the way Claude's loader does; at rest it is
   pixel-identical to the logo. Clip ids are prefixed per stage so two stages never share them. */
const LOGO = 'm4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0182 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z';
const RAY_ANGLES = [-178.7, -145.9, -115.5, -79.9, -48.9, -9, 13.5, 41.8, 57.4, 93, 123.7, 146.7];
const HUB = [11.7, 12.1];
const CORE = 3.2;
const polarPoint = (a, r) => `${(HUB[0] + r * Math.cos(a * Math.PI / 180)).toFixed(3)},${(HUB[1] + r * Math.sin(a * Math.PI / 180)).toFixed(3)}`;
const sparkDefs = (x) => `<defs><clipPath id="${x}core"><circle cx="${HUB[0]}" cy="${HUB[1]}" r="${CORE + 0.15}"/></clipPath>${
  RAY_ANGLES.map((a, i) => {
    let prev = RAY_ANGLES[(i + 11) % 12];
    let next = RAY_ANGLES[(i + 1) % 12];
    let s = (a + (prev > a ? prev - 360 : prev)) / 2;
    let e = (a + (next < a ? next + 360 : next)) / 2;
    return `<clipPath id="${x}w${i}"><polygon points="${[polarPoint(s, CORE), polarPoint(a, CORE - 0.2), polarPoint(e, CORE), polarPoint(e, 20), polarPoint(a, 20), polarPoint(s, 20)].join(' ')}"/></clipPath>`;
  }).join('')}</defs>`;
const spark = (live, x) => live
  ? `<svg class="cl-spark is-live" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${sparkDefs(x)}<path d="${LOGO}" clip-path="url(#${x}core)"/><circle cx="${HUB[0]}" cy="${HUB[1]}" r="2.7"/>${
    RAY_ANGLES.map((a, i) => `<g class="ray" data-a="${a}"><path d="${LOGO}" clip-path="url(#${x}w${i})"/></g>`).join('')}</svg>`
  : `<svg class="cl-spark" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="${LOGO}"/></svg>`;

const words = (text) => text.split(' ').map((word) => `<span class="w">${word} </span>`).join('');

/* ==========================================================================
   Scenes. Each one gives the prompt, the tools Claude calls and its reply, then either an artifact
   panel (`panel`, `title`, `cardIcon`) or an answer card in the thread (`inline`, `answer`, `settle`).
   refs/reset/final/build/explore drive the scene's own part of the timeline.
   ========================================================================== */

/* ---- 1 · build the dashboard you need (artifact panel) ------------------- */
const SALES = [['M', 38420], ['T', 41150], ['W', 36980], ['T', 44700], ['F', 56310], ['S', 68420], ['S', 56880]];
const SALES_MAX = 68420;
const DAYNAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const KPIS = [
  { k: 'This week’s sales', v: 342860, s: '<span class="cl-up">▲ 8.4%</span> vs last week' },
  { k: 'Unpaid over 30 days', v: 86450, s: '<i class="cl-dot cl-dot-warn"></i><span class="cl-warn">5 invoices</span>' },
  { k: 'Cash on hand', v: 518240, s: 'Across 3 accounts' }
];
const OVERDUE = [
  ['Kavya Caterers', 'INV-00482', 32500, 52, ''],
  ['Brightline Offices', 'INV-00471', 24800, 41, ''],
  ['Meera & Arun wedding', 'INV-00466', 18650, 34, 'm']
];

const dashboardScene = () => ({
  prompt: 'Build me a live dashboard with this week’s sales, invoices unpaid for over 30 days, and cash on hand. Keep it updated so my team always sees the latest numbers.',
  reply: 'Here’s a dashboard for Saffron Table with just the three things you asked for. Hover a day to see its sales, or publish it to share a link.',
  tools: ['sales this week', 'invoices overdue 30+ days', 'bank and cash balances'],
  title: 'Saffron Table dashboard',
  cardIcon: I.doc,
  panel: () => `
    <div class="cl-dh cl-in"><h4>Saffron Table</h4><span>This week · 17–23 Nov</span></div>
    <div class="cl-kpis">${KPIS.map((k) => `<div class="cl-kpi cl-in"><div class="k">${k.k}</div><div class="v" data-v="${k.v}">${inr(0)}</div><div class="s">${k.s}</div></div>`).join('')}</div>
    <div class="cl-row2">
      <div class="cl-cardx cl-in"><div class="cl-ct">Daily sales <span>Mon–Sun</span></div>
        <div class="cl-chart">${SALES.map(([d, v], i) => `<div class="cl-bar${v === SALES_MAX ? ' is-max' : ''}"><u><i style="--h:${pct(v, SALES_MAX)};transition-delay:${i * 60}ms"></i></u><b>${d}</b></div>`).join('')}<div class="cl-tip"></div></div>
      </div>
      <div class="cl-cardx cl-in"><div class="cl-ct">Unpaid over 30 days <span>by age</span></div>
        <div class="cl-list">${OVERDUE.map(([n, s, a, d, c]) => `<div class="cl-li cl-in"><div class="n"><b>${n}</b><span>${s}</span></div><div class="r"><div class="a">${inr(a)}</div><span class="cl-age ${c}">${d} days</span></div></div>`).join('')}</div>
        <div class="cl-more cl-in">+ 2 more · ${inr(10500)}</div>
      </div>
    </div>
    <div class="cl-toast">${I.link}Link copied <span>· anyone with it can view</span></div>`,
  refs: ($, $$) => ({
    ins: $$('.cl-dash > .cl-in, .cl-kpi, .cl-row2 > .cl-cardx'),
    kv: $$('.cl-kpi .v'),
    chart: $('.cl-chart'),
    bars: $$('.cl-bar'),
    tip: $('.cl-tip'),
    lis: $$('.cl-li, .cl-more'),
    pub: $('.cl-pub'),
    toast: $('.cl-toast')
  }),
  reset(r) {
    r.ins.forEach((n) => n.classList.remove('is-on'));
    r.lis.forEach((n) => n.classList.remove('is-on'));
    r.kv.forEach((n) => n.textContent = inr(0));
    r.chart.className = 'cl-chart';
    r.bars.forEach((b) => b.classList.remove('is-hot'));
    r.tip.classList.remove('is-on');
    r.pub.className = 'cl-pub';
    r.toast.classList.remove('is-on');
  },
  final(r) {
    r.ins.forEach((n) => n.classList.add('is-on'));
    r.lis.forEach((n) => n.classList.add('is-on'));
    r.kv.forEach((n) => n.textContent = inr(+n.dataset.v));
    r.chart.classList.add('is-on');
  },
  build(r, c) {
    r.ins.forEach((n, i) => c.later(() => n.classList.add('is-on'), i * 85));
    r.kv.forEach((n, i) => c.later(() => c.countUp(n, +n.dataset.v, 850).catch(() => {}), 90 + i * 85));
    c.later(() => r.chart.classList.add('is-on'), 480);
    r.lis.forEach((n, i) => c.later(() => n.classList.add('is-on'), 560 + i * 80));
  },
  async explore(r, c) {
    let sat = r.bars.at(5);
    /* measure the bar's final height from its (untransformed) track, not the growing bar */
    let tr = sat.querySelector('u').getBoundingClientRect();
    let cr = r.chart.getBoundingClientRect();
    let ar = c.app.getBoundingClientRect();
    let hFrac = parseFloat(sat.querySelector('i').style.getPropertyValue('--h')) / 100;
    let barTop = tr.bottom - tr.height * hFrac;
    await c.moveCursor({ x: (tr.left + tr.width * 0.55 - ar.left) / c.scale(), y: (barTop + tr.height * hFrac * 0.35 - ar.top) / c.scale() }, 620, 0.1);
    r.tip.style.left = `${(tr.left + tr.width / 2 - cr.left) / c.scale()}px`;
    r.tip.style.top = `${(barTop - cr.top) / c.scale()}px`;
    r.tip.innerHTML = `${DAYNAMES.at(5)} <span>·</span> ${inr(SALES.at(5).at(1))}`;
    r.chart.classList.add('is-hover');
    sat.classList.add('is-hot');
    r.tip.classList.add('is-on');
    await c.at(c.vnow() + 700);
    r.chart.classList.remove('is-hover');
    sat.classList.remove('is-hot');
    r.tip.classList.remove('is-on');
    await c.moveCursor(c.pos(r.pub, 0.5, 0.6), 560, -0.15);
    let t = c.vnow();
    await c.at(t + 90);
    await c.press(r.pub, t + 220);
    r.pub.classList.add('is-done');
    r.toast.classList.add('is-on');
  }
});

/* ---- 2 · ask anything about your books (inline) -------------------------- */
const AX_ROWS = [['Rent', 180000], ['Salaries', 142000], ['Ingredients', 96500], ['Utilities', 48200]];
const AX_TOP = 180000;
const AX_TOTAL = 562500;

const askScene = () => ({
  prompt: 'What were my biggest expenses last quarter?',
  reply: 'Rent was your biggest expense at ₹1,80,000: 32% of your total spend and 5% more than the quarter before.',
  tools: ['expenses by category, Jul–Sep', 'expenses by category, Apr–Jun'],
  inline: true,
  settle: 1750,
  answer: () => `
    <div class="cl-ah"><b>Top expenses <span>· Jul–Sep 2026</span></b><span>Total <em class="ax-tot">${inr(0)}</em></span></div>
    <div class="ax-rows">${AX_ROWS.map(([n, v], i) => `<div class="ax-row${i === 0 ? ' top' : ''}"><span class="n">${n}</span><span class="ax-trk"><i style="--w:${pct(v, AX_TOP)}"></i></span><span class="a" data-v="${v}">${inr(0)}</span><span class="p">${Math.round(v / AX_TOTAL * 100)}%</span></div>`).join('')}</div>
    <div class="ax-more">+ 6 more categories · ${inr(95800)}</div>
    <div class="cl-tip"></div>`,
  refs: ($, $$) => ({
    head: $('.cl-ah'),
    tot: $('.ax-tot'),
    list: $('.ax-rows'),
    rows: $$('.ax-row'),
    amts: $$('.ax-row .a'),
    more: $('.ax-more'),
    tip: $('.cl-ans .cl-tip'),
    card: $('.cl-ans')
  }),
  reset(r) {
    [r.head, r.more, ...r.rows].forEach((n) => n.classList.remove('is-on', 'is-hot'));
    r.list.classList.remove('is-hover');
    r.tip.classList.remove('is-on');
    r.tot.textContent = inr(0);
    r.amts.forEach((n) => n.textContent = inr(0));
  },
  final(r) {
    [r.head, r.more, ...r.rows].forEach((n) => n.classList.add('is-on'));
    r.tot.textContent = inr(AX_TOTAL);
    r.amts.forEach((n) => n.textContent = inr(+n.dataset.v));
  },
  build(r, c) {
    r.head.classList.add('is-on');
    c.later(() => c.countUp(r.tot, AX_TOTAL, 900).catch(() => {}), 60);
    r.rows.forEach((n, i) => c.later(() => {
      n.classList.add('is-on');
      c.countUp(r.amts.at(i), +r.amts.at(i).dataset.v, 800).catch(() => {});
    }, 160 + i * 110));
    c.later(() => r.more.classList.add('is-on'), 160 + 4 * 110 + 120);
  },
  async explore(r, c) {
    let rent = r.rows.at(0);
    let trk = rent.querySelector('.ax-trk');
    await c.at(c.vnow() + 200);
    let p = c.pos(trk, 0.6, 0.5);
    await c.moveCursor({ x: p.x, y: p.y - 1 }, 680, 0.1);
    /* the tooltip sits just above the bar, centred on the cursor */
    let k = c.scale();
    let tb = trk.getBoundingClientRect();
    let cb = r.card.getBoundingClientRect();
    r.tip.style.left = `${(tb.left + tb.width * 0.6 - cb.left) / k}px`;
    r.tip.style.top = `${(tb.top - cb.top) / k - 2}px`;
    r.tip.innerHTML = `▲ 5% vs Apr–Jun <span>· ${inr(171400)}</span>`;
    r.list.classList.add('is-hover');
    rent.classList.add('is-hot');
    r.tip.classList.add('is-on');
    await c.at(c.vnow() + 1500);
    r.list.classList.remove('is-hover');
    rent.classList.remove('is-hot');
    r.tip.classList.remove('is-on');
    await c.moveCursor({ x: p.x + 46, y: p.y + 58 }, 620, -0.1);
  }
});

/* ---- 3 · create transactions (invoice for review, approve, saved as a draft) */
const transactionScene = (books) => ({
  prompt: 'Create an invoice for Acme Traders for 20 units of printer paper at $25 each, due in 15 days.',
  reply: `I’ve prepared the invoice for your review. Approve it and I’ll save it in ${books} as a draft.`,
  tools: ['find customer Acme Traders', 'look up item Printer paper'],
  toolSum: `Checked the customer and item in ${books}`,
  inline: true,
  settle: 1650,
  answer: () => `
    <div class="tx-head tx-in"><span class="tx-ic">${I.doc}</span><b>Invoice</b><span class="tx-badge"><span class="a">For review</span><span class="b">${I.check}Saved as draft</span></span></div>
    <div class="tx-grid">
      <div class="tx-f tx-in"><span>Customer</span><b>Acme Traders</b></div>
      <div class="tx-f tx-in"><span>Invoice date</span><b>25 Nov 2026</b></div>
      <div class="tx-f tx-in"><span>Due date</span><b>10 Dec 2026 <i>· Net 15</i></b></div>
    </div>
    <div class="tx-tbl">
      <div class="tx-th tx-in"><span>Item</span><span>Qty</span><span>Rate</span><span>Amount</span></div>
      <div class="tx-tr tx-in"><span><b>Printer paper</b></span><span>20</span><span>${usd(25)}</span><span class="tx-la">${usd(500)}</span></div>
    </div>
    <div class="tx-foot tx-in">
      <div class="tx-total">Total <b class="tx-amt">${usd(0)}</b></div>
      <div class="tx-act"><span class="tx-btn o">Edit</span><span class="tx-btn p"><span class="a">Approve &amp; save</span><span class="s"><i></i>Saving</span></span></div>
      <div class="tx-ok"><span class="tx-okic">${I.check}</span><span>Saved in ${books} as a draft <i>·</i> <b>INV-00514</b></span><span class="tx-open">Open ${I.chev}</span></div>
    </div>`,
  refs: ($, $$) => ({
    card: $('.cl-ans'),
    ins: $$('.tx-in'),
    amt: $('.tx-amt'),
    foot: $('.tx-foot'),
    btn: $('.tx-btn.p')
  }),
  reset(r) {
    r.ins.forEach((n) => n.classList.remove('is-on'));
    r.card.classList.remove('is-saved');
    r.foot.classList.remove('is-saved');
    r.btn.classList.remove('is-busy', 'is-press');
    r.amt.textContent = usd(0);
  },
  final(r) {
    r.ins.forEach((n) => n.classList.add('is-on'));
    r.amt.textContent = usd(500);
  },
  build(r, c) {
    /* the fields fill in one after another, like Claude writing the draft */
    r.ins.forEach((n, i) => c.later(() => n.classList.add('is-on'), i * 120));
    c.later(() => c.countUp(r.amt, 500, 700, usd).catch(() => {}), (r.ins.length - 1) * 120 + 80);
  },
  async explore(r, c) {
    await c.at(c.vnow() + 380);
    await c.moveCursor(c.pos(r.btn, 0.5, 0.62), 760, 0.12);
    let t = c.vnow();
    await c.at(t + 110);
    await c.press(r.btn, t + 250);
    r.btn.classList.add('is-busy');
    await c.at(t + 900);
    r.card.classList.add('is-saved');
    r.foot.classList.add('is-saved');
    await c.at(c.vnow() + 420);
    let p = c.pos(r.btn);
    await c.moveCursor({ x: p.x + 34, y: p.y + 46 }, 600, -0.1);
  }
});

/* ---- 4 · chase overdue invoices (reminders panel) ------------------------ */
const OD_ROWS = [
  { n: 'Sharma Foods', a: 18400, d: 42, inv: 'INV-00447', due: '14 Oct' },
  { n: 'Blue Leaf Café', a: 12600, d: 35, inv: 'INV-00452', due: '21 Oct' },
  { n: 'Urban Bakes', a: 7200, d: 31, inv: 'INV-00458', due: '25 Oct' }
];
const OD_TOTAL = 38200;
const OD_DRAFTS = [
  {
    to: 'accounts@sharmafoods.in',
    subj: 'Friendly reminder: INV-00447 for ₹18,400',
    body: ['Hi Sharma Foods team,', 'I hope all is well. Invoice INV-00447 for ₹18,400 was due on 14 October and is now 42 days overdue.', 'Could you let me know when we can expect payment? I’m happy to resend the invoice if that helps.', SIGN_OFF]
  },
  {
    to: 'hello@blueleafcafe.in',
    subj: 'Gentle nudge on INV-00452',
    body: ['Hi Blue Leaf team,', 'Thank you for your continued orders. Invoice INV-00452 for ₹12,600 was due on 21 October and is still open.', 'Would you be able to settle it this week? Do tell me if anything needs a second look.', SIGN_OFF]
  }
];

const overdueScene = () => ({
  prompt: 'Who has owed me money for more than 30 days? Draft a polite reminder for each customer.',
  reply: 'Three customers have owed you money for more than 30 days, ₹38,200 in total. I’ve drafted a polite reminder for each; review them and send when you’re ready.',
  tools: ['invoices overdue 30+ days', 'customer contacts'],
  title: 'Overdue reminders',
  cardIcon: I.mail,
  panel: () => `
    <div class="cl-dh cl-in"><h4>Overdue 30+ days</h4><span><b class="cl-tot">${inr(0)}</b> · 3 customers</span></div>
    <div class="cl-rm">
      <div class="cl-cardx cl-dl od-dl cl-in"><div class="cl-ct">Oldest first</div>
        ${OD_ROWS.map((d, i) => `<div class="cl-dr${i === 0 ? ' is-sel' : ''}"><span class="k">${i + 1}</span><span class="nm"><b>${d.n}</b><span><em>${inr(d.a)}</em><i class="cl-age ${d.d >= 40 ? '' : 'm'}">${d.d} days</i></span><small>${d.inv} · due ${d.due}</small></span></div>`).join('')}
        <div class="od-note">${I.check}Drafts only. Nothing is sent.</div>
      </div>
      <div class="cl-cardx cl-dft cl-in">
        <div class="cl-dft-top"><span class="cl-dft-n">Draft <b>1</b> of 3</span><span class="cl-dft-ns">Not sent</span></div>
        <div class="cl-dft-to">To <span></span></div>
        <div class="cl-dft-s"></div>
        <div class="cl-dft-b"></div>
        <div class="cl-dft-f"><span class="cl-cpy"><span class="a">${I.copy}Copy draft</span><span class="b">${I.check}Copied</span></span><span class="cl-dft-hint">You review and send it</span></div>
      </div>
    </div>
    <div class="cl-toast">${I.check}Draft copied <span>· nothing has been sent</span></div>`,
  refs: ($, $$) => ({
    ins: $$('.cl-dash > .cl-in, .cl-rm > .cl-cardx'),
    rows: $$('.cl-dr'),
    note: $('.od-note'),
    tot: $('.cl-tot'),
    dft: $('.cl-dft'),
    num: $('.cl-dft-n b'),
    to: $('.cl-dft-to span'),
    subj: $('.cl-dft-s'),
    body: $('.cl-dft-b'),
    cpy: $('.cl-cpy'),
    toast: $('.cl-toast')
  }),
  draft(r, i, shown) {
    let d = OD_DRAFTS.at(i);
    r.num.textContent = i + 1;
    r.to.textContent = d.to;
    r.subj.textContent = d.subj;
    r.body.innerHTML = d.body.map((p) => `<p>${words(p)}</p>`).join('');
    let w = [...r.body.querySelectorAll('.w')];
    if (shown) {
      w.forEach((n) => n.classList.add('is-on'));
    }
    return w;
  },
  select(r, i) {
    r.rows.forEach((n, k) => n.classList.toggle('is-sel', k === i));
  },
  async stream(c, w, step) {
    let from = c.vnow();
    for (let i = 0; i < w.length; i++) {
      w.at(i).classList.add('is-on');
      await c.at(from + (i + 1) * step);
    }
  },
  reset(r) {
    r.ins.forEach((n) => n.classList.remove('is-on'));
    r.rows.forEach((n) => n.classList.remove('is-on', 'is-press'));
    r.note.classList.remove('is-on');
    this.select(r, 0);
    this.draft(r, 0, false);
    r.dft.classList.remove('is-swap');
    r.tot.textContent = inr(0);
    r.cpy.className = 'cl-cpy';
    r.toast.classList.remove('is-on');
  },
  final(r) {
    r.ins.forEach((n) => n.classList.add('is-on'));
    r.rows.forEach((n) => n.classList.add('is-on'));
    r.note.classList.add('is-on');
    this.draft(r, 0, true);
    r.tot.textContent = inr(OD_TOTAL);
  },
  build(r, c) {
    r.ins.forEach((n, i) => c.later(() => n.classList.add('is-on'), i * 90));
    c.later(() => c.countUp(r.tot, OD_TOTAL, 850).catch(() => {}), 80);
    r.rows.forEach((n, i) => c.later(() => n.classList.add('is-on'), 220 + i * 95));
    c.later(() => r.note.classList.add('is-on'), 220 + 3 * 95 + 120);
    let w = this.draft(r, 0, false);
    c.later(() => this.stream(c, w, 16).catch(() => {}), 560);
  },
  async explore(r, c) {
    await c.at(c.vnow() + 250);
    await c.moveCursor(c.pos(r.rows.at(1), 0.42, 0.45), 680, 0.1);
    let t = c.vnow();
    await c.press(r.rows.at(1), t + 130);
    this.select(r, 1);
    r.dft.classList.add('is-swap');
    await c.at(t + 360);
    let w = this.draft(r, 1, false);
    r.dft.classList.remove('is-swap');
    await this.stream(c, w, 14);
    await c.at(c.vnow() + 380);
    await c.moveCursor(c.pos(r.cpy, 0.45, 0.6), 560, -0.12);
    let t2 = c.vnow();
    await c.at(t2 + 90);
    await c.press(r.cpy, t2 + 220);
    r.cpy.classList.add('is-done');
    r.toast.classList.add('is-on');
  }
});

/* ---- 5 · understand your cash flow (inline 30-day balance line) ---------- */
const CF_BAL = [518240, 521400, 527100, 524300, 531600, 538200, 535100, 542700, 549300, 546200, 552800, 560400, 557100, 564900,
  571200, 568300, 575800, 583100, 580400, 589200, 596000, 593100, 604300, 548600, 461800, 478400, 497200, 515600, 540100, 563240];
const CF_W = 398;
const CF_H = 56;
const CF_MIN = 440000;
const CF_MAX = 625000;
const CF_DIP = 24;
const cfX = (i) => +(i / (CF_BAL.length - 1) * CF_W).toFixed(1);
const cfY = (v) => +(5 + (CF_MAX - v) / (CF_MAX - CF_MIN) * (CF_H - 10)).toFixed(1);
const cfLeft = (i) => `${(cfX(i) / CF_W * 100).toFixed(2)}%`;
const CF_LINE = CF_BAL.map((v, i) => `${i ? 'L' : 'M'}${cfX(i)} ${cfY(v)}`).join(' ');

const cashflowScene = (books, x) => ({
  prompt: 'What will my cash flow look like over the next 30 days?',
  reply: 'You should stay positive this month, with a dip around the 20th when rent and salaries go out.',
  tools: ['bank balances', 'invoices due in the next 30 days', 'upcoming bills', 'recurring transactions'],
  inline: true,
  settle: 2450,
  answer: () => `
    <div class="cl-ah cf-in"><b>Cash flow <span>· next 30 days</span></b><span>26 Nov – 25 Dec</span></div>
    <div class="cf-kpis">
      <div class="cf-k cf-in"><span>Money in</span><b data-v="340000">${inr(0)}</b></div>
      <div class="cf-k cf-in"><span>Money out</span><b data-v="295000">${inr(0)}</b></div>
      <div class="cf-k cf-in"><span>Net</span><b class="pos">+<i data-v="45000">${inr(0)}</i></b><em>Positive</em></div>
    </div>
    <div class="cf-chart cf-in">
      <svg viewBox="0 0 ${CF_W} ${CF_H}" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="${x}cf-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#408DFB" stop-opacity=".16"/><stop offset="1" stop-color="#408DFB" stop-opacity="0"/></linearGradient></defs>
        <line class="cf-base" x1="0" x2="${CF_W}" y1="${cfY(CF_BAL.at(0))}" y2="${cfY(CF_BAL.at(0))}"/>
        <path class="cf-area" d="${CF_LINE} L${CF_W} ${CF_H} L0 ${CF_H} Z" fill="url(#${x}cf-grad)"/>
        <path class="cf-line" d="${CF_LINE}" pathLength="1"/>
      </svg>
      <span class="cf-guide" style="left:${cfLeft(CF_DIP)}"></span>
      <span class="cf-dot" style="left:${cfLeft(CF_DIP)};top:${cfY(CF_BAL.at(CF_DIP))}px"></span>
      <span class="cf-end" style="top:${cfY(CF_BAL.at(-1))}px"></span>
      <div class="cl-tip"></div>
    </div>
    <div class="cf-x cf-in"><span style="left:0">26 Nov</span><span style="left:${cfLeft(9)}">5 Dec</span><span style="left:${cfLeft(CF_DIP)}">20 Dec</span><span style="left:100%">25 Dec</span></div>`,
  refs: ($, $$) => ({
    ins: $$('.cf-in'),
    vals: $$('.cf-k [data-v]'),
    chart: $('.cf-chart'),
    dot: $('.cf-dot'),
    tip: $('.cf-chart .cl-tip')
  }),
  reset(r) {
    r.ins.forEach((n) => n.classList.remove('is-on'));
    r.chart.classList.remove('is-drawn', 'is-dots', 'is-ends', 'is-hover');
    r.tip.classList.remove('is-on');
    r.vals.forEach((n) => n.textContent = inr(0));
  },
  final(r) {
    r.ins.forEach((n) => n.classList.add('is-on'));
    r.chart.classList.add('is-drawn', 'is-dots', 'is-ends');
    r.vals.forEach((n) => n.textContent = inr(+n.dataset.v));
  },
  build(r, c) {
    r.ins.forEach((n, i) => c.later(() => n.classList.add('is-on'), i * 95));
    r.vals.forEach((n, i) => c.later(() => c.countUp(n, +n.dataset.v, 850).catch(() => {}), 120 + i * 95));
    c.later(() => r.chart.classList.add('is-drawn'), 520);
    c.later(() => r.chart.classList.add('is-dots'), 520 + 1200);
    c.later(() => r.chart.classList.add('is-ends'), 520 + 1550);
  },
  async explore(r, c) {
    await c.at(c.vnow() + 200);
    let p = c.pos(r.dot);
    await c.moveCursor({ x: p.x, y: p.y }, 720, 0.12);
    let k = c.scale();
    let db = r.dot.getBoundingClientRect();
    let cb = r.chart.getBoundingClientRect();
    /* the tooltip sits to the left of the dip, clear of the line and the end marker */
    r.tip.style.left = `${(db.left - cb.left) / k}px`;
    r.tip.style.top = `${(db.top + db.height / 2 - cb.top) / k}px`;
    r.tip.innerHTML = `20 Dec · ${inr(CF_BAL.at(CF_DIP))} <span>· rent and salaries</span>`;
    r.chart.classList.add('is-hover');
    r.tip.classList.add('is-on');
    await c.at(c.vnow() + 1600);
    r.chart.classList.remove('is-hover');
    r.tip.classList.remove('is-on');
    await c.moveCursor({ x: p.x + 40, y: p.y + 56 }, 620, -0.1);
  }
});

/* ---- 6 · turn customer emails into quotes (email attached, draft quote for review) */
const QT_LINES = [
  { n: 'Office chair', q: 50, r: 120, src: '50 office chairs' },
  { n: 'Desk', q: 10, r: 350, src: '10 desks' }
];
const QT_TOTAL = QT_LINES.reduce((sum, l) => sum + l.q * l.r, 0);

const quoteScene = (books) => ({
  prompt: 'Here’s an email from Northwind Foods asking for 50 office chairs and 10 desks. Create a quote for them.',
  attach: { from: 'Northwind Foods', subject: 'Quote for office furniture' },
  reply: `Northwind Foods wants 50 office chairs and 10 desks. I’ve prepared a draft quote in ${books} for your review.`,
  tools: ['find customer Northwind Foods', 'look up items Office chair and Desk', 'create draft quote'],
  toolSum: `Prepared a draft quote in ${books}`,
  inline: true,
  settle: 1700,
  answer: () => `
    <div class="tx-head tx-in"><span class="tx-ic">${I.doc}</span><b>Quote <i class="qt-no">QT-00128</i></b><span class="tx-badge"><span class="a">Draft</span></span></div>
    <div class="tx-grid">
      <div class="tx-f tx-in"><span>Customer</span><b>Northwind Foods</b></div>
      <div class="tx-f tx-in"><span>Quote date</span><b>25 Nov 2026</b></div>
      <div class="tx-f tx-in"><span>Expiry date</span><b>25 Dec 2026</b></div>
    </div>
    <div class="tx-tbl qt-tbl">
      <div class="tx-th tx-in"><span>Item</span><span>Qty</span><span>Rate</span><span>Amount</span></div>
      ${QT_LINES.map((l) => `<div class="tx-tr tx-in qt-row"><span><b>${l.n}</b><em class="qt-src">${I.mail}From email · “${l.src}”</em></span><span>${l.q}</span><span>${usd(l.r)}</span><span class="tx-la">${usd(l.q * l.r)}</span></div>`).join('')}
    </div>
    <div class="tx-foot tx-in">
      <div class="tx-total">Total <b class="tx-amt">${usd(0)}</b></div>
      <div class="tx-act"><span class="tx-btn o">Edit</span><span class="tx-btn p qt-review">Review quote</span></div>
    </div>`,
  refs: ($, $$) => ({
    ins: $$('.tx-in'),
    amt: $('.tx-amt'),
    tbl: $('.qt-tbl'),
    rows: $$('.qt-row'),
    btn: $('.qt-review')
  }),
  reset(r) {
    r.ins.forEach((n) => n.classList.remove('is-on'));
    r.rows.forEach((n) => n.classList.remove('is-hot'));
    r.tbl.classList.remove('is-hover');
    r.btn.classList.remove('is-press');
    r.amt.textContent = usd(0);
  },
  final(r) {
    r.ins.forEach((n) => n.classList.add('is-on'));
    r.amt.textContent = usd(QT_TOTAL);
  },
  build(r, c) {
    /* the quote fills in one part after another, like Claude writing it */
    r.ins.forEach((n, i) => c.later(() => n.classList.add('is-on'), i * 120));
    c.later(() => c.countUp(r.amt, QT_TOTAL, 700, usd).catch(() => {}), (r.ins.length - 1) * 120 + 80);
  },
  async explore(r, c) {
    /* each line is traced back to the part of the email it came from */
    await c.at(c.vnow() + 300);
    r.tbl.classList.add('is-hover');
    for (let row of r.rows) {
      await c.moveCursor(c.pos(row, 0.3, 0.5), 620, 0.1);
      r.rows.forEach((n) => n.classList.toggle('is-hot', n === row));
      await c.at(c.vnow() + 1100);
    }
    r.tbl.classList.remove('is-hover');
    r.rows.forEach((n) => n.classList.remove('is-hot'));
    await c.moveCursor(c.pos(r.btn, 0.5, 0.62), 700, -0.1);
    let t = c.vnow();
    await c.at(t + 110);
    await c.press(r.btn, t + 250);
    await c.at(c.vnow() + 500);
    let p = c.pos(r.btn);
    await c.moveCursor({ x: p.x + 34, y: p.y + 46 }, 600, -0.1);
  }
});

/* ---- 7 · spot unusual expenses (inline: this month vs usual) ------------- */
const UX_ROWS = [
  { n: 'Travel', now: 41500, usual: 20800, x: '2× usual' },
  { n: 'Software subscriptions', now: 24000, usual: 8000, x: '3× usual' }
];
const UX_MAX = 41500;

const expensesScene = () => ({
  prompt: 'Is anything unusual in my expenses this month?',
  reply: 'Two things stand out compared with your usual spending: travel and software subscriptions. Everything else is in its normal range.',
  tools: ['expenses this month', 'monthly averages, last 6 months'],
  inline: true,
  settle: 1850,
  answer: () => `
    <div class="cl-ah ux-in"><b>November <span>· compared with your usual month</span></b><span class="ux-leg"><i class="u"></i>Usual<i class="t"></i>This month</span></div>
    <div class="ux-rows">${UX_ROWS.map((d) => `
      <div class="ux-row ux-in"><span class="n"><b>${d.n}</b><small>usual ${inr(d.usual)}</small></span>
        <span class="ux-trk"><i class="u" style="--w:${pct(d.usual, UX_MAX)}"></i><i class="t" style="--w:${pct(d.now, UX_MAX)}"></i><s style="left:${pct(d.usual, UX_MAX)}"></s></span>
        <span class="a" data-v="${d.now}">${inr(0)}</span><span class="x"><i class="cl-age m">${d.x}</i></span></div>`).join('')}
    </div>
    <div class="ux-ok ux-in">${I.check}11 other categories are within their usual range</div>
    <div class="cl-tip"></div>`,
  refs: ($, $$) => ({
    card: $('.cl-ans'),
    ins: $$('.ux-in'),
    rows: $$('.ux-row'),
    list: $('.ux-rows'),
    amts: $$('.ux-row .a'),
    tip: $('.cl-ans .cl-tip')
  }),
  reset(r) {
    r.ins.forEach((n) => n.classList.remove('is-on'));
    r.rows.forEach((n) => n.classList.remove('is-grow', 'is-hot'));
    r.list.classList.remove('is-hover');
    r.tip.classList.remove('is-on');
    r.amts.forEach((n) => n.textContent = inr(0));
  },
  final(r) {
    r.ins.forEach((n) => n.classList.add('is-on'));
    r.rows.forEach((n) => n.classList.add('is-grow'));
    r.amts.forEach((n) => n.textContent = inr(+n.dataset.v));
  },
  build(r, c) {
    r.ins.at(0).classList.add('is-on');
    r.rows.forEach((n, i) => {
      c.later(() => n.classList.add('is-on'), 140 + i * 160);
      /* the usual bar settles first, then this month grows past it */
      c.later(() => {
        n.classList.add('is-grow');
        c.countUp(r.amts.at(i), +r.amts.at(i).dataset.v, 900).catch(() => {});
      }, 520 + i * 160);
    });
    c.later(() => r.ins.at(-1).classList.add('is-on'), 520 + 2 * 160 + 420);
  },
  async explore(r, c) {
    let row = r.rows.at(1);
    let trk = row.querySelector('.ux-trk');
    let bar = trk.querySelector('.t');
    await c.at(c.vnow() + 220);
    let fx = 0.5 * parseFloat(bar.style.getPropertyValue('--w')) / 100 + 0.06;
    let p = c.pos(trk, fx, 0.5);
    await c.moveCursor({ x: p.x, y: p.y - 1 }, 700, 0.1);
    let k = c.scale();
    let tb = trk.getBoundingClientRect();
    let cb = r.card.getBoundingClientRect();
    r.tip.style.left = `${(tb.left + tb.width * fx - cb.left) / k}px`;
    r.tip.style.top = `${(tb.top - cb.top) / k - 2}px`;
    r.tip.innerHTML = '3 new this month <span>· design tool, team chat, POS add-on</span>';
    r.list.classList.add('is-hover');
    row.classList.add('is-hot');
    r.tip.classList.add('is-on');
    await c.at(c.vnow() + 1700);
    r.list.classList.remove('is-hover');
    row.classList.remove('is-hot');
    r.tip.classList.remove('is-on');
    await c.moveCursor({ x: p.x + 44, y: p.y + 60 }, 620, -0.1);
  }
});

/* Keyed by the idea id in the "See what you can do" modal */
const SCENES = {
  dashboard: dashboardScene,
  ask: askScene,
  transaction: transactionScene,
  overdue: overdueScene,
  cashflow: cashflowScene,
  quote: quoteScene,
  expenses: expensesScene
};

/* ---- shell markup -------------------------------------------------------- */
const attachCard = (a) => `<span class="cl-att"><span class="cl-att-ic">${I.mail}</span><span class="cl-att-t"><b>${a.from}</b><span>${a.subject}</span></span><span class="cl-att-tag">Email</span></span>`;

const markup = (sc, x, books, label) => `
  <div class="cl-app" role="img" aria-label="${escapeHtml(label)}">
    <div class="cl-chat" aria-hidden="true">
      <div class="cl-greet cl-serif">${spark()}<span>Good afternoon, Aaron Brown</span></div>
      <div class="cl-msgs"><div class="cl-thread">
        <div class="cl-user${sc.attach ? ' has-att' : ''}">${sc.attach ? `<div class="cl-uatt">${attachCard(sc.attach)}</div>` : ''}<div class="cl-bubble">${sc.prompt}</div></div>
        <div class="cl-asst">
          <div class="cl-status">${spark(true, x)}<span class="cl-shimmer">Thinking</span></div>
          <div class="cl-tools">
            ${sc.tools.map((t) => `<div class="cl-tool"><span class="cl-books">${BOOKS}</span><span class="lbl"><b>${books}</b> · ${t}</span><span class="cl-state">${I.check}</span></div>`).join('')}
            <div class="cl-tools-sum"><span class="cl-books">${BOOKS}</span>${sc.toolSum ?? `Read ${sc.tools.length} reports from ${books}`}<span class="chev">${I.chev}</span></div>
          </div>
          <p class="cl-reply cl-serif">${words(sc.reply)}</p>
          ${sc.inline
    ? `<div class="cl-ans">${sc.answer()}</div>`
    : `<div class="cl-card"><span class="cl-card-ic">${sc.cardIcon}</span><span><div class="cl-card-t">${sc.title}</div><div class="cl-card-s">Interactive artifact</div></span></div>`}
        </div>
      </div></div>
      <div class="cl-composer">
        ${sc.attach ? `<div class="cl-catt">${attachCard(sc.attach)}</div>` : ''}
        <div class="cl-field"><span class="cl-typed"></span><span class="cl-caret"></span><span class="cl-ph"><span class="cl-ph-a">How can I help you today?</span><span class="cl-ph-b">Reply to Claude…</span></span></div>
        <div class="cl-row">
          <span class="cl-ibtn">${I.plus}</span><span class="cl-ibtn">${I.tools}</span>
          <span class="cl-chip"><span class="cl-books">${BOOKS}</span><span class="cl-chip-t">${books}</span></span>
          <span class="cl-model"><b>Opus 5.5</b></span>
          <span class="cl-send">${I.up}</span>
        </div>
      </div>
    </div>
    ${sc.inline ? '' : `<div class="cl-panel" aria-hidden="true">
      <div class="cl-ph-head">
        <div class="cl-ph-title">${sc.title} <span>· v1</span></div>
        <div class="cl-seg"><i class="on">${I.eye}</i><i>${I.code}</i></div>
        <span class="cl-pub"><span class="a">Publish</span><span class="b">${I.check}Published</span></span>
      </div>
      <div class="cl-dash">
        <div class="cl-build"><div class="bar"></div></div>
        ${sc.panel()}
      </div>
    </div>`}
    <div class="cl-cursor" aria-hidden="true">${I.cursor}</div>
  </div>`;

/* spark animation: every ray slides in toward the hub and back out on its own rhythm (no spinning),
   like Claude's own thinking mark */
function animateRays(svg, store) {
  let seed = 11;
  let rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  svg.querySelectorAll('.ray').forEach((g) => {
    let a = +g.dataset.a * Math.PI / 180;
    let ux = Math.cos(a);
    let uy = Math.sin(a);
    let depth = [0, 1.6 + rnd() * 2.6, 0.3 + rnd() * 0.9, 2.2 + rnd() * 2.2, 0.2 + rnd() * 1.2, 0];
    store.push(g.animate(depth.map((d, k) => ({ transform: `translate(${(-ux * d).toFixed(3)}px, ${(-uy * d).toFixed(3)}px)`, offset: k / (depth.length - 1) })),
      { duration: (2600 + rnd() * 1300) * SLOW, delay: -rnd() * 400, iterations: Infinity, easing: 'cubic-bezier(.45,0,.55,1)' }));
  });
}

let stageCount = 0;

export function createClaudeDemo(media, { scene = 'dashboard', serviceName = 'Zoho Books', label = '' } = {}) {
  let books = escapeHtml(serviceName);
  let x = `cls${stageCount++}-`;
  let sc = (SCENES[scene] ?? SCENES.dashboard)(books, x);
  media.innerHTML = markup(sc, x, books, label);
  let app = media.querySelector('.cl-app');
  let $ = (s) => app.querySelector(s);
  let $$ = (s) => [...app.querySelectorAll(s)];
  let el = {
    chat: $('.cl-chat'), msgs: $('.cl-msgs'), composer: $('.cl-composer'), field: $('.cl-field'), typed: $('.cl-typed'),
    send: $('.cl-send'), status: $('.cl-status'), tools: $('.cl-tools'), toolRows: $$('.cl-tool'), words: $$('.cl-reply .w'),
    card: $(sc.inline ? '.cl-ans' : '.cl-card'), dash: $('.cl-dash'), cursor: $('.cl-cursor')
  };
  let r = sc.refs($, $$);

  /* scale the 572 × 318 canvas to whatever width the slot has */
  let scale = 1;
  let fit = () => {
    let w = media.clientWidth || CANVAS_WIDTH;
    scale = Math.min(1, w / CANVAS_WIDTH);
    app.style.transform = scale < 1 ? `scale(${scale})` : '';
    media.style.height = scale < 1 ? `${CANVAS_HEIGHT * scale + 2}px` : '';
  };
  let resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
  resizeObserver?.observe(media);
  fit();

  let sparkAnims = [];
  let stopSparks = () => {
    sparkAnims.splice(0).forEach((a) => a.cancel());
  };

  /* geometry helpers, in canvas coordinates */
  let pos = (node, fx = 0.5, fy = 0.5) => {
    let a = app.getBoundingClientRect();
    let b = node.getBoundingClientRect();
    return { x: (b.left - a.left + b.width * fx) / scale, y: (b.top - a.top + b.height * fy) / scale };
  };
  let cur = { x: 600, y: 330 };
  let placeCursor = (p) => {
    cur = p;
    el.cursor.style.transform = `translate(${p.x - 1.5}px, ${p.y - 1.5}px)`;
  };

  /* auto-scroll that follows the bottom of the thread, like Claude does */
  let follow = 0;
  let followLoop = () => {
    let m = el.msgs;
    let target = m.scrollHeight - m.clientHeight;
    m.scrollTop += (target - m.scrollTop) * 0.16;
    if (follow) {
      requestAnimationFrame(followLoop);
    }
  };

  function reset() {
    stopSparks();
    follow = 0;
    app.className = 'cl-app';
    el.typed.textContent = '';
    el.field.classList.remove('has-text', 'is-typing');
    el.send.className = 'cl-send';
    el.composer.style.transition = 'none';
    el.composer.style.top = '';
    void el.composer.offsetTop;
    el.composer.style.transition = '';
    el.status.className = 'cl-status';
    el.status.style.cssText = '';
    el.tools.className = 'cl-tools';
    el.tools.style.height = '';
    el.toolRows.forEach((n) => n.className = 'cl-tool');
    el.words.forEach((w) => w.classList.remove('is-on'));
    el.card.classList.remove('is-on');
    el.dash?.classList.remove('is-built');
    sc.reset(r);
    el.cursor.className = 'cl-cursor';
    placeCursor({ x: 600, y: 330 });
    el.msgs.scrollTop = 0;
  }

  /* the end state without motion (reduced motion and tests) */
  function final() {
    reset();
    app.classList.add('is-sent');
    if (!sc.inline) {
      app.classList.add('is-split');
    }
    el.composer.style.top = `${el.chat.clientHeight - el.composer.offsetHeight - 10}px`;
    el.tools.classList.add('is-on', 'is-sum');
    el.tools.style.height = '26px';
    el.status.style.display = 'none';
    el.words.forEach((w) => w.classList.add('is-on'));
    el.card.classList.add('is-on');
    el.dash?.classList.add('is-built');
    sc.final(r);
    el.msgs.scrollTop = el.msgs.scrollHeight;
  }

  /* ---- the timeline (virtual ms; SLOW stretches it to 0.75x) ------------ */
  let runId = 0;
  async function play() {
    let id = ++runId;
    let t0 = performance.now();
    let alive = () => id === runId;
    let vnow = () => (performance.now() - t0) / SLOW;
    let at = (ms) => new Promise((res, rej) => setTimeout(() => alive() ? res() : rej('stop'), Math.max(0, t0 + ms * SLOW - performance.now())));
    let frame = (fn) => new Promise((res, rej) => {
      let tick = (now) => {
        if (!alive()) {
          return rej('stop');
        }
        return fn(now) ? res() : requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    let moveCursor = (to, dur, bend = 0.18) => {
      let from = { ...cur };
      let s = performance.now();
      let dx = to.x - from.x;
      let dy = to.y - from.y;
      let c = { x: from.x + dx * 0.5 - dy * bend, y: from.y + dy * 0.5 + dx * bend };
      return frame((now) => {
        let t = Math.min(1, (now - s) / (dur * SLOW));
        let e = ease(t);
        let u = 1 - e;
        placeCursor({ x: u * u * from.x + 2 * u * e * c.x + e * e * to.x, y: u * u * from.y + 2 * u * e * c.y + e * e * to.y });
        return t >= 1;
      });
    };
    let press = async(target, ms) => {
      el.cursor.classList.add('is-press');
      target.classList.add('is-press');
      await at(ms);
      el.cursor.classList.remove('is-press');
      target.classList.remove('is-press');
    };
    let countUp = (node, to, dur, fmt = inr) => {
      let s = performance.now();
      return frame((now) => {
        let t = Math.min(1, (now - s) / (dur * SLOW));
        node.textContent = fmt(to * (1 - Math.pow(1 - t, 3)));
        return t >= 1;
      });
    };

    try {
      reset();
      app.classList.remove('is-fading');

      /* 1 · typing the prompt (natural rhythm: bursts, short pauses at punctuation) */
      await at(380);
      let times = [];
      let acc = 0;
      let seed = 7;
      let rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let ch of sc.prompt) {
        let delay = 6.5 + rnd() * 10;
        if (/[,:?]/.test(ch)) {
          delay += 70;
        } else if (ch === ' ') {
          delay += rnd() * 9;
        }
        acc += delay;
        times.push(acc);
      }
      el.field.classList.add('has-text', 'is-typing');
      el.send.classList.add('is-ready');
      let ts = performance.now();
      let typing = frame((now) => {
        let n = 0;
        let elapsed = (now - ts) / SLOW;
        while (n < times.length && times.at(n) <= elapsed) {
          n++;
        }
        el.typed.textContent = sc.prompt.slice(0, Math.max(1, n));
        return n >= times.length;
      }).then(() => el.field.classList.remove('is-typing'), () => {});

      /* 2 · cursor glides in and clicks send */
      await at(Math.min(1500, acc - 900));
      placeCursor({ x: 560, y: 300 });
      el.cursor.classList.add('is-on');
      await typing;
      await moveCursor(pos(el.send, 0.55, 0.6), 760, -0.12);
      await at(vnow() + 90);
      await press(el.send, vnow() + 130);

      /* 3 · message is sent: composer drops to the bottom, bubble rises */
      el.typed.textContent = '';
      el.field.classList.remove('has-text');
      el.send.classList.remove('is-ready');
      app.classList.add('is-sent');
      el.composer.style.top = `${el.chat.clientHeight - el.composer.offsetHeight - 10}px`;
      follow = 1;
      requestAnimationFrame(followLoop);
      let tSend = vnow();
      moveCursor({ x: cur.x + 30, y: cur.y + 40 }, 500).catch(() => {});
      await at(tSend + 240);
      el.cursor.classList.remove('is-on');

      /* 4 · Claude thinks */
      await at(tSend + 420);
      el.status.classList.add('is-on');
      animateRays(el.status.querySelector('.cl-spark'), sparkAnims);

      /* 5 · Zoho Books tool calls tick off */
      await at(tSend + 1150);
      el.tools.classList.add('is-on');
      for (let i = 0; i < el.toolRows.length; i++) {
        el.tools.style.height = `${2 + 24 * (i + 1) + i}px`;
        el.toolRows.at(i).classList.add('is-on');
        await at(tSend + 1150 + i * 330 + 290);
        el.toolRows.at(i).classList.add('is-done');
        await at(tSend + 1150 + (i + 1) * 330);
      }
      await at(tSend + 2300);
      el.tools.style.height = '26px';
      el.tools.classList.add('is-sum');
      el.status.style.cssText = 'height:0;margin-bottom:-9px;opacity:0;transition:height .53s var(--cl-ease),margin .53s var(--cl-ease),opacity .27s';

      /* 6 · reply streams in */
      await at(tSend + 2450);
      for (let i = 0; i < el.words.length; i++) {
        el.words.at(i).classList.add('is-on');
        await at(tSend + 2450 + (i + 1) * 24);
      }
      let ctx = {
        app, at, vnow, alive, moveCursor, press, countUp, pos,
        scale: () => scale,
        later: (fn, ms) => setTimeout(() => alive() && fn(), ms * SLOW)
      };

      if (sc.inline) {
        /* 7a · the answer card appears in the thread and fills itself in */
        await at(vnow() + 140);
        el.card.classList.add('is-on');
        let tCard = vnow();
        await at(tCard + 260);
        sc.build(r, ctx);
        await at(tCard + (sc.settle ?? 1500));
      } else {
        /* 7b · the artifact card appears, the panel opens and the artifact builds itself */
        el.card.classList.add('is-on');
        let tCard = vnow();
        await at(tCard + 220);
        app.classList.add('is-split');
        await at(tCard + 700);
        el.dash.classList.add('is-built');
        sc.build(r, ctx);
        await at(tCard + 1500);
      }
      stopSparks();

      /* 8 · cursor explores the result */
      placeCursor({ x: 470, y: 330 });
      el.cursor.classList.add('is-on');
      await sc.explore(r, ctx);
      let tEnd = vnow();
      await at(tEnd + 560);
      el.cursor.classList.remove('is-on');

      /* 9 · hold, fade, loop */
      await at(tEnd + 3810);
      follow = 0;
      app.classList.add('is-fading');
      await at(tEnd + 4210);
      if (alive()) {
        play();
      }
    } catch(e) {
      if (e !== 'stop') {
        throw e;
      }
    }
  }

  let stop = () => {
    runId++;
    stopSparks();
    follow = 0;
  };

  return {
    // `still` shows the finished scene without motion (reduced motion, tests).
    start({ still = false } = {}) {
      if (still) {
        runId++;
        final();
      } else {
        play();
      }
    },
    stop,
    destroy() {
      stop();
      resizeObserver?.disconnect();
      media.innerHTML = '';
    }
  };
}
