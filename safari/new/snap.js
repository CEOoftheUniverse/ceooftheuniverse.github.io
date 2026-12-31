// The camera that stays on the screen: every tap is a photo at once, as many as you like, with no question in between.
// It is the one door for every camera button. Where a page gets no live camera, as inside the Claude phone app, the phone's own camera opens instead.
{
const X = window.FOOD, { $, R, S, ACT } = X, root = document.documentElement;
const MODES = { meal: 'Meal', shelf: 'Shelf', home: 'My kitchen', maker: 'Small print' }, MAX = { meal: 60, shelf: 12, home: 4, maker: 3 };
const HINT = { meal: 'One tap is enough. Tap on quickly for more photos of the same meal.', shelf: 'Every tap is a photo. I rank them all together.', home: 'Packs with their dates, or a receipt.', maker: 'Front and back of one pack.' };
const KEYS = /^(Enter| |AudioVolumeUp|AudioVolumeDown|VolumeUp|VolumeDown)$/; // also the small Bluetooth buttons for phone cameras
let has = !S.nocam, hold = false, cam = null, G = [[]], mode = 'meal', slot = 'meal', before = '', one = false, seq = 0, sel = 0, full = false, back = false, down = false, keyed = 0, light = false, asking = null, stay = false, clock = 0, reel = 0, left = 0; const ONE = 700; // one photo is enough: without a second tap in this time the app goes on by itself

const stage = document.createElement('div'), el = document.createElement('div'); stage.id = 'stage'; stage.hidden = true; document.body.append(stage); el.id = 'snap';
el.innerHTML = `<div class="sn-v" data-a="snapview"><video playsinline muted autoplay></video><i class="sn-f"></i><span class="sn-on"><i></i><span>Live</span></span><button class="sn-x" data-a="snapclose" aria-label="Close the camera">×</button><button class="sn-l" data-a="snaplight" aria-label="Light" hidden>☀</button><button class="sn-go" id="go" data-a="snapgo">${window.PAL?.svg('happy') || ''}<span class="b p">Take a photo</span></button><button class="sn-c" data-a="snapfilm"><i></i><span>Video</span><b></b></button></div>
  <div class="sn-m" role="group" aria-label="What is on the photos"></div><div class="sn-h" role="status"></div><div class="sn-s"></div>
  <div class="sn-r"><button class="sn-b" data-a="snapalbum">My photos</button><button class="sn-t" id="shut" aria-label="Take a photo"></button><button class="sn-b sn-ok" data-a="snapdone"></button></div>`;
const q = s => el.querySelector(s), v = q('video'), n = () => G.reduce((a, g) => a + g.length, 0), shown = () => el.isConnected && (full || !$('#v-rate').hidden), track = () => cam?.getVideoTracks()[0];
const can = () => has && S.live !== 0 && !!navigator.mediaDevices?.getUserMedia, home = () => can() && !S.easy && (!S.face || S.face === 'camera' || S.face === 'table');
// Is there a camera at all? Asking for the list opens nothing and asks nobody. Inside Claude the list can be empty until the camera is allowed, so there only a real try counts.
const look = async () => { if (window.AI?.inside() || !navigator.mediaDevices?.enumerateDevices) return; let is = true; try { is = (await navigator.mediaDevices.enumerateDevices()).some(d => d.kind === 'videoinput'); } catch (e) { return; } if (is === has) return; has = is; S.nocam = is ? 0 : 1; X.keep(); if (X.tab === 'rate' && !X.M && !n()) X.renderRate(); };

// Every kind of photo keeps its own pictures until they are used. A single shot (leftovers, simple style) always starts empty.
const single = () => mode === 'meal' && !!window.HAND?.alone; // without an AI one photo is enough: it only reminds the person of what was on the plate
const kept = {}, count = k => (kept[k] || []).flat().length, others = () => n() ? '' : Object.keys(kept).at(-1) || '';
function turn(k, single) { const to = single ? '' : k; if (slot && n()) { delete kept[slot]; kept[slot] = G; } G = to && kept[to] || [[]]; delete kept[to]; slot = to; mode = k; one = !!single; sel = 0; wait(n() > 0); }
const wait = on => { clearTimeout(clock); stay = on; }; // true: the person wants more photos this time, so only “Done” ends it
const reads = () => mode === 'meal' ? G.flatMap(g => ROLL.few(g)) : ROLL.few(G.flat(), mode === 'shelf' ? MAX.shelf : Math.min(MAX[mode] || 1, ROLL.most)); // the photos Claude gets to see

function paint() {
  const c = n(), on = !!cam, meal = mode === 'meal', groups = meal ? G.filter(g => g.length).length : 1, yes = new Set(window.ROLL && !one ? reads() : G.flat()), w = one ? '' : others(); el.dataset.on = on ? '1' : ''; el.dataset.full = full ? '1' : '';
  q('.sn-m').innerHTML = one ? '' : Object.entries(MODES).map(([k, t]) => `<button data-a="snapmode" data-v="${k}" aria-pressed="${k === mode}"><span>${t}</span>${k !== mode && count(k) ? ` <b>${count(k)}</b>` : ''}</button>`).join('');
  const g = G.find(g => g.some(p => p.id === sel)), split = g && mode === 'meal' && g[0].id !== sel;
  q('.sn-h').innerHTML = sel ? `<button data-a="snapdel">Delete this photo</button>${split ? '<button data-a="snapsplit">New meal from here</button>' : ''}` : asking && !on ? '<span>Please allow the camera.</span>' : c ? `<span>${yes.size < c ? `${yes.size} of ${c} photos are read` : c === 1 ? '1 photo' : c + ' photos'}</span>${groups > 1 ? ` · <span>${groups} meals</span>` : ''}` : `<span>${one || single() ? 'One tap takes the photo.' : HINT[mode]}</span>${w ? `<button data-a="snapbring">${count(w) === 1 ? 'Use the photo here' : `Use the ${count(w)} photos here`}</button>` : ''}`;
  q('.sn-s').innerHTML = (meal ? G : [G.flat()]).map(g => g.map(p => `<button data-a="snappick" class="${yes.has(p) ? '' : 'no'}" data-i="${p.id}" aria-pressed="${p.id === sel}" aria-label="Photo ${p.no}"><img src="${p.u}" alt=""></button>`).join('')).join('<i></i>') + (mode === 'meal' && !one && G.at(-1).length ? '<button class="sn-n" data-a="snapnext">Next meal</button>' : '');
  q('.sn-ok').innerHTML = `<span>Done</span>${c ? ` <b>${yes.size}</b>` : ''}`; q('.sn-ok').disabled = !c; q('.sn-t').disabled = false; q('.sn-c').hidden = !on || one || single() || !/^(meal|shelf)$/.test(mode); el.dataset.reel = reel ? '1' : ''; q('.sn-c b').textContent = reel ? left + ' s' : ''; q('.sn-c').setAttribute('aria-pressed', !!reel); q('.sn-l').hidden = !track()?.getCapabilities?.().torch; q('.sn-l').setAttribute('aria-pressed', light);
}
// The whole screen, like the camera of the phone. On the start page the same camera sits inside the page.
const rest = on => [...document.body.children].forEach(e => { if (e !== stage && !/^(DIALOG|SCRIPT)$/.test(e.tagName) && e.id !== 'toast') e.inert = on; });
function open() { if (!full) { full = true; stage.hidden = false; stage.append(el); rest(true); root.dataset.snap = '1'; } paint(); if (cam) v.play().catch(() => {}); q('.sn-t').focus({ preventScroll: true }); }
function shut() { clearTimeout(clock); stop(); if (full) { full = false; stage.hidden = true; el.remove(); rest(false); root.dataset.snap = ''; } if (before) { turn(before); before = ''; } sel = 0; place(); }
function stop() { cut(); cam?.getTracks().forEach(t => t.stop()); cam = null; v.srcObject = null; light = false; paint(); }
async function start(coming) { // true: the picture is live. coming: the screen for it opens right after
  window.HAND?.check(); // with or without an AI: one photo or many
  if (cam) return true; if (asking) return asking; const t0 = performance.now(); S.snapw = Date.now(); X.keep();
  asking = (async () => {
    let s = null; try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 2560 }, height: { ideal: 1920 } } }); } catch (e) { S.live = 0; if (performance.now() - t0 > 700) S.snapw = Date.now(); else delete S.snapw; X.keep(); return false; } finally { asking = null; } // a quick no comes from the frame, a slow one from a person
    S.live = 1; delete S.snapw; X.keep(); cam = s; if (!coming && !shown()) { back = false; stop(); return true; } track().onended = () => { if (cam === s) stop(); }; v.srcObject = s; paint(); if (!coming) v.play().catch(() => {}); return true;
  })(); paint(); const ok = await asking; if (!ok) { paint(); if (performance.now() - t0 > 1500) X.toast('The camera stayed off. Tap once more for the camera of your phone.'); } return ok;
}
const phone = kind => X.file(kind, /^(meal|shelf|left)$/.test(kind) ? 1 : 0);
async function photo(kind = 'meal') { // every camera button leads here
  X.close(); if (!can()) return phone(kind); if (kind === 'meal' && !full && el.parentNode === $('#snaphere') && shown()) { scrollTo(0, 0); return ACT.snapgo(); } if (!full) before = slot || 'meal'; turn(kind, !MODES[kind] || !!S.easy);
  const t = setTimeout(open, 350), t0 = performance.now(), ok = await start(true); clearTimeout(t); if (ok) return open(); shut(); if (performance.now() - t0 < 1500) phone(kind);
}
// A film: one picture every 0.7 seconds, 15 seconds at most. The sharpest and most different ones are read, no film is kept.
const cut = () => { clearInterval(reel); reel = 0; };
async function film() {
  if (reel) { cut(); paint(); return done(); } if (!cam && !await start()) return; if (one || single()) return shoot(); wait(true); left = 15; let t = 0; reel = setInterval(() => { if (!cam || n() >= MAX[mode]) { cut(); return cam ? done() : paint(); } shoot(true); left = Math.max(0, Math.ceil(15 - ++t * .7)); if (t >= 21) { cut(); done(); } }, 700); shoot(true); paint();
}
function shoot(of) {
  if (!cam) return of === true ? undefined : ACT.snapgo(); if (!v.videoWidth) return; if (reel && of !== true) return film(); if (n() >= (one ? 1 : MAX[mode])) return X.toast('That is enough for one go. Please tap “Done”.');
  const w = v.videoWidth, h = v.videoHeight, k = Math.min(1, 2560 / Math.max(w, h)), s = 132 / Math.min(w, h), c = document.createElement('canvas'), t = document.createElement('canvas');
  c.width = R(w * k); c.height = R(h * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); t.width = R(w * s); t.height = R(h * s); t.getContext('2d').drawImage(c, 0, 0, t.width, t.height);
  const p = { id: ++seq, no: n() + 1, at: Date.now(), u: t.toDataURL('image/jpeg', .62) }; p.b = new Promise(r => c.toBlob(b => { c.width = c.height = 0; if (b) b.shot = p.at; r(b); }, 'image/jpeg', .9)); G.at(-1).push(p); sel = 0; if (of === true) { if (n() === 1) ROLL.look(); return paint(); }
  navigator.vibrate?.(12); const f = q('.sn-f'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); if (one || single()) return done(); if (n() === 1) ROLL.look().then(paint); clearTimeout(clock); if (mode === 'meal' && !S.burst && !stay) { if (n() > 1) stay = true; else clock = setTimeout(() => { if (n() === 1 && !stay) done(); }, ONE); } paint(); // with the first photo the app learns how many Claude reads at once
  const L = q('.sn-s'); L.scrollLeft = L.scrollWidth * (document.dir === 'rtl' ? -1 : 1);
}
async function done() {
  wait(false); if (!n()) return; await ROLL.look(); const kind = mode, meal = kind === 'meal', all = meal ? G.filter(g => g.length) : [one ? G.flat() : reads()], L = await Promise.all(all.map(g => Promise.all(g.map(p => p.b)))); G = [[]]; hold = true; setTimeout(() => { hold = false; }, 4000); shut(); if (kind !== 'meal') return X.take(L.flat(), kind); if (L.length > 1) return MANY.take(L); ROLL.one(L[0].map((f, i) => ({ f, u: all[0][i].u, at: all[0][i].at, sure: true })));
}
// On the start page: the camera is there when the page opens, once it has been allowed.
const allowed = () => navigator.permissions?.query({ name: 'camera' }).then(p => p.state === 'granted', () => false) ?? Promise.resolve(false);
async function place() {
  const h = $('#snaphere'); if (full) return; if (!h) { hold = false; if (cam) stop(); return; } if (el.parentNode !== h) h.append(el); if (!slot) turn('meal'); paint(); if (cam) return v.play().catch(() => {}); if (can() && !hold && !document.hidden && (S.live === 1 || await allowed()) && !hold && !cam && el.parentNode === $('#snaphere') && shown()) start();
}
const seen = tab => { if (!full && tab !== 'rate') { back = false; if (cam) stop(); } }; // leaving the page switches the camera off
document.addEventListener('pointerdown', () => { if (S.snapw && !asking) { delete S.snapw; X.keep(); } }, true); // whoever goes on in the page was not sent back by Claude's "Allow"
function boot() { look(); const w = S.snapw; if (!w) return; delete S.snapw; if (Date.now() - w < 2e4) { delete S.live; if (X.tab === 'rate' && !X.M && !$('#snaphere')) open(); } X.keep(); } // Claude reloads the page after the first "Allow"

