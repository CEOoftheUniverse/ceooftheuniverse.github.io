// The rematch: one meal in two versions, three times each. The diary counts which one was enjoyed more. No AI, no cost, works offline.
// The turns are ordinary meals with m.rm = { id, v }, so changing or deleting them in the diary works by itself.
{
let joy = 50; // where the finger left the slider: the page is drawn again when the diary syncs
const X = window.FOOD, { $, esc, R, S, clamp, num, mine, push, ACT, BY } = X, H = 36e5, D = 24 * H, N = 3;
const now = () => S.rm && !S.rm.end ? S.rm : null, turns = r => Object.values(S.meals).filter(m => m.rm?.id === r.id).sort((a, b) => a.at - b.at), side = (r, v) => turns(r).filter(m => m.rm.v === v), done = (r, v) => side(r, v).filter(m => m.joy != null);
// First X Y Y X X Y: so that being new, or getting used to it, counts less. After a deleted meal the side that lacks one comes next.
const next = r => { const a = side(r, 'a').length, b = side(r, 'b').length, o = r.first === 'a' ? 'abbaab' : 'baabba'; return a > b ? 'b' : b > a ? 'a' : o[a + b] || 'a'; };
const over = r => done(r, 'a').length >= N && done(r, 'b').length >= N, avg = L => L.reduce((s, m) => s + m.joy, 0) / L.length, open = r => turns(r).filter(m => m.joy == null).at(-1);
const say = L => [].concat(L || []).map(x => `<span>${esc(x)}</span>`).join(' · '), VER = { a: 'Version A: as always', b: 'Version B' }, names = (r, v) => v === 'a' ? `<b>${VER.a}</b>` : `<b>${VER.b}</b>: ${say(r.ch)}`;

function card() { // on the start page: whose turn it is, then the joy, then the result
  const r = now(); if (!r) return ''; const L = turns(r), o = open(r), last = L.at(-1), head = `<h3><span>Rematch:</span> <span>${esc(r.t)}</span></h3>`, box = x => `<div class="card" id="rmcard" style="margin-bottom:12px;text-align:start">${x}</div>`;
  if (over(r)) return box(`${head}<p style="margin:6px 0 10px">Both versions had their three turns.</p><button class="b p s" data-a="rmresult">See the result</button>`);
  if (o) return box(`${head}<p style="margin:6px 0 4px">${names(r, o.rm.v)}</p><div class="row" style="justify-content:space-between"><b>How much do you enjoy it?</b><b class="pj" id="rmv">${joy}</b></div><input type="range" id="rmj" min="0" max="100" step="5" value="${joy}" aria-label="How much do you enjoy it?"><button class="b p s" data-a="rmjoy">Save</button>`);
  if (last && Date.now() - last.at < 3 * H) return ''; return box(`${head}<p style="margin:6px 0 2px"><span>Turn ${L.length + 1} of ${2 * N}.</span> ${names(r, next(r))}</p><p class="mut sm" style="margin-bottom:10px">The earlier numbers stay hidden until the end, so that they do not influence you.</p><div class="row"><button class="b p s" data-a="rmeat">I eat it now</button><button class="b q" data-a="rmstop">Stop the rematch</button></div>`);
}
function result(r) {
  const a = done(r, 'a').slice(0, N), b = done(r, 'b').slice(0, N), x = R(avg(a)), y = R(avg(b)), gap = Math.abs(avg(a) - avg(b)), w = gap < 10 ? '' : avg(b) > avg(a) ? 'b' : 'a', full = L => [L.filter(m => m.after?.h > 0).length, L.filter(m => m.after?.h != null).length], fa = full(a), fb = full(b);
  return { w, x, y, text: w ? `You enjoy version ${w.toUpperCase()} more: ${Math.max(x, y)} against ${Math.min(x, y)}.` : `Close, no clear winner: ${Math.max(x, y)} against ${Math.min(x, y)}.`, full: fa[1] && fb[1] ? `Still full after two hours: version A ${fa[0]} of ${fa[1]} times, version B ${fb[0]} of ${fb[1]} times.` : '' };
}
function show() { const r = S.rm; if (!r || !over(r)) return; const o = result(r); X.sheet(`<h2 style="padding-inline-end:44px">${esc(r.t)}</h2><p style="font-size:20px"><b>${o.text}</b></p><div style="display:grid;gap:10px">${['a', 'b'].map(v => `<div><p>${names(r, v)}</p>${X.bar('Joy', v === 'a' ? o.x : o.y)}</div>`).join('')}</div>${o.full ? `<p>${o.full}</p>` : ''}<p class="mut sm">Three meals each are a hint, not a proof.</p><button class="b p" data-a="rmend">Done</button>`); }

/* ---------- start one ---------- */
let pickd = null, want = null;
const mine5 = () => { const G = {}; Object.values(S.meals).forEach(m => { if (!m.items?.length || m.rm || Date.now() - m.at > 60 * D) return; const g = G[m.title.toLowerCase()] ??= { n: 0, m }; g.n++; if (m.at >= g.m.at) g.m = m; }); return Object.values(G).sort((a, b) => b.n - a.n || b.m.at - a.m.at).slice(0, 5).map(g => g.m); };
const words = t => t.i != null ? [t.text, t.sub] : [t.text], clone = L => L.map(({ x, y, g0, ...i }) => ({ ...i, g: g0 || i.g }));
function change(items, t) { const L = clone(items); if (!t || !('gain' in t)) return L; const one = k => ({ k, name: BY[k].en, g: t.g || BY[k].s || 50, sure: 100, cook: 'raw' }); if (t.cook) L[t.i].cook = 'boiled'; else if (t.i != null) L[t.i] = { ...one(t.k), g: L[t.i].g }; else L.push(one(t.k)); return L; }
function start() {
  const L = mine5(), m = L.find(x => x.id === pickd), T = m ? X.tips(m).slice(0, 2) : []; X.sheet(`<h2 style="padding-inline-end:44px">The rematch</h2><p>One meal in two versions, three times each. Then you see which one you enjoy more and which one keeps you full.</p>
  ${L.length ? `<h3>Which meal?</h3><div class="chips">${L.map(x => `<button class="chip" data-a="rmpick" data-id="${esc(x.id)}" aria-pressed="${x.id === pickd}">${esc(x.title)}</button>`).join('')}</div>` : '<p class="card sm">Save a meal in your diary first. Then you can start one with it.</p>'}
  ${m ? `<h3>What is different in version B?</h3><div class="chips">${T.map((t, i) => `<button class="chip" data-a="rmtip" data-i="${i}" aria-pressed="${want?.text === t.text}"><span>${say(words(t))}</span></button>`).join('')}</div><input class="fld" id="rmw" maxlength="60" autocomplete="off" placeholder="Or in your own words: less oil, with oats" aria-label="Or in your own words" value="${esc(want && !('gain' in want) ? want.text : '')}"><button class="b p" data-a="rmgo">Start</button><p class="mut sm">Change only one thing. Eat both versions at about the same time of day.</p>` : ''}`);
}
const diaryCard = () => { const r = S.rm; if (now()) return ''; return Object.keys(S.meals).length ? `<div class="card" id="rmdiary" style="margin-top:14px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div><h3>The rematch</h3><p class="mut sm" style="margin-top:4px">${r?.end ? `<span>${esc(r.t)}</span>: <span>${esc(r.end)}</span>` : 'Which version of a meal do you really enjoy more?'}</p></div><button class="b s" data-a="rmstart">Start</button></div></div>` : ''; };
const draw = () => { if (X.tab === 'rate' && !X.M) X.renderRate(); if (X.tab === 'diary') X.renderDiary(); };
document.addEventListener('input', e => { if (e.target.id === 'rmj') { joy = clamp(num(e.target.value), 0, 100); $('#rmv').textContent = joy; } if (e.target.id === 'rmw') { const v = e.target.value.replace(/\s+/g, ' ').trim(); want = v ? { text: v } : null; document.querySelectorAll('[data-a=rmtip]').forEach(b => b.setAttribute('aria-pressed', 'false')); } });

Object.assign(ACT, {
  rmstart: () => { pickd = want = null; start(); }, rmpick: b => { pickd = b.dataset.id; want = null; start(); }, rmtip: b => { want = X.tips(S.meals[pickd])[+b.dataset.i]; start(); },
  rmgo: () => { const m = S.meals[pickd]; if (!m) return; if (!want) return X.toast('Say first what is different in version B.'); S.rm = { id: 'r' + Date.now().toString(36), t: m.title.slice(0, 80), a: clone(m.items), b: change(m.items, want), ch: words(want), first: Math.random() < .5 ? 'a' : 'b' }; mine(); X.close(); X.go('rate'); draw(); X.toast('Your next turn waits on the start page.'); },
  rmeat: () => { const r = now(); if (!r || open(r)) return; const v = next(r), t = Date.now(), m = { id: 'm' + t.toString(36) + 'v', at: t, u: t, title: `${r.t} · ${v.toUpperCase()}`, type: 'meal', items: JSON.parse(JSON.stringify(r[v])), joy: null, remark: '', after: null, left: null, rm: { id: r.id, v } }; S.meals[m.id] = m; joy = 50; push(m.id); draw(); X.toast('It is in your diary now.'); },
  rmjoy: () => { const r = now(), m = r && open(r); if (!m) return; m.joy = joy; m.u = Date.now(); push(m.id); draw(); X.toast(over(r) ? 'That was the last turn.' : 'Saved. The next turn comes with the next meal.'); },
  rmresult: show, rmend: () => { const r = S.rm; if (r && over(r)) { r.end = result(r).text; mine(); } X.close(); draw(); }, rmstop: b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to stop'; return; } S.rm = null; mine(); draw(); X.toast('Stopped. The meals stay in your diary.'); }
});
window.REMATCH = { card, diaryCard, next, turns, result };
}
