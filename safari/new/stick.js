// Stickers: the food of a photo is cut out on this device (cut.js) and gets a white edge. A week or a month of them stands on top of the diary, and every meal
// with a photo has its own to keep or to share. Nothing is sent and no AI is asked.
//   STICK.week()   the card for the diary       STICK.button(meal)   the button on the page of a meal
// A sticker is worked out when the diary shows it, once, and kept beside the small pictures under "s~" + id: { v, f, u, r, c, at }
//   v version of the cut, f mark of the photo it came from, u the picture, r it is round, c somebody wanted it round, at the place somebody tapped
{
const X = window.FOOD, { $, $$, S, esc, R, BY, num, clamp, ACT } = X, on = () => !(S.off || []).includes('stick'), SMALL = 240, BIG = 900;
const mem = new Map(), bad = new Set(), key = id => 's~' + id, wait = ms => new Promise(ok => setTimeout(ok, ms)), mark = t => { let h = t.length; for (let i = 0; i < t.length; i += 61) h = (h * 31 + t.charCodeAt(i)) | 0; return h; };
const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }), less = (c, z) => { const o = document.createElement('canvas'), g = (o.width = o.height = z, o.getContext('2d')); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, z, z); return o.toDataURL('image/webp', .86); };

/* ---------- one sticker ---------- */
// The reading noted a place for every food; the cut starts from there.
const places = m => m.items.filter(i => i.x != null && i.y != null).map(i => [num(i.x) / 100, num(i.y) / 100]);
const kept = async m => { const f = mark(m.thumb), k = await PICS.get('thumb', key(m.id)); return k?.f === f ? k : null; };
function hold(m, c, o) { const s = { v: CUT.V, f: mark(m.thumb), u: less(c, SMALL), ...o }; if (mem.size > 140) mem.delete(mem.keys().next().value); mem.set(m.id, s); if (S.meals[m.id]) PICS.put('thumb', key(m.id), s); return s; }
async function get(m) {
  const f = mark(m.thumb), c = mem.get(m.id); if (c?.f === f) return c; const k = await kept(m); if (k?.v === CUT.V) { mem.set(m.id, k); return k; }
  const r = await CUT.sticker(await load(m.thumb), { pts: k?.at || places(m), foods: m.items.length, single: !!k?.at, round: !!k?.c, size: SMALL * 2 }); return hold(m, r.canvas, { r: r.round ? 1 : 0, c: k?.c ? 1 : 0, at: k?.at || null });
}
// Until its sticker is ready, a photo is shown round. A meal without a photo has the drawn picture of its first food.
const one = (m, z = 46) => { const s = m.thumb && mem.get(m.id), k = m.items.find(i => i.k)?.k, d = `data-st="${esc(m.id)}"`; return !m.thumb ? `<span class="rd" ${d}>${k ? X.tile(BY[k].t, z) : ''}</span>` : s && s.f === mark(m.thumb) ? `<img ${d} data-cut="${s.r ? 0 : 1}" src="${s.u}" alt="${esc(m.title)}">` : `<img class="rd" ${d} src="${esc(m.thumb)}" alt="${esc(m.title)}">`; };
let busy = false;
async function work() { // one after the other, with a pause between them
  if (busy) return; busy = true;
  try { for (let e; e = $$('img.rd[data-st]').find(x => !bad.has(x.dataset.st));) { const id = e.dataset.st, m = S.meals[id]; let s = null; try { s = m?.thumb ? await get(m) : null; } catch (x) { /* a photo that does not open stays round */ } if (!s) bad.add(id); else $$('img.rd[data-st]').forEach(i => { if (i.dataset.st !== id) return; i.src = s.u; i.dataset.cut = s.r ? 0 : 1; i.classList.remove('rd'); }); await wait(16); } } finally { busy = false; }
}

