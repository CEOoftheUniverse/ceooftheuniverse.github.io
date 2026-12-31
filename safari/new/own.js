// "Your own numbers", off for everybody until switched on: the sums of the day beside seven daily numbers. Each number can be moved with minus and plus, or left out. Nothing is typed.
// Where they start: protein and fibre as everywhere in the app (X.need: from the weight, else 113 g and 35 g), the others with the official daily values of the region, read on 29 Dec 2026: Korea (food ministry, 324 g carbohydrate, 54 g fat, 15 g saturated, 100 g sugars, 2,000 mg sodium), USA (21 CFR 101.9: 275, 78, 20, 2,300 mg; for sugars only the added ones), EU (1169/2011, Annex XIII: 260, 70, 20, 90, 6 g of salt).
// No calories here (they stay under "Me"), no advice to eat less, nothing red, and limits, so that no number can do harm. Own protein and fibre count in the whole diary, because one person has one goal; the percent of the law at a pack stays the law's.
{
const X = window.FOOD, { esc, R, S, ACT, dayKey } = X, on = () => !!window.FACE && !FACE.gone('own'), GROUP = ['At least', 'About', 'At most'];
const ROW = { p: ['Protein', 1, 40, 250, 5, 0], f: ['Fibre', 5, 15, 80, 5, 0], c: ['Carbohydrate', 4, 100, 500, 10, 1], t: ['Fat', 2, 40, 200, 5, 1], s: ['Saturated fat', 3, 5, 60, 1, 2], u: ['Sugars', 6, 10, 150, 5, 2], n: ['Sodium', 7, 800, 4800, 100, 2] }; // name, place in score().t, lowest, highest, step, group
const REF = { kr: { c: 324, t: 54, s: 15, u: 100, n: 2000 }, us: { c: 275, t: 78, s: 20, n: 2300 }, eu: { c: 260, t: 70, s: 20, u: 90, n: 2400 } }, FREE = { u: 100 }; // FREE: where a row starts that has no official number
const reg = () => X.P().reg, salt = () => !/^(kr|us|cn)$/.test(reg()), name = k => k === 'n' && salt() ? 'Salt' : ROW[k][0], start = k => k === 'p' || k === 'f' ? X.need({ ...S.me })[k] : (REF[reg()] || REF.eu)[k];
const goal = k => S.own?.[k] ?? start(k), shown = k => goal(k) != null && !(S.own?.off || []).includes(k), grams = (k, v) => k === 'n' && salt() ? v * 2.5 / 1000 : v; // Europe and Japan print salt in grams, the others sodium in mg
const no = v => (v < 9.95 ? R(v * 10) / 10 : R(v)).toLocaleString(LANG.date), unit = k => { const u = k === 'n' && !salt() ? 'mg' : 'g'; return LANG.code === 'uk' ? { g: 'г', mg: 'мг' }[u] : u; };
function tidy(o) { // what comes from a copy, from the database or from a finger
  if (!o || typeof o !== 'object') return null; const r = {}; for (const k in ROW) if (typeof o[k] === 'number' && o[k] > 0 && Number.isFinite(o[k])) r[k] = Math.min(ROW[k][3], Math.max(ROW[k][2], o[k]));
  const off = [...new Set(Array.isArray(o.off) ? o.off : [])].filter(k => Object.hasOwn(ROW, k)); if (off.length) r.off = off; return Object.keys(r).length ? r : null;
}
const today = () => Object.values(S.meals).filter(m => m.items?.length && dayKey(m.at) === dayKey(Date.now())).reduce((a, m) => X.score(m).t.map((v, i) => a[i] + v), Array(8).fill(0));
function inner() {
  const t = today(), law = window.FIVE?.law(), bar = k => { const g = goal(k), v = t[ROW[k][1]], G = ROW[k][5]; return `<div class="bar${!G && v >= g ? ' g' : ''}"><span>${name(k)}</span><span translate="no">${no(grams(k, v))} / ${no(grams(k, g))} ${unit(k)}</span><i style="--v:${Math.min(100, R(100 * v / g))}%"></i>${G === 2 && R(v * 10) > R(g * 10) ? '<small class="mut">more than your number</small>' : ''}</div>`; };
  return `<h3>Your own numbers</h3>${GROUP.map((n, i) => { const K = Object.keys(ROW).filter(k => ROW[k][5] === i && shown(k)); return K.length ? `<p class="ai">${n}</p><div class="bars">${K.map(bar).join('')}</div>` : ''; }).join('')}<div class="row" style="margin:14px 0 10px"><button class="b s" data-a="dnset">Set your numbers</button></div>
  <details class="hwy"><summary class="sm">How it counts</summary><p class="mut sm"><span>Protein and fibre start like everywhere in this app.</span> <span>${REF[reg()] ? 'The others start with the official daily values of your region:' : 'The others start with the official daily values of the European Union:'}</span>${law ? ` <a href="${esc(law[1])}" target="_blank" rel="noopener">${esc(law[0])}</a>` : ''}</p>${reg() === 'us' ? '<p class="mut sm">The USA has a number for added sugar only, and a photo cannot tell it from the sugar of fruit and milk. So this row starts switched off.</p>' : ''}<p class="mut sm"><span>Amounts from a photo are estimates, and nobody has to hit a number every day.</span> <span>With an illness, during pregnancy or under 18, ask your doctor which numbers fit you.</span></p></details>`;
}
const card = () => on() ? `<div class="card" id="dnday">${inner()}</div>` : '';
function body() {
  return `<h2 style="padding-inline-end:44px">Your own numbers</h2><p class="mut sm">Minus and plus go to the next round number. Without the tick a row stays away.</p>${Object.keys(ROW).map(k => { const yes = shown(k), v = goal(k), b = (d, s, l, end) => `<button class="st2" data-a="dnstep" data-k="${k}" data-d="${d}" aria-label="${l}" aria-describedby="dn-${k}"${end ? ' disabled' : ''}>${s}</button>`; return `<div class="dnr" data-r="${k}"><label><input type="checkbox" data-own="${k}"${yes ? ' checked' : ''}><span id="dn-${k}"><b>${name(k)}</b>${S.own?.[k] != null && yes ? ' <small class="mut">yours</small>' : ''}</span></label>${yes ? `<div>${b(-1, '−', 'Less', v <= ROW[k][2])}<b class="num" translate="no">${no(grams(k, v))} ${unit(k)}</b>${b(1, '+', 'More', v >= ROW[k][3])}</div>` : ''}</div>`; }).join('')}${S.own ? '<div class="row" style="margin-top:14px"><button class="b s" data-a="dnback">Back to the start numbers</button></div>' : ''}`;
}
function keep(o, back) { // the card and the line of the day follow at once, the finger stays where it was
  const n = tidy(o); if (n) S.own = n; else delete S.own; X.mine(); const e = document.querySelector('#dnset'), y = scrollY, det = !!document.querySelector('#dnday details')?.open; if (X.tab === 'diary') { X.renderDiary(); const d = document.querySelector('#dnday details'); if (d) d.open = det; scrollTo(0, y); }
  if (e) { e.innerHTML = body(); const b = e.querySelector(back); (b?.disabled ? b.closest('.dnr').querySelector('.st2:not(:disabled)') : b)?.focus({ preventScroll: true }); }
}
Object.assign(ACT, {
  dnset: () => X.sheet(`<div id="dnset">${body()}</div>`),
  dnstep: b => { const { k } = b.dataset, d = +b.dataset.d, s = k === 'n' && salt() ? 200 : ROW[k][4], v = goal(k); keep({ ...S.own, [k]: d > 0 ? (Math.floor(v / s + 1e-6) + 1) * s : (Math.ceil(v / s - 1e-6) - 1) * s }, `[data-k=${k}][data-d="${d}"]`); },
  dnback: () => keep(null, 'input'),
});
document.addEventListener('change', e => { const k = e.target.dataset?.own; if (!k || !ROW[k]) return; const o = { ...S.own, off: (S.own?.off || []).filter(x => x !== k) }; if (start(k) == null) { if (e.target.checked) o[k] ??= FREE[k]; else delete o[k]; } else if (!e.target.checked) o.off.push(k); keep(o, `[data-own=${k}]`); });
window.OWN = { card, tidy, has: k => on() && S.own?.[k] != null, over: n => on() && S.own ? { ...n, p: S.own.p ?? n.p, f: S.own.f ?? n.f } : n };
}
