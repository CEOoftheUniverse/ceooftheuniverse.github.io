// Something to talk about for a person who is alone here: one question a day about two foods of our table with the studies underneath, two of one's own meals to choose from, and a field for a word on every food. Nobody and nothing is invented.
{
const X = window.FOOD, { $, esc, R, S, BY, ACT } = X, DAY = 864e5, day = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY); };
// Whole numbers only, so that every phone gets the same two foods.
const mix = n => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x = Math.imul(x ^ x >>> 13, 0xc2b2ae35); return (x ^ x >>> 16) >>> 0; };
const ASK = { h: 'Which one is healthier?', i: 'Which one is better for new ideas?', l: 'Which one is better for a long life?', b: 'Which one is better for the brain?' }, G = Object.keys(ASK);
const val = (f, g) => f[g], SAY = { h: 'Percent healthy, from our table.', i: 'From our table. 0 = nothing known.', l: 'From our table. 50 = no effect known.', b: 'From our table. 50 = no effect known.' }; // the numbers of the table itself
// Two foods of one family whose numbers differ clearly but not absurdly, both with a study.
function today(n = day()) {
  const L = X.F.filter(f => f.refs?.length && X.aisle(f.k) && !X.icy(f.k)).sort((a, b) => a.k < b.k ? -1 : 1);
  for (let i = 0; i < 60; i++) { const g = G[(n + i) % 4], a = L[mix(n * 64 + i) % L.length], far = f => Math.abs(val(f, g) - val(a, g)), M = L.filter(f => f !== a && f.c === a.c && far(f) >= 6 && far(f) <= 40); if (M.length) return { g, a: a.k, b: M[mix(n * 64 + i + 7919) % M.length].k }; }
  return null;
}
const refs = (...K) => { const seen = new Set(); return K.flatMap(k => BY[k].refs.slice(0, 2)).filter(r => !seen.has(r[1]) && seen.add(r[1])).slice(0, 3); };
const best2 = q => val(BY[q.a], q.g) > val(BY[q.b], q.g) ? q.a : q.b, big = k => `<button data-a="dayq" data-k="${k}">${X.tile(BY[k].t, 104)}<b>${esc(X.nm(k))}</b></button>`;
function quiz() {
  const q = today(); if (!q) return ''; const d = S.daily?.d === day() ? S.daily : null, W = best2(q), L = W === q.a ? q.b : q.a;
  const one = (k, w) => `<div class="qr">${X.tile(BY[k].t, 56)}${w ? `<b>${esc(X.nm(k))}</b>` : `<span>${esc(X.nm(k))}</span>`}<b class="num">${R(val(BY[k], q.g))}</b></div>`;
  return `<div class="card" id="qday"><h3>Question of the day</h3><p><b>${ASK[q.g]}</b></p>${d ? `<p>${d.v === W ? 'Yes, you knew it.' : 'It is the other one.'}</p>${one(W, 1)}${one(L)}<p class="mut sm">${SAY[q.g]}</p><p class="sm"><b>Studies about these two foods</b><br>${X.src(refs(W, L))}</p>${box(W)}<p class="mut sm">${d.all > 1 ? `<span>You knew it on ${d.hit} of ${d.all} days.</span> ` : ''}<span>Tomorrow there is a new one.</span></p>` : `<div class="duo">${big(q.a)}${big(q.b)}</div>`}</div>`;
}