const help = () => X.sheet(`<h2 style="padding-inline-end:44px">Every photo in one tap</h2><p>In the browser of your phone one tap takes the photo, and you go on. Tap on quickly for more photos of the same meal. Inside the Claude app a page gets no camera, so there each photo needs the camera page of the phone.</p>
  <h3>Set it up once</h3><ol class="sn-ol"><li><span>Copy the link of this page and open it in Safari or Chrome, not in the Claude app.</span></li><li><span>Tap “Take a photo” and allow the camera.</span></li><li><span>iPhone: Share, “Add to Home Screen”. Then it opens like an app.</span> <a href="https://support.apple.com/guide/iphone/bookmark-a-website-iph42ab2f3a7/ios" target="_blank" rel="noopener">Apple</a></li></ol>
  <h3>With the side button</h3><p><span>iPhone 15 Pro and later: make a shortcut with “Open URLs” and the link of this page. Then Settings, Action Button, Shortcut. One press opens the camera page.</span> <a href="https://support.apple.com/guide/shortcuts/run-shortcuts-with-the-action-button-apdfea15680b/ios" target="_blank" rel="noopener">Apple</a></p>
  <h3>Inside the Claude app</h3><p>Take all photos first with the camera of the phone, there the volume buttons work too. Then tap “My photos” here and choose them all at once. Photos taken within 15 minutes become one meal.</p>${S.live === 0 && navigator.mediaDevices?.getUserMedia ? '<button class="b s" data-a="snapretry">Try the live camera here</button>' : ''}`);

