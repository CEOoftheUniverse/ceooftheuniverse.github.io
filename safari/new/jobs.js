// Every reading that is not a meal runs beside the page as well, never in front of it: small print, packs at home, offers, a label, a cart, a menu, a bracelet, notes, the web, leftovers.
// One line above the menu says what is being read, the same on every page. Whoever waits sees the result at once. Whoever has gone on gets a quiet line with “Show”.
{
const X = window.FOOD, { esc, ACT } = X, L = [], bar = document.createElement('div'); let seq = 0, touched = 0; bar.id = 'jobs'; document.body.append(bar);
const first = () => AI.inside() && !Object.keys(X.S.meals).length ? '<small>Claude may ask you first if this app can use it.</small>' : '';
const line = j => `<div class="job" data-st="${j.st}" data-id="${j.id}">${PAL.svg(j.st === 'work' ? 'look' : j.st === 'done' ? 'happy' : 'ok')}<div role="status"><span>${esc(j.text)}</span>${j.st === 'work' ? first() : ''}</div>${j.st === 'done' ? '<button class="b p s" data-a="jobshow">Show</button>' : j.st === 'fault' && j.again ? '<button class="b p s" data-a="jobagain">Try again</button>' : ''}<button class="st2" data-a="jobstop" aria-label="${j.st === 'work' ? 'Stop reading' : 'Close'}">×</button></div>`;
const draw = () => { bar.innerHTML = L.map(line).join(''); document.documentElement.dataset.jobs = L.length || ''; }, get = b => L.find(j => j.id === b.closest('.job').dataset.id), drop = j => { const i = L.indexOf(j); if (i >= 0) L.splice(i, 1); draw(); };
['pointerdown', 'keydown'].forEach(t => addEventListener(t, e => { if (!e.target.closest?.('#jobs')) touched = Date.now(); }, true));
// done(text, show): what was found, and what a tap on “Show” opens. fail(error, again): one sentence, and the same photo once more.
function start(text) {
  X.close(); const c = new AbortController(), j = { id: 'j' + ++seq, t: Date.now(), st: 'work', text, signal: c.signal, stop: () => { c.abort(); drop(j); }, on: () => L.includes(j) };
  j.done = (text, show) => { if (!j.on()) return; if (touched <= j.t && !document.hidden && !document.querySelector('dialog[open]')) { drop(j); return show(); } Object.assign(j, { st: 'done', text, show }); draw(); };
  j.fail = (e, again) => { if (!j.on()) return; if (e?.code === 'cancelled') return drop(j); if (e instanceof Error) setTimeout(() => { throw e; }); Object.assign(j, { st: 'fault', text: X.SAY[e?.code] || 'I could not read this photo. Please try once more.', again }); draw(); };
  L.push(j); draw(); return j;
}
// One quiet line for something that is ready and that nobody is waiting for.
function tell(text, show) { const j = { id: 'j' + ++seq, t: Date.now(), st: 'done', text, show, stop: () => drop(j) }; L.push(j); draw(); return j; }
Object.assign(ACT, { jobstop: b => get(b)?.stop(), jobshow: b => { const j = get(b); drop(j); j.show(); }, jobagain: b => { const j = get(b); drop(j); j.again(); } });
window.JOBS = { start, tell, get on() { return L.length; } };
}