/* ---------- the week in the diary ---------- */
let back = null; const monday = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 - 7 * n); return d; }, sorted = L => L.sort((a, b) => a.at - b.at), ofDay = k => sorted(Object.values(S.meals).filter(m => X.dayKey(m.at) === k)), say = (d, o) => LANG.when(d, o);
const span = (a, b) => LANG.span(a, b);
// At most three on a day: the ones with a photo first, then the newest.
const top3 = M => M.length > 3 ? sorted([...M].sort((a, b) => !!b.thumb - !!a.thumb || b.at - a.at).slice(0, 3)) : M, wide = () => S.stk === 'm', first = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(1); d.setMonth(d.getMonth() - n); return d; }; let turn = null; // months back from this one
const all = () => { const by = {}; Object.values(S.meals).forEach(m => (by[X.dayKey(m.at)] ??= []).push(m)); return by; }, days = (a, n) => [...Array(n)].map((_, i) => { const d = new Date(a); d.setDate(a.getDate() + i); return d; }), long = a => new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate(), named = a => { const t = say(a, { month: 'long', year: 'numeric' }).replace(/ р\.$/, ''); return t[0].toLocaleUpperCase() + t.slice(1); };
function week() { // the card of the diary, as a week or as a month
  const by = all(), keys = Object.keys(by).sort(), last = X.dayKey(Date.now()), m = wide(); if (!on() || !keys.length) return ''; const n = keys.filter(k => k <= last).pop();
  if (m && turn == null) { turn = 0; while (n && X.dayKey(first(turn)) > n) turn++; } if (!m && back == null) { back = 0; while (n && X.dayKey(monday(back)) > n) back++; } // an empty new week or month starts with the last one that has something
  const D = m ? days(first(turn), long(first(turn))) : days(monday(back), 7), older = keys[0] < X.dayKey(D[0]), now = m ? !turn : !back; setTimeout(work, 40);
  const heap = M => `<span class="stp">${top3(M).map(m => one(m)).join('')}</span>${M.length > 3 ? `<small>+${M.length - 3}</small>` : ''}`;
  const day = d => { const k = X.dayKey(d), M = sorted(by[k] || []), t = M.length ? 'button' : 'span'; return `<${t} class="std${k === last ? ' now' : ''}"${M.length ? ` data-a="stkday" data-v="${k}"` : ''}><span>${say(d, { weekday: 'short' })}</span><b>${d.getDate()}</b>${heap(M)}</${t}>`; };
  const small = d => { const k = X.dayKey(d), M = top3(sorted(by[k] || [])), t = M.length ? 'button' : 'span'; return `<${t} class="smd${k === last ? ' now' : ''}"${M.length ? ` data-a="stkday" data-v="${k}"` : ''}><b>${d.getDate()}</b>${M.length ? `<span class="smp" data-n="${M.length}">${M.map(m => one(m, M.length > 1 ? 26 : 40)).join('')}</span>` : k >= keys[0] && k <= last ? '<i class="dish"></i>' : ''}</${t}>`; };
  const title = m ? named(D[0]) : back ? span(D[0], D[6]) : 'Your week', arrow = (v, say, ok) => `<button class="st2" data-a="stkweek" data-v="${v}" aria-label="${say}"${ok ? '' : ' disabled'}>${v > 0 ? '‹' : '›'}</button>`, view = (v, n) => `<button data-a="stkview" data-v="${v}" aria-pressed="${m === !!v}">${n}</button>`;
  return `<div class="card" id="stk"><div class="stt"><h2>${title}</h2>${arrow(1, m ? 'The month before' : 'The week before', older)}${arrow(-1, m ? 'The next month' : 'The next week', !now)}</div>${m ? `<div class="smg">${days(monday(0), 7).map(d => `<span class="smh">${say(d, { weekday: 'short' })}</span>`).join('')}${'<i></i>'.repeat((D[0].getDay() + 6) % 7)}${D.map(small).join('')}</div>` : `<div class="stw">${D.map(day).join('')}</div>`}<div class="smr"><div class="sms" role="group" aria-label="Week or month">${view('', 'Week')}${view('m', 'Month')}</div>${m ? '<button class="b s" data-a="stkmonth">Save this month</button>' : ''}</div></div>`;
}
const open = id => { X.close(); ACT.open({ dataset: { id } }); };