// The shutter works on touch, not after it, so that quick taps are never lost.
q('.sn-t').addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); down = true; shoot(); }); q('.sn-t').addEventListener('click', e => { const same = e.detail > 0 ? down : Date.now() - keyed < 700; down = false; if (!same) shoot(); }); // the finger's own click belongs to the photo that the press has made, however long it was held; a click without a finger (keyboard, screen reader) makes one
document.addEventListener('keydown', e => { if (!shown() || $('#dlg').open || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'Escape' && full) return shut(); if (!cam || !KEYS.test(e.key) || (/^(Enter| )$/.test(e.key) && e.target.closest?.('button,a') && e.target !== q('.sn-t'))) return; e.preventDefault(); keyed = Date.now(); if (!e.repeat) shoot(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (cam) { back = true; stop(); } } else if (back && shown()) { back = false; start(); } });
Object.assign(ACT, {
  snapfilm: film, snapview: () => { if (cam) shoot(); }, snapgo: async () => { const t0 = performance.now(); if (await start()) return; if (full) shut(); if (X.tab === 'rate' && !X.M) X.renderRate(); if (performance.now() - t0 < 1500) phone(mode); }, snapclose: () => shut(), snapdone: done, snapalbum: () => { const k = mode; if (full) shut(); X.file(k); }, snaphelp: help, snapretry: () => { delete S.live; X.keep(); X.close(); photo('meal'); },
  snapmode: b => { turn(b.dataset.v); paint(); }, snapbring: () => { const k = others(); if (!k) return; G = kept[k]; delete kept[k]; paint(); }, snappick: b => { wait(true); sel = sel === +b.dataset.i ? 0 : +b.dataset.i; paint(); }, snapnext: () => { wait(true); if (G.at(-1).length) G.push([]); paint(); },
  snapdel: () => { G = G.map(g => g.filter(p => p.id !== sel)).filter((g, i, L) => g.length || i === L.length - 1); sel = 0; paint(); }, snapsplit: () => { const i = G.findIndex(g => g.some(p => p.id === sel)), at = G[i].findIndex(p => p.id === sel); G.splice(i, 1, G[i].slice(0, at), G[i].slice(at)); sel = 0; paint(); },
  snaplight: () => { light = !light; track()?.applyConstraints({ advanced: [{ torch: light }] }).catch(() => {}); paint(); }
});
window.SNAP = { film: async () => { await photo('meal'); if (cam && !reel) film(); }, can, home, look, photo, place, seen, boot, shoot, help, stop, get on() { return !!cam; }, get full() { return full; }, get groups() { return G; }, get mode() { return mode; } }; paint();
}