/* ---------- two of one's own meals ---------- */
const key = m => m.title.trim().toLowerCase(), box2 = () => S.duel ??= { d: 0, n: 0, w: {}, p: [] };
const mine = () => { const B = {}; Object.values(S.meals).filter(m => m.items?.length && !m.rm && Date.now() - m.at < 90 * DAY).sort((a, b) => a.at - b.at).forEach(m => { B[key(m)] = m; }); return Object.values(B); };
const pic = m => m.thumb ? `<img src="${esc(m.thumb)}" alt="">` : m.items[0].k && BY[m.items[0].k] ? X.tile(BY[m.items[0].k].t, 104) : X.pic(m.items[0]);
// The pair that was seen least comes first, and no pair comes twice.
function pair() {
  const L = mine(), D = box2(), was = new Set(D.p), all = [], seen = m => D.w[key(m)]?.[1] || 0; L.forEach((a, i) => L.slice(i + 1).forEach(b => { const k = [key(a), key(b)].sort().join('|'); if (!was.has(k)) all.push([a, b, k]); }));
  return all.sort((x, y) => seen(x[0]) + seen(x[1]) - seen(y[0]) - seen(y[1]) || (x[2] < y[2] ? -1 : 1))[0] || null;
}
const best = () => { const D = box2(), v = m => { const [w, n] = D.w[key(m)]; return (w + 1) / (n + 2); }; return mine().filter(m => D.w[key(m)]?.[1]).sort((a, b) => v(b) - v(a)).slice(0, 3); };
function duel() {
  if (mine().length < 2) return ''; const D = box2(), left = D.d === day() ? 3 - D.n : 3, p = left > 0 ? pair() : null, B = best(); if (!p && !B.length) return '';
  return `<div class="card" id="duel">${p ? `<h3>Which of these two would you enjoy more?</h3><div class="duo">${[p[0], p[1]].map((m, i) => `<button data-a="duel" data-v="${i}">${pic(m)}<b>${esc(m.title)}</b></button>`).join('')}</div>` : `<h3>Your favourites so far</h3>${B.map((m, i) => `<button class="th" data-a="open" data-id="${esc(m.id)}"><span class="row" style="flex-wrap:nowrap"><i class="nr">${i + 1}</i><b>${esc(m.title)}</b></span></button>`).join('')}<p class="mut sm">From your own choices. Tomorrow you can compare more.</p>`}</div>`;
}

/* ---------- a word about a food ---------- */
const box = (k, own) => { const L = X.talk.of(k), t = X.talk.topic(k); return `<div class="cmt" data-k="${k}"${own ? ' data-own="1"' : ''}>${L.length > 3 && t ? `<button class="b q sm" data-a="topicof" data-id="${esc(t.p.id)}"><span>All ${L.length} comments</span></button>` : ''}${L.slice(-3).map(p => X.talk.post(p)).join('')}<label><b>What do you think about it?</b><textarea class="fld"${own ? ' id="cm"' : ''} rows="2" maxlength="2000" placeholder="Taste, a tip, a question, a study"></textarea></label><div class="row"><button class="b s" data-a="comment" data-k="${k}">Post</button><span class="mut sm">${X.writes() ? 'Everybody who opens this page can read it.' : 'It stays on this phone.'}</span></div></div>`; };
const fresh = k => document.querySelectorAll('.cmt').forEach(e => { if (e.dataset.k === k) e.outerHTML = box(k, e.dataset.own); }), drop = ACT.delpost;
Object.assign(ACT, {
  dayq: b => { const q = today(); if (!q || S.daily?.d === day()) return; const yes = b.dataset.k === best2(q) ? 1 : 0, o = S.daily || { hit: 0, all: 0 }; S.daily = { d: day(), v: b.dataset.k, hit: o.hit + yes, all: o.all + 1 }; X.keep(); X.talk.draw(); },
  duel: b => { const p = pair(), D = box2(); if (!p) return; if (D.d !== day()) { D.d = day(); D.n = 0; } D.n++; D.p = [...D.p, p[2]].slice(-400); [p[0], p[1]].forEach((m, i) => { const w = D.w[key(m)] || [0, 0]; D.w[key(m)] = [w[0] + (i === +b.dataset.v ? 1 : 0), w[1] + 1]; }); X.keep(); X.talk.draw(); },
  comment: async b => { const k = b.dataset.k, t = b.closest('.cmt').querySelector('textarea').value.trim(); if (!t || b.disabled) return; b.disabled = true; await X.talk.say(k, t); if (X.talk.of(k).some(p => p.text === t)) fresh(k); else b.disabled = false; },
  delpost: async b => { const k = b.closest('.cmt')?.dataset.k, sure = b.dataset.sure; await drop(b); if (k && sure) fresh(k); }
});
window.DAYQ = { cards: () => quiz() + duel(), box, today };
}