/* ---------- the page of one sticker ---------- */
let cur = null; // { m, im, pts, c, own, r, more, u, big }
async function make() { const me = cur, r = await CUT.sticker(me.im, { pts: me.pts, foods: me.m.items.length, single: !!me.own, round: me.c, size: BIG }); if (cur !== me) return false; Object.assign(me, { big: r.canvas, u: r.canvas.toDataURL('image/webp', .92), r: r.round, more: r.more }); if (me.m.thumb && S.meals[me.m.id]) hold(me.m, r.canvas, { r: r.round ? 1 : 0, c: me.c ? 1 : 0, at: me.own ? me.pts : null }); return true; }
function show() {
  const { m, u, r, c, more, own } = cur, s = X.score(m), lost = r && !c;
  X.sheet(`<h2 style="padding-inline-end:44px">${esc(m.title)}</h2><div class="stb"><img src="${u}" data-round="${r ? 1 : 0}" alt="${esc(m.title)}">${s.none ? '' : `<span class="num">${R(s.total)}</span>`}</div>
  ${lost ? '<p class="sm">I could not cut out every food cleanly, so this one is round. Tap the food you mean, and I cut out just that.</p>' : more && !own ? '<p class="sm"><span>Something else lies beside it.</span> <span>Is this the one you mean?</span></p>' : ''}
  <div class="stx"><button class="b p" data-a="stksave">Save the picture</button>${code()}<button class="b" data-a="stkpick">${lost ? 'Tap the food' : 'I mean another thing'}</button>${lost ? '' : `<button class="b" data-a="stkround">${c ? 'Cut out the food' : 'Make it round'}</button>`}</div><p class="mut sm">Cut out on this device, without an AI.</p>`);
}
// A picture in the shape of a phone, 1080 by 1350: the sticker, its score, the name of the dish, and (one switch) a code that leads to this app. No date, no place, no name of a person.
// The month as one picture, in the same shape: every day with its stickers, the code to scan, no place and no name.
let leaf = null; const drawn = async (g, m, x, y, z) => { // a sticker, or the drawn food on a white disc
  const s = m.thumb && await get(m).catch(() => null); if (s) return g.drawImage(await load(s.u), x, y, z, z); const k = m.items.find(i => i.k)?.k, q = /size:(\d+)px.*position:-?(\d+)px -?(\d+)px/.exec(k ? X.tile(BY[k].t, 100) : ''), r = z / 2; g.save(); g.shadowColor = 'rgba(67,36,60,.25)'; g.shadowBlur = 8; g.fillStyle = '#fff'; g.beginPath(); g.arc(x + r, y + r, r * .94, 0, 7); g.fill(); g.restore(); if (!q) return; const im = leaf ??= await load('sprite.webp'), f = im.naturalWidth / q[1]; g.save(); g.beginPath(); g.arc(x + r, y + r, r * .84, 0, 7); g.clip(); g.drawImage(im, q[2] * f, q[3] * f, 100 * f, 100 * f, x + r * .16, y + r * .16, r * 1.68, r * 1.68); g.restore(); };
