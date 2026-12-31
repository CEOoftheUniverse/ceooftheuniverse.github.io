// The New Year dress: every year from 20 December to 14 January, by the clock of this device. A glowing pine tree and a small Santa beside the ring of the day, a string of lights under the head line, a hat for the rice ball, a little snow.
// And the goals of the day: a part of the ring that becomes full pops up with stars and hearts, and a full ring gets a small party. All of it is drawn for this app, nothing is loaded, and a device that asks for less motion gets a still picture.
{
const now = new Date(), M = now.getMonth(), D = now.getDate(), TIME = M === 11 && D >= 20 || M === 0 && D <= 14, WISH = M === 11 && D === 31 || M === 0 && D <= 14;
const RED = '#f0476f', DEEP = '#c92a55', INK = '#4a2545', LIGHTS = ['#ffd84a', '#ff7fa6', '#7fd0ff', '#ffb35c', '#c7a4ff', '#fff3b0'];
const LI = [[33, 31.7, 0], [49.5, 28.6, 1], [66.7, 32.6, 4], [27.900, 70.2, 4], [50.500, 71.9, 0], [73, 70.5, 1]]; // where the lights hang on the picture, in percent
// Tree, Santa (two pictures side by side: he waves) and the rice ball that jumps for joy were painted by GPT with its own picture tool on 31 Dec 2026, after our own rice ball.
const TREE = () => `<span class="nyt" aria-hidden="true"><i class="gl"></i><img src="ny_tree.webp" alt="" width="333" height="420">${LI.map(([x, y, c], i) => `<i class="li" style="left:${x}%;top:${y}%;--c:${LIGHTS[c]};animation-delay:${-i * .53}s"></i>`).join('')}<i class="li st0" style="left:50.500%;top:12.500%;--c:#ffe98a"></i></span>`;
const SANTA = () => '<span class="nys" aria-hidden="true"><i></i></span>';
const HAT = `<g class="hat"><path d="M36 37C35 17 50 4 66 6c16 2 27 13 30 27c-6 0 -12 -3 -15 -8c1.500 4 2 8 2 12z" fill="${RED}" stroke="${DEEP}" stroke-width="2.200" stroke-linejoin="round"/><circle cx="96" cy="36" r="7" fill="#fff" stroke="#f0b0c4" stroke-width="2.200"/><rect x="31" y="32" width="58" height="12" rx="6" fill="#fff" stroke="#f0b0c4" stroke-width="2.200"/></g>`;
// A string of lights as a picture that repeats itself. Two layers, so that they can take turns.
const wire = k => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="26">${k ? '' : '<path d="M0 3q30 15 60 0t60 0" fill="none" stroke="#4d9468" stroke-width="2"/>'}${[[15, 9], [45, 9], [75, 9], [105, 9]].map(([x, y], i) => i % 2 === k ? `<path d="M${x - 2.5} ${y}h5v3h-5z" fill="#4d9468"/><ellipse cx="${x}" cy="${y + 8}" rx="4.200" ry="5.600" fill="${LIGHTS[(i + k) % 4]}"/><ellipse cx="${x - 1.3}" cy="${y + 6}" rx="1.200" ry="1.800" fill="#fff" fill-opacity=".8"/>` : '').join('')}</svg>`)}")`;
const css = document.createElement('style'); css.textContent = `
:root:not([data-fest]) :is(.hat,.nyt,.nys,.nyw,.nyf,.nyl){display:none}:root[data-fest] .gr{display:none}
.nyl{position:relative;height:26px;margin-bottom:-26px;z-index:1;pointer-events:none}.nyl::before,.nyl::after{content:"";position:absolute;inset:0;background:${wire(0)} 50% 0 repeat-x}.nyl::after{background-image:${wire(1)}}.nyl::before{animation:nyb 2.4s ease-in-out infinite}.nyl::after{animation:nyb 2.4s -1.2s ease-in-out infinite}@keyframes nyb{0%,100%{opacity:1}50%{opacity:.62}}
:root[data-fest] .hero{position:relative;padding-top:24px;overflow:hidden}:root[data-fest] .hero>.wrap{position:relative}
.rb .nyt{position:absolute;width:42%;left:-25%;bottom:-7%}.rb .nys{position:absolute;width:41%;right:-26%;top:-4%;animation:nyj 3.2s ease-in-out infinite}@keyframes nyj{0%,100%{transform:none}50%{transform:translateY(-5px) rotate(2deg)}}
.nyt img{display:block;width:100%;height:auto;position:relative}.nyt .gl{position:absolute;inset:-16% -22% 0;background:radial-gradient(closest-side,#ffe98acc,#ffe98a00);animation:nyg 3s ease-in-out infinite}@keyframes nyg{0%,100%{opacity:.45;transform:scale(.92)}50%{opacity:1;transform:scale(1.05)}}.nyt .li{position:absolute;width:26%;aspect-ratio:1;margin:-13% 0 0 -13%;border-radius:50%;background:radial-gradient(closest-side,#fffbe6 0 14%,var(--c) 30%,transparent);animation:nyi 2.6s ease-in-out infinite}.nyt .st0{width:60%;margin:-30% 0 0 -30%;background:radial-gradient(closest-side,#fff3b0aa,transparent)}@keyframes nyi{0%,100%{opacity:.95}50%{opacity:.12}}
.nys i{display:block;aspect-ratio:352/360;background:url(ny_santa.webp) 0 0/200% 100%;animation:nyv 1.300s steps(1) infinite}@keyframes nyv{0%,49%{background-position:0 0}50%,100%{background-position:100% 0}}
.nyw{font:600 18px/1.2 Fredoka,Nunito,sans-serif;background:var(--card);color:var(--pink);border-radius:999px;padding:7px 18px;box-shadow:0 3px 0 var(--edge)}
.nyf{position:absolute;inset:0;pointer-events:none;overflow:hidden}.nyf i{position:absolute;top:-14px;border-radius:50%;background:light-dark(#fff,#ffe9f1);opacity:.9;box-shadow:0 0 4px light-dark(#e79bb4,#0000);animation:nyd linear 3 both}@keyframes nyd{to{transform:translate(var(--x),620px) rotate(90deg);opacity:.2}}
.rb .daily>g:last-of-type{transform-box:fill-box}.daily .up{animation:jup .9s cubic-bezier(.3,1.6,.5,1) both;transform-origin:100px 100px}@keyframes jup{0%{transform:scale(.9);opacity:.2}55%{transform:scale(1.09);opacity:1}100%{transform:none}}
.nypop{transform-box:fill-box;transform-origin:center;animation:jbs 1.7s ease-out both;opacity:0}@keyframes jbs{0%{transform:scale(0);opacity:0}30%{transform:scale(1.35) rotate(-12deg);opacity:1}70%{transform:translateY(-7px) scale(1);opacity:1}100%{transform:translateY(-22px) scale(.8);opacity:0}}.rb{position:relative}.nyp{position:absolute;left:20%;top:16%;width:62%;animation:jpp 4.2s ease-in-out both}@keyframes jpp{0%{transform:scale(0)}8%{transform:scale(1.15)}14%,86%{transform:none}22%,38%,54%{transform:translateY(-14px) rotate(-4deg)}30%,46%,62%{transform:translateY(0) rotate(4deg)}100%{transform:scale(0)}}.rb.pty .daily>g:first-of-type{opacity:0}.rb.yay{animation:jyy .6s ease-in-out 3}@keyframes jyy{30%{transform:translateY(-10px) rotate(-3deg)}65%{transform:translateY(0) rotate(3deg)}}
:root[data-look=ink] :is(.nyt,.nys,.nyl,.nypop){filter:grayscale(1)}`; document.head.append(css);
const off = () => { try { return (window.FOOD?.S.off || JSON.parse(localStorage.getItem('enjoyce.v1') || '{}').off || []).includes('fest'); } catch (e) { return false; } };
const dress = () => { if (TIME && !off()) document.documentElement.dataset.fest = 'ny'; else delete document.documentElement.dataset.fest; };
// The ring of the day: which parts are full now, and which became full since the last look at it, today.
const STAR = 'M0 -9l2.700 5.500 6 .9 -4.400 4.200 1 6 -5.300 -2.800 -5.300 2.800 1 -6 -4.400 -4.200 6 -.9z', HEART = 'M0 8C-12 0 -9 -9 -3.500 -8.500C-1.500 -8.300 0 -6 0 -5C0 -6 1.500 -8.300 3.500 -8.500C9 -9 12 0 0 8z', KEY = 'enjoyce.ring';
let last = { at: 0, neu: [] };
function goals(svg) {
  const P = [...svg.querySelectorAll('[data-kind]')], on = P.filter(p => p.dataset.on === '1').map(p => p.dataset.kind), day = new Date().toDateString(); let was; try { was = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* no storage */ }
  if (svg.closest('.rb') && !svg.closest('.rb').classList.contains('ate')) return; const old = was?.d === day ? was.on : []; let neu = on.filter(k => !old.includes(k)); if (neu.length) last = { at: Date.now(), neu }; else if (Date.now() - last.at < 1200) neu = last.neu; /* the page drew itself again in the middle of it */ if (!neu.length) return;
  try { localStorage.setItem(KEY, JSON.stringify({ d: day, on })); } catch (e) { /* no storage */ }
  const full = on.length === P.length, put = (a, r, i) => { const x = 100 + r * Math.sin(a), y = 100 - r * Math.cos(a); svg.insertAdjacentHTML('beforeend', `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path class="nypop" style="animation-delay:${(.25 + i * .09).toFixed(2)}s" d="${i % 2 ? HEART : STAR}" fill="${LIGHTS[i % 5]}" stroke="#fff" stroke-width="1.400"/></g>`); };
  P.forEach((p, i) => { if (!neu.includes(p.dataset.kind)) return; p.classList.add('up'); const a = (i + .5) * 2 * Math.PI / P.length; [-.34, 0, .34].forEach((d, j) => put(a + d, 86, i + j)); });
  if (full) { for (let i = 0; i < 12; i++) put(i * Math.PI / 6 + .2, 62 + i % 3 * 12, i + 3); const rb = svg.closest('.rb'); if (rb) { rb.classList.add('yay', 'pty'); rb.insertAdjacentHTML('beforeend', '<img class="nyp" src="ny_party.webp" alt="">'); setTimeout(() => { rb.querySelector('.nyp')?.remove(); rb.classList.remove('pty'); }, 4200); } }
}
function draw() {
  const v = document.querySelector('#v-rate'), h = v?.querySelector('.hero'), rb = v?.querySelector('.rb');
  document.querySelectorAll('svg.daily:not([data-seen])').forEach(s => { s.dataset.seen = 1; goals(s); });
  if (!TIME || !h || h.dataset.ny) return; h.dataset.ny = 1;
  if (rb) rb.insertAdjacentHTML('beforeend', TREE() + SANTA());
  if (WISH) h.querySelector('.wrap').insertAdjacentHTML('afterbegin', '<p class="nyw">Happy New Year!</p>');
  h.insertAdjacentHTML('afterbegin', `<div class="nyf" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => { const s = 4 + i * 7 % 6; return `<i style="left:${(i * 37 + 5) % 100}%;width:${s}px;height:${s}px;--x:${(i % 2 ? -1 : 1) * (10 + i * 5 % 30)}px;animation-duration:${9 + i * 5 % 8}s;animation-delay:${(i * 1.300 % 9).toFixed(1)}s"></i>`; }).join('')}</div>`);
}
dress();
document.addEventListener('DOMContentLoaded', () => { if (TIME) document.querySelector('header.top')?.insertAdjacentHTML('afterend', '<div class="nyl" aria-hidden="true"></div>'); const v = document.querySelector('#v-rate'); if (!v) return; new MutationObserver(draw).observe(v, { childList: true, subtree: true }); draw(); });
window.FEST = { get hat() { return TIME ? HAT : ''; }, dress, time: TIME };
}
