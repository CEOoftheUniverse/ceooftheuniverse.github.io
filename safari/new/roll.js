// Photos that belong together. The time the camera wrote into each photo decides; where it cannot, one question with the pictures does.
// For one meal Claude reads up to twelve pictures, fewer where it takes fewer. Every other picture stays visible, only pale.
{
const X = window.FOOD, { $, R, S, ACT } = X, NEAR = 9e5, SEE = 12, SHOW = 15, BIG = 60; let most = SEE, wait = null, last = null;
// How many pictures one question may carry is Claude's rule, so it is looked up. This asks nobody and costs nothing.
const look = () => window.AI.open(S.way).then(s => s?.limits()).then(l => most = Math.min(SEE, l?.images?.maxCount || SEE)).catch(() => most);
const few = (L, max = most) => L.length <= max ? [...L] : max < 2 ? L.slice(0, 1) : Array.from({ length: max }, (_, i) => L[R(i * (L.length - 1) / (max - 1))]); // evenly spread, always with the first and the last
const thumb = async x => { try { x.u ||= await MANY.url(await MANY.shrink(x.b || (MANY.film(x.f) ? (await MANY.frames(x.f, 1))[0] : x.f), 132, .62)); } catch (e) { x.u = ''; } };

// Files from “My photos”. Taken within a quarter of an hour: one meal at once. Otherwise the person says it, with the pictures in view.
// wait = { L: all photos, first those with a time, in its order; cut: where a new meal begins; room: how many are shown; hand: 1 once the person has marked something }
const groups = w => w.L.reduce((G, x, i) => (i && !w.cut.has(i) ? G.at(-1).push(x) : G.push([x]), G), []);
async function take(files) {
  const A = []; for (let i = 0; i < files.length; i += 24) A.push(...await Promise.all(files.slice(i, i + 24).map(async f => { const [at, sure] = await MANY.when(f); return { f, at, sure }; }))); await look();
  const D = A.filter(x => x.sure).sort((a, b) => a.at - b.at), U = A.filter(x => !x.sure), L = [...D, ...U], cut = new Set(D.flatMap((x, i) => i && x.at - D[i - 1].at > NEAR ? [i] : [])); if (D.length && U.length) cut.add(D.length);
  if (!U.length && !cut.size && L.length <= most && L.at(-1).at - L[0].at <= NEAR) return one(L);
  if (!U.length && L.length > BIG && cut.size === L.length - 1) return MANY.take(L.map(x => x.f)); // hundreds of photos whose times all lie apart need no question. Where a time is missing, the app always asks
  wait = { L, cut, room: SHOW, hand: 0 }; ask();
}
async function one(L) { // L: [{ f: file, at, sure, u: small picture }]
  await look(); const want = few(L), size = want.length > 4 ? 1280 : 1568, cut = async x => { try { return x.b = MANY.film(x.f) ? (await MANY.frames(x.f, 1))[0] : await MANY.shrink(x.f, size, .86); } catch (e) { return null; } };
  const roll = { L }, x = L[0]; X.look({ from: 'taps', u: x.u || '', roll, ...(x.sure ? { at: x.at } : x.at && Date.now() - x.at > 36e5 ? { at: x.at, guess: 1 } : {}), pics: async () => { const P = []; for (const x of want) { const b = await cut(x); if (b) P.push(b); } (async () => { for (const x of L) await thumb(x); const e = $('.rl'); if (e && X.M?.roll === roll) e.outerHTML = strip(X.M); })(); return P; } });
}
const taken = t => LANG.when(new Date(t), { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), day = t => LANG.when(new Date(t), { weekday: 'short', day: 'numeric', month: 'short' });
let run = 0;
function ask() {
  const { L, cut, room, hand } = wait, n = L.length, G = groups(wait), by = G.length > 1 && G.length < n, bare = L.filter(x => !x.sure).length, D = L.slice(0, n - bare), me = ++run, limit = k => `${most} of ${k} photos are read.`;
  const first = hand ? by ? 'rollby' : G.length === n ? 'rolleach' : 'rollone' : by && !(bare && G.length === 2 && n <= SEE) ? 'rollby' : G.length === n || bare === n && n > SEE ? 'rolleach' : 'rollone';
  const b = (a, t, s) => `<button class="b${a === first ? ' p' : ''}" data-a="${a}"><span>${t}</span>${s ? `<small>${s}</small>` : ''}</button>`, pic = (x, i) => { const im = `<img alt="" data-n="${i}"${x.u ? ` src="${x.u}"` : ''}>`; return i ? `<button class="rp" data-a="rollmark" data-n="${i}" aria-label="${cut.has(i) ? `Photo ${i + 1}: join it with the meal before` : `Photo ${i + 1}: a new meal begins here`}">${im}</button>` : `<span class="rp">${im}</span>`; };
  // Before the photos are marked they stand by day, those without a time on their own. Afterwards they stand as the meals they will be.
  const own = by ? G : L.reduce((A, x) => { const k = x.sure ? day(x.at) : ''; if (A.at(-1)?.k !== k) A.push(Object.assign([], { k })); A.at(-1).push(x); return A; }, []), split = own.length > 1;
  let at = 0; const rows = own.map(g => { const i = at, a = L.slice(i, Math.min(i + g.length, room)); at += g.length; return a.length ? `<div class="rg">${by || split || g[0].sure && n > 1 ? `<span class="mut sm">${g[0].sure ? `<span>${by || g.length === 1 || !split ? taken(g[0].at) : day(g[0].at)}</span>` : bare < n ? '<span>Without a time</span>' : ''}${by || split && g.length > 1 ? `${g[0].sure || bare < n ? ' · ' : ''}<span>${g.length === 1 ? '1 photo' : g.length + ' photos'}</span>` : ''}</span>` : ''}<div class="rs">${a.map((x, j) => pic(x, i + j)).join('')}</div>${by && g.length > most ? `<p class="mut sm">${limit(g.length)}</p>` : ''}</div>` : ''; }).join('');
  const B = { rollby: by ? b('rollby', hand ? `${G.length} meals, as you marked them` : `${G.length} meals, by time`, hand ? '' : 'Photos taken within 15 minutes are one meal.') : '', rollone: n <= BIG || bare || !cut.size ? b('rollone', 'One meal', n > most ? limit(n) : '') : '', rolleach: b('rolleach', 'Separate meals', 'Every photo is its own meal.') };
  const when = bare === n ? '<span>No time is written in them, so only you know.</span>' : bare ? `<span>${bare === 1 ? '1 of them has no time.' : `${bare} of them have no time.`}</span>` : day(D[0].at) === day(D.at(-1).at) ? `<span>${day(D[0].at)}</span>` : `<span>${day(D[0].at)}</span> – <span>${day(D.at(-1).at)}</span>`;
  X.sheet(`<h2 style="padding-inline-end:44px">One meal or several?</h2><p><b>${n} photos.</b> ${when}</p><p class="mut sm">${!cut.size ? 'Tap a photo where a new meal begins.' : G.length === n ? 'Tap a photo to join it with the one before.' : 'Tap a photo to begin a new meal there, or to join it with the one before.'}</p><div class="rolls">${rows}${n > room ? `<button class="b q s" data-a="rollmore">${n - room === 1 ? 'and 1 more photo' : `and ${n - room} more photos`}</button>` : ''}</div><div class="acts">${B[first]}${Object.keys(B).filter(k => k !== first).map(k => B[k]).join('')}</div>`);
  (async () => { for (let i = 0; i < Math.min(n, room); i++) { const x = L[i]; if (me !== run || wait?.L !== L) return; if (x.u) continue; await thumb(x); const e = $(`.rp img[data-n="${i}"]`); if (e && x.u) e.src = x.u; } })();
}
const redo = i => { const d = $('#dlg'), y = d.scrollTop; ask(); d.scrollTop = y; if (i) $(`button.rp[data-n="${i}"]`)?.focus({ preventScroll: true }); };
const many = async (L, was) => { if (await MANY.take(L, was)) { wait = null; X.close(); return true; } }; // false while other photos are still being read

// Under the photo on the result page and in the chat: every photo of this meal, and the way back.
const strip = m => { const r = m?.roll || (m?.id && last?.id === m.id ? last.roll : null), n = r ? r.L.length : 0, u = r ? r.L.filter(x => x.b).length : 0; return n < 2 ? '' : `<div class="rl${n > 5 ? ' w' : ''}"><div class="rs">${r.L.map((x, i) => x.u || x.b ? `<img src="${x.u || ''}" class="${x.b ? '' : 'no'}" alt="">` : '').join('')}</div><button class="b q s" data-a="rollsplit" data-id="${m.id || ''}">Separate meals</button>${u < n ? `<p class="mut sm"><span>${u} of ${n} photos were read.</span> <span>The pale ones were not.</span></p>` : ''}</div>`; };
Object.assign(ACT, {
  rollby: () => wait && many(groups(wait).map(g => g.map(x => x.f))), rollmark: b => { const w = wait, i = +b.dataset.n; if (!w || !i) return; if (!w.cut.delete(i)) w.cut.add(i); w.hand = 1; redo(i); }, rollmore: () => { if (wait) { wait.room += 60; redo(); } }, rolleach: () => wait && many(wait.L.map(x => x.f)), rollone: () => { const L = wait?.L; wait = null; X.close(); if (L) one(L); },
  rollsplit: async b => { const id = b.dataset.id, r = id ? last?.id === id && last.roll : X.M?.roll, m = id && S.meals[id]; if (r && await many(r.L.map(x => x.f), m ? JSON.parse(JSON.stringify(m)) : null) && id) last = null; } // the meal as it is now goes along, so that it can come back
});
window.ROLL = { take, one, few, look, strip, NEAR, keep: (id, roll) => { last = { id, roll }; }, get most() { return most; } };
}
