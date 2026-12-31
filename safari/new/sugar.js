// "Effect on blood sugar", off for everybody until switched on: a small hill for a meal, beside the dotted hill of one bowl of white rice (150 g cooked), the food that brings most of it, and one gentler food in its place.
// Worked out here on the phone: glycaemic index × grams of carbohydrate without fibre / 100. No mg/dl and no mmol/l, because nobody measured this person. No question to an AI, nothing is sent, nothing new is stored.
{
const X = window.FOOD, { $, esc, R, S, BY, dayKey } = X, on = () => !!window.FACE && !FACE.gone('sugar');
const EDGE = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11083290/', DUK = 'https://www.diabetes.org.uk/living-with-diabetes/eating/carbohydrates-and-diabetes/glycaemic-index-and-diabetes', PM = 'https://pubmed.ncbi.nlm.nih.gov/', link = (u, t) => `<a href="${u}" target="_blank" rel="noopener" translate="no">${t}</a>`;
// Published averages (PMC2584181, table 1, opened on 29 Dec 2026) for the everyday foods that foods.json does not hold. Everything else: its sugar like table sugar, the rest like white bread.
const AVG = { bread: 75, wholebread: 74, pasta: 49, noodles: 55, fries: 63, icecream: 51, milkchoc: 40, chips: 56, popcorn: 65, cola: 59, juice: 50, fruityogurt: 41 }, SWEET = 65, STARCH = 75, RICE = 73; // RICE: the published average of white rice, from the same table
const free = n => Math.max(0, n[4] - n[5]); // carbohydrate that reaches the blood
let asked = 0; const later = () => { if (asked || !window.HAND) return; asked = 1; HAND.load().then(paint); };

/* ---------- how much ---------- */
function per(i) { // 100 g of a food: [points, 1 = estimated]
  const n = X.nut(i), c = free(n), f = i.k && BY[i.k], s = Math.min(c, n[6]), rule = [(s * SWEET + (c - s) * STARCH) / 100, c >= 3 ? 1 : 0];
  if (c < .5) return [0, 0]; if (f) return f.gi != null ? [f.gi * c / 100, 0] : rule; if (!window.HAND?.list) { later(); return rule; }
  const L = HAND.find(i.name || '').got.map(({ h }) => h.startsWith('c:') ? AVG[h.slice(2)] : free(BY[h]?.n || []) >= 5 ? BY[h].gi : 0); return L.length === 1 && L[0] ? [L[0] * c / 100, 0] : rule;
}
const bowl = () => per({ k: 'white_rice', cook: 'raw' })[0] * 1.5;
function of(m) { // the whole meal: v = points, u = bowls of white rice, by = its foods, the strongest first, est = estimated ones
  const by = (m.items || []).filter(i => i.g > 0).map(i => { const [p, e] = per(i); return { i, v: p * i.g / 100, e }; }).sort((a, b) => b.v - a.v), v = by.reduce((a, x) => a + x.v, 0);
  return { v, u: v / bowl(), by, est: by.filter(x => x.e && x.v >= 1).map(x => x.i) };
}
const SAY = [[.1, 'Hardly any.'], [.38, 'About as much as a quarter of a bowl of white rice.'], [.63, 'About as much as half a bowl of white rice.'], [.88, 'About as much as three quarters of a bowl of white rice.'], [1.25, 'About as much as one bowl of white rice.'], [1.75, 'About as much as one and a half bowls of white rice.'], [2.5, 'About as much as two bowls of white rice.'], [1 / 0, 'More than two bowls of white rice.']], say = u => SAY.find(x => u < x[0])[1];

/* ---------- the hills ---------- */
const high = u => u < .1 ? 2 : Math.min(42, 3 + 17 * u), top = (x, w, h, y) => `M${x} ${y}C${R(x + w * .2)} ${y} ${R(x + w * .22)} ${y - h} ${R(x + w * .38)} ${y - h}S${R(x + w * .66)} ${y} ${x + w} ${y}`; // up fast, down slowly
const hill = u => `<svg class="hil" viewBox="0 0 120 50" aria-hidden="true"><path class="hlf" d="${top(6, 108, high(u), 46)}"/><path class="hld" d="${top(6, 108, high(1), 46)}"/><path class="hlx" d="M2 46H118"/></svg>`, both = (u, t) => `<div class="hlr">${hill(u)}<p>${t}</p></div>`;

/* ---------- one gentler food ---------- */
function gentler({ i, v }) { // the same grams of something that is healthy, sold here, not left out, fine with the medicines, and brings at most 60 %
  const r = X.role(i), starch = r === 'grain' || /^(potato|sweetpotato|purplesp|kabocha|corn|breadfruit)$/.test(i.k), safe = window.VITA?.safe ? VITA.safe() : () => true, P = starch ? X.F.filter(f => /^(Grains|Legumes)/.test(f.g) && free(f.n) >= 8) : r === 'drink' ? [BY.greentea] : r === 'sweet' ? [BY.strawberry, BY.blueberry_c, BY.raspberry] : [];
  const L = P.filter(f => f && f.k !== i.k && (f.gi != null || r === 'drink') && X.hOf(f) >= 65 && X.list.sold(f.k) && !X.list.avoid(f.k) && safe(f.k)).map(f => ({ f, v: per(X.row(f.k, i.g))[0] * i.g / 100 })).filter(x => x.v <= .6 * v).sort((a, b) => X.hOf(b.f) - X.hOf(a.f)), G = [/^Grains/, /^(?!Grains)/].map(r => L.filter(x => r.test(x.f.g)).slice(0, 4)).filter(l => l.length), d = Math.round(new Date().setHours(12, 0, 0, 0) / 864e5), T = G[d % G.length];
  return T ? T[(d >> 1) % T.length] : null; // steady for a day; a grain and a pulse take turns
}
const how = o => `<details class="hwy"><summary class="sm">How it is worked out</summary><p class="mut sm"><span>For every food: its glycaemic index times the carbohydrate without fibre. The dotted hill is one bowl of white rice, 150 g cooked.</span>${BY.white_rice.gi - RICE >= 5 ? ` <span>${`The bowl counts with ${BY.white_rice.gi}, the value in the food table of this app.`}</span> <span>The published average of white rice is 73, so other meals look a little gentler here than beside an average bowl.</span>` : ''}</p>${o?.est.length ? `<p class="mut sm"><b>Estimated for:</b> ${o.est.map(i => `<span>${esc(X.nameOf(i))}</span>`).join(' · ')}</p>` : ''}<p class="mut sm"><span>The values are averages. The same bread differed by 20 % within one person and by 25 % between people.</span> <span>The authors of this study would not choose food by this number alone.</span> ${link(PM + '27604773/', 'Matthan 2016')}</p><p class="mut sm"><span>Worked out from single foods, three test meals came out 22 to 50 % too high.</span> ${link(PM + '21831990/', 'Dodd 2011')} <span>Protein, fat and fibre slow the carbohydrate down.</span> ${link(DUK, 'Diabetes UK')}</p></details>`, NOT = '<p class="mut sm">A rough picture, not for working out insulin.</p>';

/* ---------- meal, first answer, food, day ---------- */
function inner(m) {
  const o = of(m), a = o.by[0], t = X.score(m).t, g = a && o.u >= .38 && a.v >= o.v / 3 ? gentler(a) : null;
  return `<h3>Effect on blood sugar</h3>${both(o.u, `<b>${say(o.u)}</b>`)}${a && o.u >= .1 && a.v >= o.v / 2 ? `<p class="sm"><span class="mut">Most of it comes from:</span> <span>${esc(X.nameOf(a.i))}</span></p>` : ''}${o.u >= .25 && (t[1] >= 15 || t[2] >= 10 || t[5] >= 8) ? '<p class="sm">Protein, fat and fibre on this plate make it gentler.</p>' : ''}
  ${g ? `<p class="plh"><b>A gentler choice in its place</b></p><button class="vts" data-a="food" data-k="${g.f.k}">${X.tile(g.f.t, 44)}<span><b>${esc(X.nm(g.f.k))}</b><span class="mut sm vtu">${R(a.i.g)} g</span></span><span class="sm" translate="no">−${R(100 - 100 * g.v / a.v)} %</span></button>` : ''}${how(o)}${NOT}`;
}
const some = m => on() && !!m?.items?.some(i => i.g > 0), meal = m => some(m) ? `<div class="card">${inner(m)}</div>` : '';
const box = m => some(m) ? (u => `<div class="hlb">${both(u, `<b>Effect on blood sugar</b><br><span>${say(u)}</span>`)}</div>`)(of(m).u) : '';
function food(k) {
  if (!on()) return ''; const g = BY[k].s || 100, v = per(X.row(k, g))[0] * g / 100;
  return `<div class="card" id="sgfood"><h3>Effect on blood sugar</h3>${both(v / bowl(), `<b>${v < 1 ? 'Hardly any effect.' : R(v) <= 10 ? 'A gentle effect.' : R(v) < 20 ? 'A medium effect.' : 'A strong effect.'}</b><br><span class="mut sm"><span>${`For one portion of ${R(g * 10) / 10} g`}</span>${v < 1 ? '' : ` · <span>${R(v) === 1 ? '1 point' : `${R(v)} points`}</span>`}</span>`)}<p class="mut sm"><span>Up to 10 points are gentle, from 20 on it is strong.</span> ${link(EDGE, 'Fontanelli 2024')}</p>${how()}${NOT}</div>`;
}
function today() {
  const D = dayKey(Date.now()), L = Object.values(S.meals).filter(m => dayKey(m.at) === D && m.items?.some(i => i.g > 0)).sort((a, b) => a.at - b.at).map(m => ({ m, h: new Date(m.at).getHours() + new Date(m.at).getMinutes() / 60, u: of(m).u })); if (!L.length) return '<h3>Effect on blood sugar</h3><p>The first meal of today draws the first hill.</p>';
  const from = Math.min(6, Math.floor(L[0].h)), x = h => 6 + 328 * (h - from) / (25 - from), W = 3 * 328 / (25 - from), y = 60, line = y - high(1), hours = [6, 12, 18, 24].filter(h => h >= from);
  return `<h3>Effect on blood sugar</h3><svg class="hday" viewBox="0 0 340 78" aria-hidden="true">${L.map(e => `<path class="hlf" d="${top(R(x(e.h)), R(W), high(e.u) * 1.2, y)}"/>`).join('')}<path class="hld" d="M6 ${line - high(1) * .2}H334"/><path class="hlx" d="M6 ${y}H334"/>${hours.map((h, i) => `<text x="${h === 24 ? 334 : i ? R(x(h)) : Math.max(6, R(x(h)) - 14)}" y="75"${h === 24 ? ' text-anchor="end"' : i ? '' : ' text-anchor="start"'}>${h}:00</text>`).join('')}</svg><p class="mut sm">Dotted: one bowl of white rice.</p>
  <details class="hwy"><summary class="sm">Meal by meal</summary>${L.map(e => `<button class="hlm" data-a="open" data-id="${esc(e.m.id)}"><span translate="no">${LANG.when(new Date(e.m.at), { hour: '2-digit', minute: '2-digit' })}</span><span><b>${esc(e.m.title)}</b><br><span class="mut sm">${say(e.u)}</span></span></button>`).join('')}</details>${NOT}`;
}
const card = () => on() ? `<div class="card" id="sgday">${today()}</div>` : '';
function paint() { const d = $('#sgday'), m = $('#sgbox'); if (d) d.innerHTML = today(); if (m && X.M) m.innerHTML = meal(X.M); }
window.SUGAR = { card, meal, box, food, of, say, paint };
}
