// Reading never blocks the app. A photo becomes a small card at once, the page stays free, and the answer fills the card when it is there.
// One entry of S.soon, the newest first: { id, t: when it came in, at: when the photo was taken, guess, from, text, n: number of pictures, in: 1 once they are stored, u: small picture, tries, wait: until when it rests,
//   kept: foods that were tapped by hand before the AI was asked once more, st: work | ready | check | fault, code: what went wrong, m: the answer that still waits for a look (check), mid: the meal in the diary (ready), end }
// The pictures lie in the box “queue” under the id of the entry, so that a closed page loses nothing.
{
const X = window.FOOD, { $, esc, R, S, ACT } = X, LANES = 2, TRIES = 3, FRESH = 6e5, LONG = 15e4;
const all = () => S.soon ||= [], get = id => all().find(e => e.id === id), hold = {}, stops = {}, full = {}, busy = new Set(); // hold: what only this visit knows of an entry. full: answers with their large picture
let seq = 0, touched = 0, press = 0, late = 0, gone = null, clock = 0;
const chat = () => window.FACE?.now() === 'chat', off = id => { S.soon = all().filter(e => e.id !== id); stops[id]?.abort(); delete hold[id]; delete full[id]; PICS.del('queue', id); X.keep(); };
const why = c => c === 'lost' ? 'This photo was not copied before the page closed. Please add it again.' : X.SAY[c] || (/images_unavailable|sampling_disabled/.test(c) ? X.SAY.noimages : X.SAY.failed);
// An answer stays on the start page for ten minutes, three at most. In the diary it stays for good.
const prune = () => { let k = 0; S.soon = all().filter(e => e.st === 'thing' ? Date.now() - e.end < FRESH && S.things?.some(t => t.id === e.thing) : e.st !== 'ready' || S.meals[e.mid] && (window.LONGER?.on(e.mid) || Date.now() - e.end < FRESH && ++k <= 3)); }; // a meal that is still being thought about keeps its card

/* ---------- a photo comes in ---------- */
// o: { pics: () => the photos, text, from, at, guess, when: a promise of { at, guess }, u: small picture, roll: all photos of this meal, kept: foods that were tapped before }
async function add(o) {
  const e = { id: 's' + Date.now().toString(36) + (seq++ % 36).toString(36) + R(Math.random() * 1295).toString(36), t: Date.now(), at: o.at || Date.now(), ...(o.guess ? { guess: 1 } : {}), st: 'work', tries: 0, from: o.from || '', text: o.text || '', u: o.u || '', ...(o.kept ? { kept: o.kept } : {}) };
  hold[e.id] = { roll: o.roll }; touched = 0; flat = false; X.lay(); X.M = null; S.soon = [e, ...all()]; X.keep(); X.close(); X.go('rate'); scrollTo(0, 0); window.VITA?.warm();
  try {
    if (o.when) Object.assign(e, await o.when); const P = (await o.pics?.() || []).filter(Boolean); if (!P.length && !e.text) throw { code: 'image_rejected' }; if (!get(e.id)) return;
    if (P.length) { e.n = P.length; e.u ||= await MANY.shrink(P[0], 240, .62).then(MANY.url); await PICS.put('queue', e.id, P); } if (!get(e.id)) return PICS.del('queue', e.id); e.in = 1; X.keep(); paint(); pump();
  } catch (x) { off(e.id); X.toast(X.SAY.image_rejected); paint(); }
}
function pump() { for (const e of [...all()].reverse()) { if (busy.size >= LANES) return; if (e.st === 'work' && e.in && !busy.has(e.id) && !(e.wait > Date.now())) work(e); } }
async function work(e) {
  busy.add(e.id); const c = stops[e.id] = new AbortController(), t = setTimeout(() => c.abort(), LONG), say = names => { if (!names.length) return; hold[e.id] = { ...hold[e.id], names }; const b = $(`[data-so="${e.id}"]`); if (b) b.innerHTML = found(e); };
  try {
    const P = e.n ? await PICS.get('queue', e.id) : []; if (e.n && !P) throw { code: 'lost' }; const m = await X.see(P, e.text, e.from, { signal: c.signal, say }); if (!get(e.id) || e.st !== 'work') return; if (e.re) { delete e.re; return; }
    m.at = e.at; if (e.guess) m.guess = 1; if (hold[e.id]?.roll) X.withRoll(m, hold[e.id].roll); X.withBig(m, P, e.text); finish(e, m);
  } catch (x) {
    if (!get(e.id) || e.st !== 'work') return; if (e.re) { delete e.re; delete e.wait; return; } /* one more photo came: read again with all of them */ if (x?.code === 'thing') { delete e.code; delete e.wait; e.thing = THING.keep(e.id, x.thing, e.u); e.st = 'thing'; e.end = Date.now(); if (e.n) PICS.del('queue', e.id); if (idle() && !touched) setTimeout(() => THING.open(e.thing), 60); return; } const code = x?.code || 'failed'; if (!x?.code && x instanceof Error) setTimeout(() => { throw x; });
    if (/^(offline|rate_limited)$/.test(code) && (document.hidden || ++e.tries < TRIES)) { e.wait = Date.now() + MANY.WAIT[code]; e.code = code; setTimeout(pump, MANY.WAIT[code] + 50); } else { e.st = 'fault'; e.code = code === 'cancelled' ? 'failed' : code; delete e.wait; if (idle() && (S.check || S.easy || e.kept) && !touched && !/^(image_rejected|lost)$/.test(e.code)) { X.keep(); return byHand(e); } }
  } finally { clearTimeout(t); busy.delete(e.id); delete stops[e.id]; X.keep(); paint(); pump(); }
}
const idle = () => X.tab === 'rate' && !X.M && !$('#dlg').open && !document.hidden;
// The answer goes into the diary by itself. Whoever wants to check it first, or uses the simple mode, gets it opened, but never while busy with something else.
const slim = m => ({ ...m, img: '', thumb: '' }); // the pictures of an answer that waits lie in the queue box too
function finish(e, m) {
  delete e.code; delete e.wait;
  // Spoiled food goes into no diary by itself.
  if (S.easy || S.check && !chat() || FIVE.bad(m)) { full[e.id] = m; e.st = 'check'; e.m = slim(m); PICS.put('queue', e.id, { img: m.img, thumb: m.thumb }); if (idle() && !FIVE.bad(m) && (S.easy || !touched)) open(e); return; }
  PICS.del('queue', e.id); m.id = 'm' + e.id; if (Math.abs(Date.now() - m.at) > 36e5) m.on = Date.now(); const roll = m.roll; X.store(m); if (roll) ROLL.keep(m.id, roll); if (!idle() || !chat() && scrollY > 200) X.toast(S.slow && !chat() || FIVE.labelBox(m) ? `${m.title} is in your diary.` : `${m.title} is in your diary: ${R(X.score(m).total)} of 100.`);
  if (chat()) return off(e.id); e.mid = m.id; e.st = 'ready'; e.end = Date.now(); prune();
}
async function open(e) { const m = full[e.id] || { ...JSON.parse(JSON.stringify(e.m)), ...(await PICS.get('queue', e.id) || { img: e.u, thumb: e.u }) }; if (!get(e.id)) return; m.soon = e.id; X.M = m; X.go('rate'); scrollTo(0, 0); }
let flat = false; // folded: one line each, below the photo buttons
const next = () => { const e = all().find(e => e.st === 'check'); if (e && S.easy && idle()) open(e); };
async function byHand(e, note = why(e.code)) { const P = e.n ? await PICS.get('queue', e.id) || [] : [], [a, ...more] = P; HAND.open(a || null, e.text, { at: e.at, ...(e.guess ? { guess: 1 } : {}), from: e.from, more, soon: e.id, ...hold[e.id], ...(e.kept ? { kept: e.kept } : {}) }, note); }

/* ---------- what the person sees ---------- */
const found = e => { const n = hold[e.id]?.names; return n?.length ? `<span>Found so far:</span> <span translate="no">${esc(n.slice(-4).join(', '))}</span>` : `<span>${e.wait > Date.now() ? e.code === 'rate_limited' ? 'Claude asked for a short break. I go on by myself in a minute.' : 'No connection just now. I go on by myself as soon as it is back.' : Object.keys(S.meals).length || !AI.inside() ? 'You can go on, or close the app.' : 'Claude may ask you first if this app can use it.'}</span>`; };
const face = (e, mood) => `<span class="sop">${e.u ? `<img src="${esc(e.u)}" alt="">${mood ? PAL.svg(mood) : ''}` : PAL.svg(mood || 'ok')}</span>`, cross = (e, t) => `<button class="st2" data-a="soonstop" data-id="${e.id}" aria-label="${t}">×</button>`, act = (e, a, t, p = '') => `<button class="b s${p}" data-a="${a}" data-id="${e.id}">${t}</button>`;
const PLUS = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M13 6H9.500L8 8H4v11h16v-7"/><circle cx="12" cy="13" r="3.200"/><path d="M19 3v6M16 6h6"/></svg>', plus = e => e.n && e.n < 4 ? `<button class="st2 pls" data-a="soonmore" data-id="${e.id}" aria-label="One more photo of this meal">${PLUS}</button>` : '';
const busyText = e => e.n || !e.text ? 'I am looking at your photo.' : 'I am reading your words.', faultRow = e => e.code === 'lost' ? '<button class="b s" data-a="album">My photos</button>' : act(e, 'soonretry', 'Try again', ' p') + act(e, 'soonhand', 'Tap the foods');
function card(e, i) { // the newest one with all five lines, the others with one
  if (e.st === 'thing') return THING.card(e);
  if (e.st === 'work') return `<article class="card so" data-st="work" data-id="${e.id}">${face(e, 'look')}<div role="status"><b>${busyText(e)}</b><p class="mut sm" data-so="${e.id}">${found(e)}</p></div><div class="so2">${cross(e, 'Stop reading')}${plus(e)}</div>${e.wait > Date.now() ? `<div class="row sor">${act(e, 'soonhand', 'Tap the foods')}</div>` : ''}${i ? '' : FIVE.empty()}</article>`;
  if (e.st === 'fault') return `<article class="card so" data-st="fault" data-id="${e.id}">${face(e)}<div role="status"><b>${esc(why(e.code))}</b></div>${cross(e, 'Remove this photo')}<div class="row sor">${faultRow(e)}</div></article>`;
  const m = e.st === 'check' ? e.m : S.meals[e.mid]; if (!m) return '';
  const snail = S.slow && !i && e.st === 'ready' && !e.seen && !FIVE.bad(m) && FIVE.slow(m, e.step || 0, e.id); if (snail) return `<article class="card so" data-st="ready" data-id="${e.id}">${face(e)}<button class="sob" data-a="soonopen" data-id="${e.id}"><b>${esc(m.title)}</b><span class="mut sm">In your diary</span></button>${snail}</article>`;
  const bad = FIVE.bad(m), s = X.score(m), q = bad ? null : m.ask, l = i ? '' : FIVE.labelBox(m), first = FIVE.lines(m).find(r => r.k !== 'swap')?.t || '', more = !(i || l || bad), vt = more && window.VITA?.box(m) || '', sg = more && window.SUGAR?.box(m) || '', w = more && window.CHEER?.say(m); // with the vitamins there, the hill of blood sugar stands below the buttons: the way to everything stays on the first screen
  return `<article class="card so" data-st="${e.st}" data-id="${e.id}">${face(e, w ? w.mood : '')}<button class="sob" data-a="soonopen" data-id="${e.id}"><b>${esc(m.title)}</b>${i ? `<span class="sm">${first}</span>` : w ? `<span class="chw">${w.t}</span>` : e.st === 'ready' ? '<span class="mut sm">In your diary</span>' : ''}</button>${l || bad ? '' : `<span class="num">${R(s.total)}</span>`}${l}${window.PILLS?.box(m) || ''}${e.st === 'ready' ? LONGER.box(m) : ''}${i ? '' : FIVE.html(m, e.id)}${vt || sg}
    ${q ? `<div class="soq"><p><b>${esc(q.q)}</b></p><div class="chips">${q.opts.map((o, i) => `<button class="chip" data-a="soonask" data-id="${e.id}" data-i="${i}">${esc(o[0])}</button>`).join('')}</div></div>` : ''}<div class="row sor">${e.st === 'check' ? bad ? act(e, 'soonstop', 'Not eaten', ' p') + act(e, 'soonopen', 'Everything about it', ' q') : act(e, 'soonopen', 'Check and save', ' p') + act(e, 'soonstop', 'Not eaten', ' q') : act(e, 'soonopen', 'Everything about it') + (bad ? '' : LONGER.button(m)) + (w ? '<span class="mut sm">In your diary</span>' : '') + act(e, 'soonout', 'Not eaten', ' q')}</div>${vt && sg}${e.seen === 2 ? `<p class="mut sm soq">${S.snail === 1 ? 'Your first point of patience.' : `<span>One more point of patience, ${S.snail} in all.</span>`}</p>` : ''}</article>`;
}
const cards = () => { prune(); if (chat()) return ''; return (gone ? `<p class="card sm row soo"><span>${esc(gone.m.title)}</span> <span>is out of your diary.</span><button class="b s" data-a="soonback">Put it back</button></p>` : '') + all().map((e, i) => card(e, flat ? i + 1 : i)).join(''); };
// In the chat the photo stands on the right like every other one, and the helper answers on the left.
const talk = () => all().filter(e => /work|fault|thing/.test(e.st)).reverse().map(e => e.st === 'thing' ? THING.card(e) : `<div class="so" data-st="${e.st}" data-id="${e.id}"><div class="cb me">${e.u ? `<img src="${esc(e.u)}" alt="">` : `<p>${esc(e.text)}</p>`}</div><div class="cb">${e.st === 'work' ? `<div class="row" role="status">${PAL.svg('look')}<span><b>${busyText(e)}</b><br><span class="mut sm" data-so="${e.id}">${found(e)}</span></span></div>${e.wait > Date.now() ? act(e, 'soonhand', 'Tap the foods') : ''}${act(e, 'soonstop', 'Stop', ' q sl')}` : `<p>${esc(why(e.code))}</p><div class="row">${faultRow(e)}${act(e, 'soonstop', 'Remove', ' q')}</div>`}</div></div>`).join('');

// A finger on the screen holds the drawing for a second and a half at most: when the camera closes under it, some phones never report that it was lifted.
// A new card must not push away what somebody is just reading or about to tap: the page is drawn anew, but the first thing on the screen keeps its place, and never under a finger.
const key = b => [b.tagName, b.dataset.a || b.textContent, b.dataset.id || b.dataset.v || b.dataset.k || ''].join('|'), seen = () => [...$('#v-rate').querySelectorAll('[data-a],h1,h2,h3')].filter(b => !b.closest('#soon') && b.getClientRects().length);
function paint() {
  const t = $('nav.tabs a[href="#rate"]'); if (t) t.dataset.dot = X.tab !== 'rate' && all().some(e => /check|fault/.test(e.st)) ? 1 : ''; if (X.tab !== 'rate' || X.M) return; const held = press && 1500 - (Date.now() - press); if (held > 0) { clearTimeout(late); late = setTimeout(lift, held); return; }
  const a = scrollY > 40 ? seen().find(b => b.getBoundingClientRect().top > 60) : null, k = a && key(a), n = a && seen().filter(b => key(b) === k).indexOf(a), y = a?.getBoundingClientRect().top; X.renderRate(); if (!a || chat()) return; const b = seen().filter(b => key(b) === k)[n]; if (b) scrollBy(0, b.getBoundingClientRect().top - y);
}
const lift = () => { press = 0; if (late) { clearTimeout(late); late = 0; paint(); } }; addEventListener('pointerdown', () => { press = Date.now(); touched = 1; }, true); addEventListener('keydown', () => { touched = 1; }, true); ['pointerup', 'pointercancel'].forEach(t => addEventListener(t, () => setTimeout(lift, 60), true));
const wake = () => { if (document.hidden) return; all().forEach(e => { if (e.st === 'work') delete e.wait; }); pump(); }; addEventListener('online', wake); document.addEventListener('visibilitychange', wake);

// Another side of the same plate: it joins the photo that is being read, and Claude looks at both together. If the answer was quicker, it becomes a card of its own.
let side = ''; async function more(L) {
  const e = get(side); if (!e || e.st !== 'work' || !e.n) return X.take(L, 'meal'); const B = (await Promise.all(L.slice(0, 3).map(f => X.small(f, 1568, .86).then(X.toBlob).catch(() => null)))).filter(Boolean); if (!B.length) return X.toast(X.SAY.image_rejected);
  const P = await PICS.get('queue', e.id); if (!P || get(side)?.st !== 'work') return X.take(L, 'meal'); const all = [...P, ...B].slice(0, 4); await PICS.put('queue', e.id, all); e.n = all.length; if (stops[e.id]) { e.re = 1; stops[e.id].abort(); } X.keep(); X.go('rate'); paint();
}
const forget = () => { clearTimeout(clock); gone = null; $('.soo')?.remove(); };
Object.assign(ACT, {
  slownext: b => { const e = get(b.dataset.id), m = e && S.meals[e.mid]; if (!m || e.seen) return; e.step = (e.step || 0) + 1; if (e.step >= FIVE.steps(m).length) { e.seen = 2; S.snail = (S.snail || 0) + 1; } X.keep(); paint(); }, slowall: b => { const e = get(b.dataset.id); if (e) { e.seen = 1; X.keep(); paint(); } },
  soonmore: b => { side = b.dataset.id; X.pick('more', 1); }, soonstop: async b => { const e = get(b.dataset.id); if (e?.st !== 'work' || !e.kept) { off(b.dataset.id); paint(); return pump(); } Object.assign(e, { st: 'fault', code: 'failed' }); stops[e.id]?.abort(); while (get(e.id) && !e.in) await new Promise(r => setTimeout(r, 60)); if (get(e.id)) { X.keep(); byHand(e, ''); } }, soonretry: b => { const e = get(b.dataset.id); if (!e) return; Object.assign(e, { st: 'work', tries: 0 }); delete e.code; touched = 0; X.keep(); paint(); pump(); }, soonhand: b => { const e = get(b.dataset.id); if (!e) return; if (e.st === 'work') { e.st = 'fault'; delete e.wait; stops[e.id]?.abort(); X.keep(); } byHand(e); }, // from now on the person does it, nothing is read meanwhile
  soonopen: b => { const e = get(b.dataset.id); if (!e) return; if (e.st === 'check') return open(e); const id = e.mid; off(e.id); ACT.open({ dataset: { id } }); },
  soonask: b => { const e = get(b.dataset.id), m = e && (e.st === 'check' ? full[e.id] || e.m : S.meals[e.mid]); if (!m?.ask) return; X.settle(m, +b.dataset.i); if (e.st === 'check') e.m = slim(m); else { m.u = Date.now(); X.push(m.id); } X.keep(); paint(); },
  soonout: b => { const e = get(b.dataset.id), m = e && S.meals[e.mid]; if (!m) return; forget(); gone = { e: { ...e }, m }; delete S.meals[m.id]; X.push(m.id); off(e.id); paint(); clock = setTimeout(forget, 12e3); },
  soonback: () => { if (!gone) return; const { e, m } = gone; forget(); m.u = Date.now(); S.meals[m.id] = m; X.push(m.id); S.soon = [e, ...all()]; X.keep(); paint(); }
});
document.addEventListener('change', e => { if (e.target.id === 'after') { S.check = e.target.value === '1'; S.slow = e.target.value === '2' ? 1 : 0; X.keep(); } if (e.target.id === 'burst') { S.burst = +e.target.value; X.keep(); } });
// After a closed page: what was copied is read now, what was not is named.
function back() { all().forEach(e => { if (e.st !== 'work') return; delete e.wait; if (!e.in) { e.st = 'fault'; e.code = 'lost'; } }); prune(); X.keep(); if (all().length) paint(); pump(); }
window.SOON = { fold: () => { flat = all().length > 0; }, get folded() { return flat && all().length > 0 && !chat(); }, get busy() { return busy.size > 0; }, add, more, cards, talk, back, next, paint, meal: id => { const e = get(id); return e ? e.st === 'check' ? full[id] || e.m : S.meals[e.mid] : null; }, any: () => { prune(); return !chat() && all().length > 0; }, key: () => all().map(e => e.id + e.st + (e.wait ? 1 : 0)).join(), out: id => off(id), set: () => `<label class="set"><b>After a photo</b><select class="fld" id="after"><option value="0">Straight into the diary</option><option value="1"${S.check ? ' selected' : ''}>Let me check it first</option>${chat() ? '' : `<option value="2"${S.slow && !S.check ? ' selected' : ''}>Slowly with the snail, one thing at a time</option>`}</select></label><label class="set"><b>Camera</b><select class="fld" id="burst"><option value="0"${S.burst ? '' : ' selected'}>One photo is enough, then it goes on</option><option value="1"${S.burst ? ' selected' : ''}>Stays open until I tap “Done”</option></select></label>` };
}
