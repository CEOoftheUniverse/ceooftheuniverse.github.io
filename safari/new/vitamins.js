// "Vitamins and minerals", on for the owner of the page, off for everybody else until switched on: 22 small jars in the diary that fill up over the day, the strongest five at every food and every meal, a page for each of them.
// One official row per food (micro.json, made by tools/micro_make.py): the Canadian Nutrient File 2026 or Japan's table. Nothing is guessed: what has no row is named as not counted, "≥" stands where a counted food has no number for this one, "?" where too little is known.
// Compared here on the phone. No question to an AI, nothing is sent, nothing new is stored.
{
const X = window.FOOD, { $, esc, R, S, ACT, BY, dayKey } = X, on = () => !!window.FACE && !FACE.gone('vita');
const NHS = 'https://www.nhs.uk/conditions/vitamins-and-minerals/', EFSA = 'https://www.efsa.europa.eu/sites/default/files/2024-05/ul-summary-report.pdf', MEXT = 'https://fooddb.mext.go.jp/details/details.pl?ITEM_NO=';
// key: sign on the jar, name, unit, what it is for (in our words after the page of the NHS, opened on 29 Dec 2026), that page
const W = {
  a: ['A', 'Vitamin A', 'µg', 'For the immune system, for seeing in dim light and for the skin.', 'vitamin-a'],
  b1: ['B1', 'Vitamin B1', 'mg', 'Helps the body get energy from food and keeps the nervous system healthy.', 'vitamin-b'],
  b2: ['B2', 'Vitamin B2', 'mg', 'Keeps skin, eyes and the nervous system healthy and helps the body get energy from food.', 'vitamin-b'],
  b3: ['B3', 'Vitamin B3 (niacin)', 'mg', 'Helps the body get energy from food and keeps the nervous system and the skin healthy.', 'vitamin-b'],
  b5: ['B5', 'Vitamin B5', 'mg', 'Helps the body get energy from food.', 'vitamin-b'],
  b6: ['B6', 'Vitamin B6', 'mg', 'Helps the body use the energy in food and build the part of the blood that carries oxygen.', 'vitamin-b'],
  b9: ['B9', 'Folate (vitamin B9)', 'µg', 'Helps the body make healthy red blood cells and lowers the risk of some birth defects.', 'vitamin-b'],
  b12: ['B12', 'Vitamin B12', 'µg', 'Helps the body make red blood cells and keeps the nervous system healthy. Fruit, vegetables and grains have none by nature.', 'vitamin-b'],
  c: ['C', 'Vitamin C', 'mg', 'Protects the cells, keeps skin, bones and blood vessels healthy and helps wounds heal.', 'vitamin-c'],
  d: ['D', 'Vitamin D', 'µg', 'Keeps bones, teeth and muscles healthy. The skin makes it too, outdoors in direct sunlight.', 'vitamin-d'],
  e: ['E', 'Vitamin E', 'mg', 'Keeps skin and eyes healthy and strengthens the immune system.', 'vitamin-e'],
  k: ['K', 'Vitamin K', 'µg', 'Needed for blood clotting, so that wounds heal.', 'vitamin-k'],
  ca: ['Calcium', 'Calcium', 'mg', 'Builds bones, keeps teeth healthy, and the muscles, the heartbeat and blood clotting need it.', 'calcium'],
  p: ['Phosphorus', 'Phosphorus', 'mg', 'Builds strong bones and teeth and helps the body get energy from food.', 'others'],
  mg: ['Magnesium', 'Magnesium', 'mg', 'Helps turn food into energy and helps the glands that matter for the bones.', 'others'],
  ka: ['Potassium', 'Potassium', 'mg', 'Keeps the fluids of the body in balance and helps the heart muscle work properly.', 'others'],
  fe: ['Iron', 'Iron', 'mg', 'Needed for red blood cells, which carry oxygen through the body.', 'iron'],
  zn: ['Zinc', 'Zinc', 'mg', 'Helps make new cells and enzymes and helps wounds heal.', 'others'],
  cu: ['Copper', 'Copper', 'mg', 'Helps the body make red and white blood cells.', 'others'],
  mn: ['Manganese', 'Manganese', 'mg', 'Helps the enzymes that break down food, among others.', 'others'],
  se: ['Selenium', 'Selenium', 'µg', 'Helps the immune system and protects the cells from damage.', 'others'],
  io: ['Iodine', 'Iodine', 'µg', 'Needed for the hormones of the thyroid gland, which set how fast the body works.', 'iodine']
}, N = Object.keys(W), VIT = N.slice(0, 12), MIN = N.slice(12);
// What a food label calls 100 % of a day, in the order of N. Korea: annex 5 of the labelling rules, in force since 27 Nov 2026. USA: 21 CFR 101.9. EU: 1169/2011, Annex XIII. Read on 29 Dec 2026; other regions use the values of the EU, as in five.js.
const law = { kr: [700, 1.2, 1.4, 15, 5, 1.5, 400, 2.4, 100, 10, 11, 70, 700, 700, 315, 3500, 12, 8.5, .8, 3, 55, 150], us: [900, 1.2, 1.3, 16, 5, 1.7, 400, 2.4, 90, 20, 15, 120, 1300, 1250, 420, 4700, 18, 11, .9, 2.3, 55, 150], eu: [800, 1.1, 1.4, 16, 6, 1.4, 200, 2.5, 80, 5, 12, 75, 800, 700, 375, 2000, 14, 10, 1, 2, 55, 150] };
const LAW = { kr: ['Labelling rules of Korea', 'https://www.law.go.kr/%EB%B2%95%EB%A0%B9%EB%B3%84%ED%91%9C%EC%84%9C%EC%8B%9D/(%EC%8B%9D%ED%92%88%20%EB%93%B1%EC%9D%98%20%ED%91%9C%EC%8B%9C%E3%86%8D%EA%B4%91%EA%B3%A0%EC%97%90%20%EA%B4%80%ED%95%9C%20%EB%B2%95%EB%A5%A0%20%EC%8B%9C%ED%96%89%EA%B7%9C%EC%B9%99,%EB%B3%84%ED%91%9C%205)'], us: ['21 CFR 101.9', 'https://www.law.cornell.edu/cfr/text/21/101.9'], eu: ['EU 1169/2011, Annex XIII', 'https://publications.europa.eu/resource/celex/32011R1169'] };
const land = () => law[X.P().reg] ? X.P().reg : 'eu', need = n => law[land()][N.indexOf(n)];
// The most that adults should take in every day over a long time, from food and pills (EFSA, overview of August 2025). Vitamin A counts only as retinol, from animal foods and pills.
const MAX = { a: 3000, b6: 12, d: 100, e: 300, ca: 2500, zn: 25, cu: 5, se: 255, io: 600 };
const NOT = /^(liver|brazil|dasima|hijiki|aosa)$/, much = f => Object.keys(MAX).some(n => (val(f.k, n === 'a' ? 'r' : n) || 0) * f.s / 100 > MAX[n] / 2); // very much of one thing in one portion: fine now and then, but no suggestion for every day
let D = null, wait = null, broken = false, view = 'd';
const load = () => wait ||= GET('micro.json').then(j => { D = j; broken = false; }, () => { wait = null; broken = true; }).then(paint);
const val = (k, n) => D.f[k]?.[3][n === 'r' ? 22 : N.indexOf(n)] ?? null, raw = k => !!D.f[k]?.[5];
const no = v => v.toLocaleString(LANG.date, { maximumSignificantDigits: v >= 1000 ? 4 : 3 }), amt = (v, n) => `${no(v)} ${LANG.code === 'uk' ? { mg: 'мг', 'µg': 'мкг' }[W[n][2]] : W[n][2]}`, pc = p => p >= 1000 ? '999+' : R(p).toLocaleString(LANG.date), out = (u, t, x = '') => `<a href="${esc(u)}" target="_blank" rel="noopener"${x}>${t}</a>`;
const touchy = n => !!window.PILLS?.hush(n); // a medicine on the list for which this one matters (potassium, vitamin K): never "fill it up"
// Then no suggestion brings much of it either: none whose usual portion holds this many mg or µg, and none where nobody knows it. 20 µg of vitamin K lie below the 24 µg from which a label in the USA may say "high" (20 % of a day, 21 CFR 101.54).
const MUCH = { ka: 300, k: 20 };
const fine = () => { const H = Object.keys(MUCH).filter(touchy); return k => !X.list.avoid(k) && !window.PILLS?.tag(k) && !H.some(n => (val(k, n) ?? Infinity) * (BY[k].s || 100) / 100 >= MUCH[n]); };

/* ---------- adding up ---------- */
function sum(L, s = { K: 0, C: 0, r: 0, v: {}, w: {}, up: {}, by: {}, miss: [] }) { // K calories of everything, C of the foods with a row, v amount, w calories of the foods with a number, up what comes from cooked food that is counted as raw, by which food gave how much
  for (const i of L.filter(i => i.g > 0)) { const e = Math.max(0, X.nut(i)[0] * i.g / 100), f = i.k && D.f[i.k]; s.K += e; if (!f) { s.miss.push(X.nameOf(i)); continue; } s.C += e; s.r += (f[3][22] || 0) * i.g / 100; N.forEach((n, j) => { if (f[3][j] == null) return; const a = f[3][j] * i.g / 100; s.v[n] = (s.v[n] || 0) + a; s.w[n] = (s.w[n] || 0) + e; if (/^(c|b9)$/.test(n) && f[5] && i.cook && i.cook !== 'raw') s.up[n] = (s.up[n] || 0) + a; if (a) (s.by[n] ??= {})[i.k] = (s.by[n][i.k] || 0) + a; }); }
  return s;
}
const meals = d => Object.values(S.meals).filter(m => dayKey(m.at) === d && m.items?.length).flatMap(m => m.items), today = () => sum(meals(dayKey(Date.now())));
function week() { // the average of the days with enough written down, today among them when it is one
  const t = new Date(); t.setHours(12, 0, 0, 0); const L = [0, 1, 2, 3, 4, 5, 6].map(n => meals(dayKey(+t - n * 864e5))).filter(L => L.length && sum(L).K >= 1200), s = sum(L.flat()), n = L.length || 1; for (const k of ['v', 'w', 'up']) for (const x in s[k]) s[k][x] /= n; for (const x in s.by) for (const y in s.by[x]) s.by[x][y] /= n; s.K /= n; s.C /= n; s.r /= n; s.n = L.length; return s;
}
const all = () => view === 'w' ? week() : today();
function state(s, n) { // p percent of a day, q too little known, m the sign before it
  const v = s.v[n] || 0, p = 100 * v / need(n), k = s.K > 0 ? (s.w[n] || 0) / s.K : s.miss.length || s.v[n] == null ? 0 : 1, lo = s.C > 0 && (s.w[n] || 0) / s.C < .95, hi = (s.up[n] || 0) > .3 * v && v > 0; return { v, p, q: k < .5 && p < 100, m: lo && hi ? '≈' : lo ? '≥' : hi ? '≤' : '' };
}
const full = s => N.filter(n => state(s, n).p >= 100).length;

/* ---------- pictures ---------- */
const jar = (s, n) => { const x = state(s, n); return `<button class="jar${x.p >= 100 ? ' full' : ''}${x.q ? ' q' : ''}${MIN.includes(n) ? ' mi' : ''}" data-a="vita" data-n="${n}"><i style="--v:${x.q ? 0 : Math.min(100, R(x.p * 10) / 10)}"><b translate="no">${x.q ? '?' : x.m + pc(x.p)}</b></i>${MIN.includes(n) ? `<span>${W[n][0]}</span>` : `<span translate="no">${W[n][0]}</span>`}</button>`; };
const shelf = (s, L) => `<div class="jars${L === MIN ? ' jten' : ''}">${L.map(n => jar(s, n)).join('')}</div>`, shelves = s => shelf(s, VIT) + shelf(s, MIN);
const missing = s => { const M = [...new Set(s.miss)]; return M.length ? `<p class="mut sm"><span>Not counted, because I have no official numbers for them:</span> ${M.slice(0, 6).map(t => `<span>${esc(t)}</span>`).join(', ')}${M.length > 6 ? ' …' : ''}. <span>With them it would be more.</span></p>` : ''; };
const how = () => `<details class="hwy"><summary class="sm">How it counts</summary><div class="mut sm"><p><span>100 is the daily value that food labels use.</span> <span>It is one number for all adults. In a pregnancy or with an illness other amounts can be right: ask your doctor.</span> ${out(LAW[land()][1], LAW[land()][0])}</p><p><span>≥ means at least: a part of the food has no number for it.</span> <span>≤ means at most: it is counted as raw, and cooking takes a part.</span> <span>≈ means both.</span> <span>? means that I know too little.</span></p><p><span>Every food has one row of an official table, mostly for the raw food. Soil, season and kitchen change it.</span> <span>Pills and added vitamins are not counted.</span></p><p translate="no">Canadian Nutrient File 2026, Health Canada. Contains information licensed under the Open Government Licence – Canada.</p><p translate="no" lang="ja">日本食品標準成分表（八訂）増補2023年から引用</p></div></details>`;
const waiting = id => { const t = broken ? 'The table did not load. Please open this page once more.' : 'One moment.'; if (!D) load(); return `<h3>Vitamins and minerals</h3><p class="mut">${t}</p>`; };
// one food as a row: picture, name, portion, and what it brings
const line = (k, g, end, L = []) => `<button class="vts" data-a="food" data-k="${k}">${X.tile(BY[k].t, 44)}<span><b>${esc(X.nm(k))}</b><span class="mut sm vtu"><span>${R(g)} g</span>${L.length ? ` · ${L.map(n => `<span>${W[n][1]}</span>`).join(', ')}` : ''}</span></span><span class="sm">${end}</span></button>`;

/* ---------- what would fill the rest ---------- */
// Up to three foods, one after the other, each the one that fills most of what is still open. Healthy ones, in their usual portion, usual in the shops of the region, none that was eaten today or on three of the last seven days. Two sorts of one food count as one.
// They take turns: one half of the table on even days, the other half on odd days, so what was suggested yesterday never comes again today. Within its half a food that fills nearly as much (four fifths) as the best one has its day too. Nothing has to be stored for it.
let SEAT = null; const kin = k => X.list.kin(k), noon = (n = 0) => { const t = new Date(); t.setHours(12, 0, 0, 0); return +t - n * 864e5; }, date = () => Math.floor(noon() / 864e5), turn = () => { SEAT ||= Object.fromEntries([...new Set(X.F.map(f => kin(f.k)))].sort().map((k, i) => [k, i])); const d = date(); return k => (SEAT[kin(k)] + d) % 2 === 0; };
const often = () => { const n = {}; for (const d of [1, 2, 3, 4, 5, 6]) for (const k of new Set(meals(dayKey(noon(d))).filter(i => i.k).map(i => kin(i.k)))) n[k] = (n[k] || 0) + 1; return k => n[kin(k)] > 2; };
function advise(s) {
  const open = Object.fromEntries(N.filter(n => { const x = state(s, n); return !x.q && x.p < 100 && !touchy(n); }).map(n => [n, 100 - state(s, n).p])), eaten = new Set(Object.values(s.by).flatMap(o => Object.keys(o).map(kin))), good = fine(), due = turn(), again = often(), C = X.F.filter(f => D.f[f.k] && f.s >= 5 && X.hOf(f) >= 70 && !NOT.test(f.k) && !much(f) && !eaten.has(kin(f.k)) && due(f.k) && !again(f.k) && X.list.sold(f.k) && good(f.k)), pick = [], by = f => Object.keys(open).map(n => [n, n === 'ca' && f.k === 'spinach' ? 0 : Math.min(open[n], 100 * (val(f.k, n) || 0) * f.s / 100 / need(n))]);
  while (pick.length < 3) { const R = C.filter(f => !pick.some(p => kin(p.f.k) === kin(f.k))).map(f => ({ f, L: by(f) })).map(x => ({ ...x, v: x.L.reduce((a, b) => a + b[1], 0) })).sort((a, b) => b.v - a.v), T = R.filter(x => x.v >= .8 * R[0].v), B = T[(date() >> 1) % T.length]; if (!B || B.v < 30) break; pick.push(B); B.L.forEach(([n, v]) => { open[n] -= v; }); }
  return pick;
}
const with3 = (s, P) => N.filter(n => { const x = state(s, n); return x.p >= 100 || !x.q && x.p + P.reduce((a, { f }) => a + 100 * (val(f.k, n) || 0) * f.s / 100 / need(n), 0) >= 99.5; }).length;

/* ---------- diary, meal, food ---------- */
function inner() {
  if (!D) return waiting(); const chips = `<div class="chips" role="group">${[['d', 'Today'], ['w', '7 days']].map(([v, t]) => `<button class="chip" data-a="vtview" data-v="${v}" aria-pressed="${view === v}">${t}</button>`).join('')}</div>`, s = all(), head = `<div class="vth"><h3>Vitamins and minerals</h3>${chips}</div>`;
  if (view === 'w' && !s.n) return `${head}<p>When a whole day is written down, its average stands here.</p>`; if (!s.K && !Object.keys(s.v).length && !s.miss.length) return `${head}<p>The first meal of today starts to fill the jars.</p>`;
  const low = N.map(n => [n, state(s, n)]).filter(([n, x]) => !x.q && x.p < 100 && !touchy(n)).sort((a, b) => a[1].p - b[1].p).slice(0, 3), P = advise(s), f = full(s);
  return `${head}<p class="mut sm">${view === 'w' ? `<span>${s.n === 1 ? 'One day with enough written down.' : `The average of ${s.n} days with enough written down.`}</span> ` : ''}<span>Percent of a day. A jar with a lid is full.</span></p>${shelves(s)}${low.length ? `<p class="plh"><b>${view === 'w' ? 'Lowest on average' : 'Lowest so far'}</b></p><div class="chips">${low.map(([n, x]) => `<button class="chip" data-low data-a="vita" data-n="${n}"><span>${W[n][1]}</span> <b translate="no">${x.m}${pc(x.p)} %</b></button>`).join('')}</div>` : ''}
  ${P.length ? `<p class="plh"><b>These would fill most of the rest</b></p>${P.map(({ f, L }) => line(f.k, f.s, '', L.filter(x => x[1] >= 5).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]))).join('')}<p class="mut sm"><span>Full now: ${f} of 22.</span> <span>With them: ${with3(s, P)} of 22.</span></p>` : ''}${missing(s)}${how()}`;
}
const card = () => on() ? `<div class="card" id="vtday">${inner()}</div>` : '';
const five = s => N.filter(n => !state(s, n).q).sort((a, b) => state(s, b).p - state(s, a).p).slice(0, 5), jars5 = (s, top) => `<div class="jars five">${top.map(n => jar(s, n)).join('')}</div><details class="hwy"><summary class="sm">All 22</summary>${shelves(s)}</details>`;
// In the first answer after a photo: the same five, short. Nothing while the table loads (paint() brings them), nothing when no food of the meal has a row.
function box(m) {
  if (!on() || !m?.items?.some(i => i.g > 0)) return ''; if (!D) { load(); return ''; } const s = sum(m.items), top = five(s);
  return top.length ? `<div class="vtn"><details class="hwy"><summary class="sm"><b>Vitamins and minerals</b><span class="mut">% of a day</span><span>All 22</span></summary>${shelves(s)}</details><div class="jars five">${top.map(n => jar(s, n)).join('')}</div></div>` : ''; // opened, the 22 stand in place of the five
}
function meal(m) {
  if (!on() || !m?.items?.some(i => i.g > 0)) return ''; if (!D) return `<div class="card">${waiting()}</div>`; const s = sum(m.items), top = five(s);
  return `<div class="card"><h3>Vitamins and minerals</h3>${top.length ? `<p class="mut sm"><span>The strongest five of this meal.</span> <span>Percent of a day.</span></p>${jars5(s, top)}` : ''}${missing(s)}</div>`;
}
function food(k) { return on() ? `<div class="card" id="vtfood" data-k="${k}">${about(k)}</div>` : ''; }
function about(k) {
  if (!D) return waiting(); const f = D.f[k], g = BY[k].s || 100; if (!f) return '<h3>Vitamins and minerals</h3><p><b>No official numbers.</b> <span>I found no row for this food in the tables of a ministry, so nothing of it is counted.</span></p>';
  const s = sum([{ ...X.row(k), g }]), P = n => 100 * (val(k, n) || 0) * g / 100 / need(n), top = N.filter(n => val(k, n) != null).sort((a, b) => P(b) - P(a)).slice(0, 5), one = n => `<button class="vtr" data-a="vita" data-n="${n}"><span>${W[n][1]}</span><b translate="no">${pc(P(n))} %</b><i style="--v:${Math.min(100, P(n))}%"></i></button>`;
  return `<h3>Vitamins and minerals</h3><p class="mut sm"><span>In ${R(g * 10) / 10} g, percent of a day.</span></p>${top.map(one).join('')}<details class="hwy"><summary class="sm">All 22</summary>${N.map(n => `<div class="vtl"><span>${W[n][1]}</span>${val(k, n) == null ? '<span class="mut">no number</span>' : `<span translate="no">${amt(val(k, n) * g / 100, n)} · ${pc(P(n))} %</span>`}</div>`).join('')}</details>
  <p class="mut sm"><span>Official row:</span> ${f[0] === 'C' ? out('https://health-infobase.canada.ca/nutrition/canadian-nutrient-file/?inspect=' + f[1], esc(f[2]), ' translate="no"') : out(`${MEXT}${+f[1].slice(0, 2)}_${f[1]}_7`, esc(f[2]), ' translate="no" lang="ja"')}${f[4] && f[4] !== 1 ? ` <span>Counted × ${f[4]}, for the water in the cooked food.</span>` : ''}${f[5] && Math.max(P('c'), P('b9')) >= 10 ? ' <span>Cooking takes a part of vitamin C and folate.</span>' : ''}</p>`;
}

