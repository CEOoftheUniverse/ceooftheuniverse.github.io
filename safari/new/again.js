// What only a diary can do: the usual meal again with one tap, tasting together at one table, and what went well two hours later. No AI, works offline.
{
const X = window.FOOD, { $, esc, R, S, push, mine, keep, ACT, BY } = X, H = 36e5, D = 24 * H, key = i => i.k || 'x:' + String(i.name).toLowerCase();
let done = '', timer = 0;

/* ---------- the same again ---------- */
const hour = t => { const d = new Date(t); return d.getHours() + d.getMinutes() / 60; }, sig = m => [...new Set(m.items.map(key))].sort().join('+');
// What this person usually eats at this time: how often, how lately, how close in time of day, and how much they liked it.
function usual(now = Date.now()) {
  const G = {}; Object.values(S.meals).forEach(m => { if (!m.items?.length || window.THING?.soap(m) || m.at > now || now - m.at > 60 * D) return; const d = Math.abs(hour(m.at) - hour(now)), near = Math.min(d, 24 - d), g = G[sig(m)] ??= { v: 0, n: 0, m, at: 0 }; g.n++; g.v += Math.exp(-(now - m.at) / (21 * D)) * (1 + 2 * Math.exp(-near * near / 4)) * (m.joy == null ? 1 : .5 + m.joy / 100); if (m.at > g.at) { g.at = m.at; g.m = m; } });
  return Object.values(G).filter(g => now - g.at > 3 * H).sort((a, b) => b.v - a.v).slice(0, 3);
}
const small = m => m.thumb ? `<img src="${esc(m.thumb)}" alt="">` : BY[m.items[0]?.k] ? X.tile(BY[m.items[0].k].t, 64) : '<span class="ph0"></span>';
function card() {
  const m = done && S.meals[done]; if (m) return `<div class="card agd" role="status"><span><b>${esc(m.title)}</b><br><span class="mut sm">It is in your diary now.</span></span><button class="b s" data-a="open" data-id="${esc(m.id)}">Change it</button><button class="b s" data-a="againundo">Undo</button></div>`;
  const L = usual(); return L.length ? `<div class="agr"><b>The same again? One tap saves it.</b><div class="ag">${L.map(g => `<button data-a="eatagain" data-id="${esc(g.m.id)}">${small(g.m)}<span>${esc(g.m.title)}</span><b class="num">${R(X.score(g.m).total)}</b></button>`).join('')}</div></div>` : '';
}
function eat(id) {
  const o = S.meals[id]; if (!o) return ''; const m = JSON.parse(JSON.stringify(o)), now = Date.now(); m.id = 'm' + now.toString(36) + 'r'; m.at = m.u = now; Object.assign(m, { after: null, left: null, qa: [], gone: [], many: '', ask: null, asked: null, web: null }); delete m.table; delete m.ppl; // the people of today, push() notes them
  m.items = m.items.map(({ g0, ...i }) => ({ ...i, g: g0 || i.g })); S.meals[m.id] = m; push(m.id); return m.id;
}

/* ---------- compared with my own last meals ---------- */
const rank = m => {
  const L = m.ex ? [] : Object.values(S.meals).filter(x => x.id !== m.id && x.items?.length && Date.now() - x.at < 60 * D).sort((a, b) => b.at - a.at).slice(0, 30).map(x => X.score(x).total); if (L.length < 5) return '';
  const t = X.score(m).total, n = L.filter(v => v < t).length; return n * 2 >= L.length ? `Better than ${n} of your last ${L.length} meals.` : `Your last ${L.length} meals had ${R(L.reduce((a, b) => a + b, 0) / L.length)} on average.`;
};
// The day after: the one change that would have lifted the last meal most.
function nextCard() {
  const m = Object.values(S.meals).sort((a, b) => b.at - a.at)[0], ago = m ? Date.now() - m.at : 0; if (!m || !m.items?.length || ago < 3 * H || ago > 36 * H || S.nx === m.id) return ''; const t = X.tips(m).sort((a, b) => b.gain - a.gain)[0]; if (!t || t.gain < 2) return '';
  return `<div class="card" id="nextcard"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3>Next time “${esc(m.title)}”</h3><button class="st2" data-a="nextno" data-id="${esc(m.id)}" aria-label="Skip this">×</button></div><p style="margin-top:6px"><b>${esc(t.text)}</b><br><span class="mut sm">${esc(t.sub)} · ${R(t.now)} → ${R(t.now + t.gain)}</span></p></div>`;
}

/* ---------- one table, many tastes ---------- */
// The phone goes round and everybody gives the same dish an own number. No account, no photo of a person; the names stay in this diary.
const folk = () => Array.isArray(S.folk) ? S.folk : S.folk = [], name = id => id === 'me' ? LANG.tr('You') : folk().find(p => p.id === id)?.n || '', voices = m => ({ ...(m.joy != null ? { me: m.joy } : {}), ...(m.table || {}) });
// How far apart two people are, in points, on the dishes that both have rated.
function pairs() {
  const ids = ['me', ...folk().map(p => p.id)], V = Object.values(S.meals).map(voices), out = [];
  ids.forEach((a, i) => ids.slice(i + 1).forEach(b => { const L = V.filter(v => v[a] != null && v[b] != null); if (L.length > 2) out.push({ a, b, n: L.length, d: L.reduce((s, v) => s + Math.abs(v[a] - v[b]), 0) / L.length }); })); return out.sort((x, y) => x.d - y.d);
}
function box(m) {
  if (m.ex) return ''; const v = m.table || {}, ids = Object.keys(v).filter(name), all = Object.entries(voices(m)).filter(([i]) => name(i));
  return `<h3>Together at one table</h3>${ids.length ? `<p class="row" style="gap:6px;margin:8px 0">${all.map(([i, j]) => `<span class="tagl good">${esc(name(i))} ${R(j)}</span>`).join('')}</p><p class="mut sm" style="margin-bottom:10px">The table gives it ${R(all.reduce((s, [, j]) => s + j, 0) / all.length)} for joy.</p>` : '<p class="mut sm" style="margin:4px 0 10px">Pass the phone round: everyone gives this dish an own number. After three dishes you see whose taste is closest.</p>'}<button class="b s" data-a="table">${ids.length ? 'Change the numbers' : 'Pass it round'}</button>`;
}
function table() {
  const m = X.M; if (!m) return; const v = m.table ??= {}, P = folk(), on = P.filter(p => v[p.id] != null), off = P.filter(p => v[p.id] == null), near = pairs();
  X.sheet(`<h2 style="padding-inline-end:44px">Together at one table</h2><p>Everyone gives this dish an own number for joy.</p>
  ${on.map(p => `<div class="tv"><div class="row" style="justify-content:space-between"><b>${esc(p.n)}</b><b class="pj" id="tv-${p.id}">${v[p.id]}</b></div><input type="range" min="0" max="100" step="5" value="${v[p.id]}" data-tv="${p.id}" aria-label="${esc(p.n)}"><button class="b q sm" data-a="tableout" data-id="${p.id}">Not here today</button></div>`).join('')}
  ${off.length ? `<div class="chips">${off.map(p => `<button class="chip" data-a="tablein" data-id="${p.id}">+ ${esc(p.n)}</button>`).join('')}</div>` : ''}
  ${P.length < 12 ? '<div class="askl"><input class="fld" id="tname" maxlength="20" autocomplete="off" placeholder="First name or nickname" aria-label="First name or nickname"><button class="b s" data-a="tableadd">Add</button></div>' : ''}
  <button class="b p" data-a="tableok">Done</button>
  ${near.length ? `<h3>Whose taste is closest</h3><div>${near.slice(0, 6).map(x => `<p class="was sm"><b>${esc(name(x.a))} + ${esc(name(x.b))}</b><br><span class="mut">${R(x.d)} points apart on ${x.n} dishes</span></p>`).join('')}</div>` : ''}
  <p class="mut sm">Ask before you write down a name. Names and numbers stay in your diary, nobody else sees them.</p>${P.length ? `<details><summary class="sm" style="min-height:44px;display:flex;align-items:center">Forget a person</summary><div class="chips">${P.map(p => `<button class="chip" data-a="tableforget" data-id="${p.id}">× ${esc(p.n)}</button>`).join('')}</div></details>` : ''}`);
}
const paint = () => { const b = $('#tabbox'); if (b && X.M) { b.innerHTML = box(X.M); b.hidden = !b.innerHTML; } };
const store = () => { const m = X.M, o = m?.id && S.meals[m.id]; if (o) { o.table = { ...m.table }; o.u = Date.now(); push(m.id); } paint(); };
document.addEventListener('input', e => { const id = e.target.dataset?.tv; if (id && X.M?.table) { X.M.table[id] = +e.target.value; $('#tv-' + id).textContent = e.target.value; } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'tname') { e.preventDefault(); ACT.tableadd(); } });

