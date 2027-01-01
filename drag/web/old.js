// All doors sit below the camera. One tap both enables the part and opens it.
{
const X = window.FOOD, { ACT } = X;
// id: [picture, name (a sentence that all languages know), part of face.js, place in the diary]
const D = { numbers: ['\u{1F331}', 'My numbers'], sport: ['🧗', 'Ways to move', 'move'], sleep: ['😴', 'Sleep', 'sleep', '#slp'], dna: ['🧬', 'My DNA and food', 'dna', '#dnaday'], nudge: ['🔔', 'Kind reminders'], lookback: ['💞', 'My joy, looked back', 'lookback'], one: ['💯', 'Your day in one number', 'one', '#oneday'], wear: ['👗', 'Joy to Wear', '', '', 'https://claude.ai/artifact/Xr7dwbXLRNpxKAVnsof9KE'], water: ['💧', 'Water', 'water', '#watday'], home: ['🏡', 'Things for a healthy home', 'home'], move: ['🏃', 'Movement', 'move', '#mvday'], plants: ['🌱', '30 plants a week', 'plants', '#garden'], vita: ['🍊', 'Vitamins and minerals', 'vita', '#vtday'], blood: ['🩸', 'My blood test', 'blood', '#blood'], pills: ['💊', 'My supplements and medicines', 'pills', '#pills'], watch: ['⌚', 'My phone, watch or ring', 'watch', '#wtday'], fast: ['🌙', 'Eating pause', 'fast', '#fastday'], wall: ['📸', 'Food photos', 'wall'], all: ['✨', 'Show or hide parts'] };
/* Two rows, the rest one swipe away. S.dr = { n: how often each was opened, p: places chosen by hand, d: day, l: the order of that day }.
   The order changes at most once a day, so that nothing jumps away from the finger. */
const day = () => X.dayKey(Date.now()), cols = () => innerWidth >= 800 ? 8 : innerWidth >= 380 ? 4 : 3;
const mem = () => { const s = X.S.dr; return s && typeof s === 'object' ? { n: s.n || {}, p: s.p || {}, d: s.d, l: Array.isArray(s.l) ? s.l : [] } : { n: {}, p: {}, l: [] }; };
const set = o => { X.S.dr = o; X.keep(); };
const arrange = m => { const all = Object.keys(D), free = all.filter(k => !(k in m.p)).sort((a, b) => (m.n[b] || 0) - (m.n[a] || 0) || all.indexOf(a) - all.indexOf(b)); Object.entries(m.p).filter(([k]) => D[k]).sort((a, b) => a[1] - b[1]).forEach(([k, i]) => free.splice(Math.min(i, free.length), 0, k)); return free; };
function order() {
  const m = mem(), known = m.l.filter(k => D[k]); if (m.d === day() && known.length === Object.keys(D).length) return known;
  if (m.d && m.d !== day()) for (const k in m.n) m.n[k] = Math.round(m.n[k] * 90) / 100; // what was used long ago counts less
  m.l = arrange(m); m.d = day(); X.S.dr = m; return m.l;
}
const used = k => { const m = mem(); m.n[k] = (m.n[k] || 0) + 1; set(m); };
const tile = k => { const [e, t, , , u] = D[k], pic = `<i aria-hidden="true" translate="no">${k === 'numbers' ? window.NUMBERS?.face || e : e}</i>`; return u ? `<a class="dr" data-k="${k}" href="${u}" target="_blank" rel="noopener" draggable="false">${pic}<span translate="no">${t}</span></a>` : `<button class="dr" data-k="${k}" data-a="door" data-v="${k}">${pic}<span>${t}</span></button>`; };
const pages = () => { const L = order(), n = cols() * 2, P = []; for (let i = 0; i < L.length; i += n) P.push(L.slice(i, i + n)); return P; };
const inner = () => { const P = pages(); return `<div class="drl" id="drl">${P.map(L => `<div class="drp">${L.map(tile).join('')}</div>`).join('')}</div><div class="drd" id="drd">${P.map((_, i) => `<button data-a="drpage" data-v="${i}" aria-label="${i + 1} / ${P.length}"${i ? '' : ' aria-current="true"'}><i></i></button>`).join('')}</div>${Object.keys(mem().p).length ? '' : '<p class="drt">Hold a tile to move it</p>'}`; };
const home = () => `<section class="drs" aria-labelledby="drh"><h2 id="drh">More in this app</h2><div id="drin">${inner()}</div></section>`;
const again = keep => { const o = document.getElementById('drin'); if (!o) return; const x = document.getElementById('drl')?.scrollLeft || 0; o.innerHTML = inner(); if (window.LANG?.paint) LANG.paint(o); if (keep) document.getElementById('drl').scrollLeft = x; mark(); };
const at = () => { const b = document.getElementById('drl'); return b?.children.length ? Math.round(Math.abs(b.scrollLeft) / (b.children[0].offsetWidth + 7)) : 0; };
const mark = () => { const i = at(); document.querySelectorAll('#drd button').forEach((b, n) => n === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
const turn = i => { const b = document.getElementById('drl'); b?.scrollTo({ left: i * (b.children[0].offsetWidth + 7) * (document.documentElement.dir === 'rtl' ? -1 : 1), behavior: 'smooth' }); };
function put(k, i) { const m = mem(), L = order().filter(x => x !== k); L.splice(i, 0, k); m.l = L; m.d = day(); m.p = { ...m.p, [k]: i }; for (const q in m.p) m.p[q] = L.indexOf(q); set(m); again(true); }
/* Hold a tile to lift it. Before that, a finger that moves only scrolls. */
let hold = 0, lift = null, eat = 0; const drop = () => { clearTimeout(hold); hold = 0; if (lift) { clearInterval(lift.edge); lift.ghost.remove(); lift.el.classList.remove('up'); document.querySelectorAll('.dr.to').forEach(e => e.classList.remove('to')); } const l = lift; lift = null; return l; };
addEventListener('pointerdown', e => {
  eat = 0; const el = e.target.closest?.('#drl .dr'); if (!el || e.button) return; drop(); const x = e.clientX, y = e.clientY;
  const go = () => { hold = 0; const r = el.getBoundingClientRect(), ghost = el.cloneNode(true); ghost.className = 'dr drg'; ghost.removeAttribute('data-a'); ghost.style.cssText = `width:${r.width}px;height:${r.height}px;left:${r.left}px;top:${r.top}px`; document.body.append(ghost); el.classList.add('up'); navigator.vibrate?.(12);
    lift = { el, k: el.dataset.k, id: e.pointerId, x, y, ghost, to: null, px: x, edge: setInterval(() => { const b = document.getElementById('drl').getBoundingClientRect(), d = lift.px > b.right - 26 ? 1 : lift.px < b.left + 26 ? -1 : 0; if (d) turn(Math.max(0, at() + d * (document.documentElement.dir === 'rtl' ? -1 : 1))); }, 620) }; };
  hold = setTimeout(go, e.pointerType === 'mouse' ? 260 : 400); start = [x, y];
});
let start = [0, 0];
addEventListener('pointermove', e => {
  if (hold && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 9) { clearTimeout(hold); hold = 0; }
  if (!lift || e.pointerId !== lift.id) return; lift.px = e.clientX; lift.ghost.style.transform = `translate(${e.clientX - lift.x}px,${e.clientY - lift.y}px) scale(1.06)`;
  const over = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest?.('#drl .dr')).find(Boolean); if (over === lift.to) return;
  lift.to?.classList.remove('to'); lift.to = over && over !== lift.el ? over : null; lift.to?.classList.add('to');
});
addEventListener('pointerup', () => { const l = drop(); if (!l) return; eat = Date.now() + 700; if (l.to) put(l.k, order().indexOf(l.to.dataset.k)); });
addEventListener('pointercancel', drop);
addEventListener('touchmove', e => { if (lift) e.preventDefault(); }, { passive: false });
addEventListener('contextmenu', e => { if (e.target.closest?.('#drl .dr')) e.preventDefault(); });
addEventListener('dragstart', e => { if (e.target.closest?.('#drl')) e.preventDefault(); });
addEventListener('click', e => { const el = e.target.closest?.('#drl .dr'); if (!el) return; if (eat > Date.now()) { eat = 0; e.preventDefault(); e.stopImmediatePropagation(); return; } used(el.dataset.k); }, true);
addEventListener('keydown', e => { const el = e.target.closest?.('#drl .dr'), d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols(), ArrowDown: cols() }[e.key]; if (!el || !d || !e.altKey) return; e.preventDefault(); const k = el.dataset.k; put(k, Math.max(0, Math.min(order().length - 1, order().indexOf(k) + d))); const n = document.querySelector(`#drl [data-k="${k}"]`); n?.focus(); n?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
document.addEventListener('scroll', e => { if (e.target.id === 'drl') mark(); }, { capture: true, passive: true });
let wide = cols(); addEventListener('resize', () => { if (wide !== (wide = cols())) again(); });
// The diary grows while its pictures and rings arrive: the place is looked up again a few times, until the finger touches the page.
const to = sel => { let done = 0, lit = 0; const stop = () => { done = 1; }; ['touchstart', 'wheel', 'keydown'].forEach(e => addEventListener(e, stop, { once: true, passive: true })); [0, 60, 200, 450, 900].forEach(ms => setTimeout(() => { const e = document.querySelector(sel); if (done || !e) return; scrollTo(0, Math.max(0, e.getBoundingClientRect().top + scrollY - 76)); if (!lit) { lit = 1; e.classList.add('here'); setTimeout(() => e.classList.remove('here'), 1500); } }, ms)); };
Object.assign(ACT, { drpage: b => turn(+b.dataset.v), door: b => { const k = b.dataset.v, [, , part, sel] = D[k]; if (part && window.FACE?.gone(part)) FACE.turn(part, true); if (k === 'nudge' || k === 'lookback') return ACT[k](b); if (k === 'numbers') return ACT.numbers(); if (k === 'all') return ACT.parts(); if (k === 'sport') return SPORT.open(); if (k === 'home') { X.S.tv = 'home'; X.keep(); X.go('foods'); return window.HOUSE?.back(); } if (k === 'wall') return ACT.wall(b); X.go('diary', b.fromHash === true); to(sel); } });
const css = document.createElement('style'); css.textContent = `
.drs{width:100%;max-width:560px;text-align:start;margin:4px 0 8px}
.drs h2{font-size:20px;line-height:1.2;margin:0 0 10px;overflow-wrap:anywhere}
.drl{display:flex;gap:7px;margin:0 -4px;padding:2px 4px 8px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scroll-padding:4px;overscroll-behavior-x:contain;scrollbar-width:none}
.drl::-webkit-scrollbar{display:none}
.drt{margin:2px 0 0;text-align:center;font-size:14px;line-height:1.35;color:var(--soft,var(--ink2,#6b5f58))}
.drp{flex:0 0 calc(100% - 15px);min-width:0;scroll-snap-align:start;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:1fr;align-content:start;gap:11px 7px}
@media(min-width:380px){.drp{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(min-width:800px){.drs{max-width:1088px}.drp{grid-template-columns:repeat(8,minmax(0,1fr));column-gap:10px}}
.drd{display:flex;justify-content:center;margin:-2px 0 -6px}
.drd button{display:grid;place-items:center;width:32px;height:32px;border:0;background:none;cursor:pointer}
.drd i{width:8px;height:8px;border-radius:8px;background:var(--edge);transition:width .15s}
.drd [aria-current] i{width:20px;background:var(--pink)}
#drl .dr{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;touch-action:pan-x pan-y}
.dr.up{opacity:.3}.dr.to{outline:3px solid var(--pink);outline-offset:1px}
.drg{position:fixed;z-index:99;pointer-events:none;box-shadow:0 12px 26px #43243c55;transition:none}
.dr{display:grid;grid-template-rows:auto 1fr;gap:3px;place-items:center;min-height:88px;padding:6px 3px;border:1.5px solid var(--edge);border-radius:18px;background:linear-gradient(var(--card),color-mix(in srgb,var(--pink) 6%,var(--card)));box-shadow:inset 0 1px 0 #fff3,0 4px 0 var(--edge),0 6px 10px #43243c14;color:var(--ink);font-size:12.5px;font-weight:700;line-height:1.2;text-align:center;text-decoration:none;transition:transform .08s,box-shadow .08s}
.dr span{max-width:100%;overflow-wrap:anywhere;hyphens:auto;text-wrap:balance}
.dr i{font:normal 28px/1.1 "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
.dr:active{transform:translateY(3px);box-shadow:0 1px 0 var(--edge)}
#v-rate .hero>.wrap>#go{width:min(100%,420px)}
/* Leave room for the doors on the first screen. Only the idle camera uses a horizontal layout. */
#snaphere #snap:not([data-on="1"]) .sn-v{height:auto;min-height:92px;display:grid}
#snaphere .sn-go{position:relative;grid-template-columns:76px minmax(0,auto);align-items:center;gap:8px;padding:8px 12px;overflow-wrap:anywhere}
#snaphere .sn-go svg{width:76px!important;height:76px!important}
#snaphere .sn-go .b{padding-inline:14px}
#snaphere #snap[data-on="1"] .sn-v{height:clamp(170px,34dvh,340px)}
#snaphere .sn-m button,#snaphere .sn-h button{min-height:44px}
#snaphere .sn-m{padding:0 6px 4px;gap:5px}
#snaphere .sn-m button{font-size:13px;padding-inline:8px;border-radius:15px;background:#ffffff12;box-shadow:0 3px 0 #ffffff38}
#snaphere #snap:not([data-on="1"]) .sn-m button{background:linear-gradient(var(--card),var(--pinkbg));box-shadow:0 3px 0 var(--edge)}
#snaphere .sn-b,#snaphere .sn-t{box-shadow:0 3px 0 var(--edge);overflow-wrap:anywhere}
#snaphere .sn-b{padding-inline:9px;font-size:14px}
#snaphere #snap:not([data-on="1"]) .sn-t{width:60px;height:60px}
#snaphere #snap:not([data-on="1"]){gap:5px;padding-bottom:10px}
#snaphere #snap .sn-m button:active,#snaphere .sn-b:active{transform:translateY(2px);box-shadow:0 1px 0 var(--edge)}
.here{animation:here 1.4s ease-out}@keyframes here{0%,60%{box-shadow:0 0 0 4px var(--pink)}100%{box-shadow:0 0 0 4px transparent}}`; document.head.append(css);
window.DOORS = { home, D };
}