/* ---------- the page of one of them ---------- */
function one(n) {
  if (!D) return; const s = all(), x = state(s, n), w = W[n], K = Object.entries(s.by[n] || {}).sort((a, b) => b[1] - a[1]).slice(0, 6), got = s.v[n] != null, P = f => 100 * (val(f.k, n) || 0) * f.s / 100 / need(n), hush = touchy(n), good = fine(), top = hush ? [] : X.F.filter(f => f.s >= 1 && val(f.k, n) > 0 && good(f.k) && !(n === 'ca' && f.k === 'spinach')).sort((a, b) => P(b) - P(a)).slice(0, 8), lim = MAX[n], m = n === 'a' ? s.r : x.v, known = N.length && Object.values(D.f).filter(r => r[3][N.indexOf(n)] != null).length;
  const note = n === 'ca' ? '<p><span>Spinach holds much calcium, but the body cannot use all of it.</span></p>' : n === 'a' ? '<p><span>Liver is so rich in it that more than once a week can be too much. In a pregnancy it is better left out.</span></p>' : n === 'c' || n === 'b9' ? `<p><span>${n === 'c' ? 'Cooking takes a part: raw broccoli holds 140 mg in 100 g, boiled 55 mg.' : 'Cooking takes a part: raw broccoli holds 220 µg in 100 g, boiled 120 µg.'}</span> ${out(MEXT + '6_06263_7', 'Raw')}, ${out(MEXT + '6_06264_7', 'Boiled')}</p>` : known < 200 ? `<p><span>I know it for only ${known} of ${X.F.length} foods.</span></p>` : '';
  X.sheet(`<div id="vtone" style="display:grid;gap:12px"><h2 style="padding-inline-end:44px">${w[1]}</h2>${got && !x.q ? `<p><b class="num" style="font-size:40px" translate="no">${x.m}${pc(x.p)} %</b><br><span>${view === 'w' ? `${amt(x.v, n)} of ${amt(need(n), n)} on an average day` : `${amt(x.v, n)} of ${amt(need(n), n)} today`}</span></p>` : `<p><b>${got ? 'I know too little about it today.' : 'Nothing counted yet.'}</b> <span>The daily value is ${amt(need(n), n)}.</span></p>`}<p><span>${w[3]}</span> ${out(NHS + w[4] + '/', 'NHS', ' translate="no"')}</p>
  ${hush ? window.PILLS.matter(n, n === 'k' ? 'The suggestions under the jars leave out foods with much vitamin K.' : 'The suggestions under the jars leave out foods with much potassium.') : ''}${K.length ? `<div><h3 style="margin-bottom:4px">Where it came from</h3>${K.map(([k, a]) => `<div class="vtl"><span>${esc(X.nm(k))}</span><span translate="no">${amt(a, n)}</span></div>`).join('')}</div>` : ''}${top.length ? `<div><h3 style="margin-bottom:4px">Much of it in one portion</h3>${top.map(f => { const a = (n === 'a' ? val(f.k, 'r') || 0 : val(f.k, n)) * f.s / 100; return line(f.k, f.s, `<b translate="no">${pc(P(f))} %</b>${lim && a > lim ? '<span class="mut vtu">too much for every day</span>' : ''}`); }).join('')}</div>` : ''}${note}
  ${lim ? `<p class="sm"><span>${n === 'a' ? `Not more than ${amt(lim, n)} a day over a long time, counted only from animal foods and pills.` : `Not more than ${amt(lim, n)} a day over a long time, from food and pills together.`}</span> ${out(EFSA, 'EFSA', ' translate="no"')}${m > lim ? ` <b>${view === 'w' ? 'Your average is above it. The foods on top of the list bring most of it.' : 'Today is above it. It is meant for every day, not for one day.'}</b>` : ''}</p>` : ''}</div>`);
}
function paint() { const d = $('#vtday'), m = $('#vtbox'), f = $('#vtfood'); if (d) { const o = !!d.querySelector('details')?.open; d.innerHTML = inner(); const e = d.querySelector('details'); if (e) e.open = o; } if (m && X.M) m.innerHTML = meal(X.M); if (f) f.innerHTML = about(f.dataset.k); if (X.tab === 'rate' && !m) window.SOON?.paint(); window.PLANTS?.paint(); }
Object.assign(ACT, { vita: b => one(b.dataset.n), vtview: b => { view = b.dataset.v; paint(); $(`#vtday [data-a=vtview][data-v="${view}"]`)?.focus({ preventScroll: true }); } });
window.VITA = { names: Object.entries(W).map(([k, w]) => [k, w[1]]), open: k => load().then(() => one(k)), card, meal, box, food, law, sum, turn, date, safe: () => { if (Object.keys(MUCH).some(touchy) && !D) { load(); return () => false; } return fine(); }, // the turns and the filter for medicines, also for the garden: while the table loads, nothing is suggested
   warm: () => { if (on() && !D) load(); }, // called when a photo is sent: the table is there before the answer, so nothing grows afterwards
  gain: () => { const s = all(); return [full(s), with3(s, advise(s))]; } };
}