/* ---------- what I noticed ---------- */
// Foods that often go with a good feeling two hours later. A count, no proof, and only with three meals on each side.
const SAYS = { e: x => `More energy after ${x.y} of ${x.w} meals with it, after ${x.n} of ${x.o} without.`, h: x => `Still full after ${x.y} of ${x.w} meals with it, after ${x.n} of ${x.o} without.`, m: x => `A brighter mood after ${x.y} of ${x.w} meals with it, after ${x.n} of ${x.o} without.` };
function noticed() {
  const out = []; for (const q of Object.keys(SAYS)) { const L = Object.values(S.meals).filter(m => m.after?.[q] != null), F = {}; L.forEach(m => new Set(m.items.filter(i => i.g > 0).map(key)).forEach(k => (F[k] ??= []).push(m)));
    for (const [k, W] of Object.entries(F)) { const O = L.filter(m => !W.includes(m)); if (W.length < 3 || O.length < 3) continue; const y = W.filter(m => m.after[q] > 0).length, n = O.filter(m => m.after[q] > 0).length, gap = y / W.length - n / O.length; if (gap < .34) continue; const t = X.nameOf(W[0].items.find(i => key(i) === k)), id = q + W.map(m => m.id).join(), same = out.find(x => x.id === id); same ? same.t.length < 4 && same.t.push(t) : out.push({ q, id, y, n, gap, w: W.length, o: O.length, t: [t] }); } }
  return out.sort((a, b) => b.gap - a.gap || b.w - a.w).slice(0, 3);
}
const noticedCard = () => { const L = noticed(); return L.length ? `<div class="card" id="noticed" style="margin-top:14px"><h3>What I noticed</h3>${L.map(x => `<p class="was sm"><b>${esc(x.t.join(', '))}</b><br>${SAYS[x.q](x)}</p>`).join('')}<p class="mut sm" style="margin-top:10px">Only a count of your own taps, two hours after a meal. It can also be chance.</p></div>` : ''; };