const PLACE = { 1: [[0, 0, 1]], 2: [[-.02, -.02, .66], [.36, .34, .66]], 3: [[.2, -.04, .6], [-.04, .42, .6], [.44, .42, .6]] };
async function sheetOf(a) {
  const c = document.createElement('canvas'), g = (c.width = 1080, c.height = 1350, c.getContext('2d')), F = 'Fredoka,Nunito,system-ui,sans-serif', by = all(), lead = (a.getDay() + 6) % 7, D = days(a, long(a)), rows = Math.ceil((lead + D.length) / 7), W = 984 / 7, H = 910 / rows, z = Math.min(W - 10, H - 34), G = g.createLinearGradient(0, 0, 0, 1350); await document.fonts?.load?.('600 60px Fredoka').catch(() => {});
  const word = (t, x, y, size, color) => { g.fillStyle = color; g.font = `600 ${size}px ${F}`; g.fillText(t, x, y); }; G.addColorStop(0, '#ffd9e4'); G.addColorStop(1, '#fff6f8'); g.fillStyle = G; g.fillRect(0, 0, 1080, 1350); g.textAlign = 'center'; g.textBaseline = 'middle'; g.imageSmoothingQuality = 'high'; word(named(a), 540, 92, 68, '#43243c'); days(monday(0), 7).forEach((d, i) => word(say(d, { weekday: 'short' }), 48 + W * (i + .5), 170, 28, '#7a5a70'));
  for (const [i, d] of D.entries()) { const n = lead + i, x = 48 + W * (n % 7), y = 200 + H * Math.floor(n / 7), M = top3(sorted(by[X.dayKey(d)] || [])); word(String(d.getDate()), x + W / 2, y + 16, 26, M.length ? '#43243c' : '#b79aac'); for (const [j, m] of M.entries()) { const [u, v, s] = PLACE[M.length][j]; await drawn(g, m, x + (W - z) / 2 + u * z, y + 32 + v * z, s * z); } }
  const q = S.qr === 0 ? null : way(); if (!q) word('Enjoyce', 540, 1250, 44, '#c92a63'); else { const s = (q.length + 8) * 5, x = 1032 - s; QR.draw(g, x, 1330 - s, 5, q); g.textAlign = 'left'; word('Enjoyce', 62, 1206, 44, '#c92a63'); const t = LANG.tr('Scan the code and rate your food too.'); g.font = `600 30px ${F}`; word(t, 62, 1262, Math.min(30, Math.floor(30 * (x - 100) / g.measureText(t).width)), '#7a5a70'); }
  return c.toDataURL('image/png');
}
async function page() { const a = first(turn); cur = { month: a, u: await sheetOf(a) }; X.sheet(`<h2 style="padding-inline-end:44px">${named(a)}</h2><div class="stm"><img src="${cur.u}" alt="${named(a)}"></div><div class="stx"><button class="b p" data-a="stksave">Save the picture</button>${code()}</div><p class="mut sm"><span>Put together on this device, without an AI.</span> <span>It shows the food and the days, no place and no name.</span></p>`); }
const code = () => way() ? `<label class="row" style="flex-wrap:nowrap;min-height:44px"><input type="checkbox" class="ck" id="stkqr" ${S.qr === 0 ? '' : 'checked'}><span>With a code to scan, so that others find this app</span></label>` : '';
let qr; const way = () => qr ??= window.QR ? QR.of(QR.home) : null; // the same code for every picture: the address of the app and nothing else
addEventListener('change', e => { if (e.target.id !== 'stkqr') return; S.qr = e.target.checked ? 1 : 0; X.keep(); if (cur?.month) sheetOf(cur.month).then(u => { cur.u = u; const i = $('#sh .stm img'); if (i) i.src = u; }); });
const lines = (g, t, w) => { const L = ['']; for (const p of (/\s/.test(t) ? t.match(/\S+\s*/g) : [...t]) || []) { if (L[L.length - 1] && g.measureText(L[L.length - 1] + p.trimEnd()).width > w) L.push(''); L[L.length - 1] += p; } return (L.length > 2 ? [L[0], L[1].trimEnd() + '…'] : L).map(x => x.trim()); };
async function picture() {
  const c = document.createElement('canvas'), g = (c.width = 1080, c.height = 1350, c.getContext('2d')), F = 'Fredoka,Nunito,system-ui,sans-serif', s = X.score(cur.m), G = g.createLinearGradient(0, 0, 0, 1350); await document.fonts?.load?.('600 60px Fredoka').catch(() => {});
  G.addColorStop(0, '#ffd9e4'); G.addColorStop(1, '#fff6f8'); g.fillStyle = G; g.fillRect(0, 0, 1080, 1350); g.drawImage(cur.big, 90, 60, 900, 900); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (!s.none) { const x = 872, y = 846, r = 112, v = clamp(R(s.total), 0, 100); g.save(); g.shadowColor = 'rgba(67,36,60,.28)'; g.shadowBlur = 26; g.shadowOffsetY = 8; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); g.lineCap = 'round'; g.lineWidth = 17; g.strokeStyle = '#ffe3eb'; g.beginPath(); g.arc(x, y, r - 20, 0, 7); g.stroke(); g.strokeStyle = '#7cc45a'; g.beginPath(); g.arc(x, y, r - 20, -Math.PI / 2, -Math.PI / 2 + Math.max(.01, v / 100) * 2 * Math.PI); g.stroke(); g.fillStyle = '#43243c'; g.font = '600 84px ' + F; g.fillText(v, x, y + 5); }
  const q = S.qr === 0 ? null : way(), t = cur.m.title || ''; g.fillStyle = '#43243c'; g.font = '600 62px ' + F;
  if (!q) { const T = lines(g, t, 920); T.forEach((t, i) => g.fillText(t, 540, (T.length > 1 ? 1062 : 1096) + i * 76)); g.fillStyle = '#c92a63'; g.font = '600 38px ' + F; g.fillText('Enjoyce', 540, 1280); }
  else { // the words on the left, the code on the right; words that are too wide get smaller
    const x = 1020 - (q.length + 8) * 6, W = x - 106, put = (L, y, step, size, color) => { g.fillStyle = color; g.font = `600 ${size}px ${F}`; const w = Math.max(...L.map(l => g.measureText(l).width)); if (w > W) g.font = `600 ${Math.floor(size * W / w)}px ${F}`; L.forEach((l, i) => g.fillText(l, 70, y + i * step)); };
    QR.draw(g, x, 1294 - (q.length + 8) * 6, 6, q); g.textAlign = 'left'; g.font = '600 56px ' + F; const T = lines(g, t, W); put(T, T.length > 1 ? 1080 : 1110, 70, 56, '#43243c'); put(['Enjoyce'], 1226, 0, 38, '#c92a63'); put([LANG.tr('Scan the code and rate your food too.')], 1274, 0, 28, '#7a5a70');
  }
  return X.toBlob(c.toDataURL('image/png')); /* not canvas.toBlob: that one waits until the page is idle, up to seconds */
}
Object.assign(ACT, {
  stkweek: b => { const v = num(b.dataset.v); if (wide()) turn = Math.max(0, turn + v); else back = Math.max(0, back + v); $('#stk').outerHTML = week(); }, stkview: b => { S.stk = b.dataset.v; X.keep(); $('#stk').outerHTML = week(); $(`#stk [data-a=stkview][data-v="${S.stk}"]`)?.focus({ preventScroll: true }); }, stkmonth: async b => { b.disabled = true; try { await page(); } catch (e) { X.toast('The picture did not work out here.'); } b.disabled = false; }, stkopen: b => open(b.dataset.id),
  stkday: b => { const M = ofDay(b.dataset.v); if (M.length < 2) return M[0] && open(M[0].id); X.sheet(`<h2 style="padding-inline-end:44px">${say(new Date(b.dataset.v + 'T12:00'), { weekday: 'long', day: 'numeric', month: 'long' })}</h2><div class="stg">${M.map(m => `<button data-a="stkopen" data-id="${esc(m.id)}">${one(m, 88)}<b>${esc(m.title)}</b>${X.score(m).none ? '' : `<span class="num">${R(X.score(m).total)}</span>`}</button>`).join('')}</div>`); setTimeout(work, 40); },
  stick: async b => { const m = X.M; if (!m?.img || b.disabled) return; const was = b.innerHTML; b.disabled = true; b.innerHTML = '<span>One moment.</span>'; try { const k = m.id && m.thumb ? await kept(m) : null; cur = { m, im: await load(m.img), pts: k?.at || places(m), own: !!k?.at, c: !!k?.c }; if (await make()) show(); } catch (e) { X.toast('This photo did not open.'); } b.disabled = false; b.innerHTML = was; },
  stkround: async b => { b.disabled = true; $('.stb').dataset.on = 1; cur.c = !cur.c; if (await make()) show(); }, stkpick: () => X.sheet(`<h2 style="padding-inline-end:44px">Tap the food you mean</h2><button class="stc" data-a="stkat"><img src="${cur.im.src}" alt="${esc(cur.m.title)}"></button>`),
  stkat: async (b, e) => { if (b.dataset.on) return; b.dataset.on = 1; const q = b.querySelector('img').getBoundingClientRect(), p = e.detail || e.clientX ? [(e.clientX - q.left) / q.width, (e.clientY - q.top) / q.height] : [.5, .5]; Object.assign(cur, { pts: [p.map(v => +clamp(v, 0, 1).toFixed(3))], own: true, c: false }); if (await make()) show(); },
  stksave: async b => { b.disabled = true; const m = !!cur.month, name = m ? 'my-month.png' : 'my-sticker.png'; try { const f = m ? X.toBlob(cur.u) : await picture(), d = await X.use('downloads'); if (d) await d.save({ filename: name, data: f }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); } X.toast(m ? 'Your month is saved.' : 'Your sticker is saved.'); } catch (e) { X.toast(m ? 'The picture did not save here. Hold a finger on it to save it.' : 'The picture did not save here. Hold a finger on the sticker to save it.'); } b.disabled = false; }
});
window.STICK = { on, week, button: m => on() && m?.img && !m.ex ? '<button class="b s" data-a="stick">Make a sticker</button>' : '' };
}