Object.assign(ACT, {
  nextno: b => { S.nx = b.dataset.id; keep(); $('#nextcard')?.remove(); },
  eatagain: b => { done = eat(b.dataset.id); if (!done) return; const id = done; X.renderRate(); scrollTo(0, 0); clearTimeout(timer); timer = setTimeout(() => { if (done === id) { done = ''; if (X.tab === 'rate' && !X.M) X.renderRate(); } }, 12e3); },
  againundo: () => { if (!done) return; delete S.meals[done]; push(done); done = ''; clearTimeout(timer); X.renderRate(); X.toast('Taken back.'); },
  table, tableok: () => { X.close(); store(); },
  tableadd: () => { const n = $('#tname')?.value.replace(/\s+/g, ' ').trim().slice(0, 20); if (!n) return $('#tname')?.focus(); let p = folk().find(x => x.n.toLowerCase() === n.toLowerCase()); if (!p) { p = { id: 'p' + Date.now().toString(36), n }; S.folk = [...folk(), p]; mine(); } X.M.table[p.id] ??= 50; table(); },
  tablein: b => { X.M.table[b.dataset.id] = 50; table(); }, tableout: b => { delete X.M.table[b.dataset.id]; table(); },
  tableforget: b => { const id = b.dataset.id; S.folk = folk().filter(p => p.id !== id); mine(); Object.values(S.meals).forEach(m => { if (m.table && id in m.table) { delete m.table[id]; m.u = Date.now(); push(m.id); } }); if (X.M?.table) delete X.M.table[id]; keep(); table(); X.toast('Forgotten, in every meal.'); }
});
window.AGAIN = { rank, nextCard, usual, card, eat, paint, pairs, noticed, noticedCard };
}
