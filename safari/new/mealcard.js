// How to eat it: when, how fast, with whom, with which music, with or without a recipe, and what helps afterwards. Short lines beside the meal, from its foods and the own diary; the studies are folded under "Why".
// No timer, no blame, no AI until somebody asks for the steps.
{
const X = window.FOOD, { $, esc, S, ACT, DISH } = X, SRC = (u, n) => `(<a href="https://doi.org/${u}" target="_blank" rel="noopener">${n}</a>)`, two = n => String(n).padStart(2, '0');
// When this person usually has this meal: the middle time of day, from three times on.
function usual(m) {
  const L = Object.values(S.meals).filter(x => x.id !== m.id && x.title.toLowerCase() === m.title.toLowerCase()).map(x => { const d = new Date(x.at); return d.getHours() * 60 + d.getMinutes(); }).sort((a, b) => a - b); if (L.length < 3) return '';
  const t = Math.round(L[L.length >> 1] / 15) * 15 % 1440; return `${two(Math.floor(t / 60))}:${two(t % 60)}`;
}
// The recipe that shares most foods with this plate, if it shares at least two foods and more than half.
function dish(m) { const K = new Set(m.items.filter(i => i.g > 0).map(i => i.k)); return DISH.map((d, i) => { const n = d.it.filter(([k]) => K.has(k)).length; return { d, i, n, v: n / d.it.length }; }).filter(x => x.n > 1 && x.v > .5).sort((a, b) => b.v - a.v)[0]; }
const row = (n, L) => `<div class="hw"><b>${n}</b><span>${L.filter(Boolean).map(t => t[0] === '<' ? t : `<span>${t}</span>`).join(' ')}</span></div>`;
// Slow and calm, or silence: that is what two studies carry. Which kind of music is taste, so it is asked with one tap and never set for everybody.
const TUNE = { calm: 'Slow and calm', voices: 'Voices only, no instruments, no beats', inst: 'Instruments only, no voices', loved: 'What you love', quiet: 'Silence' };
// Much that turns into blood sugar fast: 75 g of carbohydrates, the amount of the doctors' sugar test, or 25 g of sugar out of drinks and sweets.
const quick = m => { const t = X.score(m).t; return t[4] - t[5] >= 75 || m.items.reduce((a, i) => a + (!i.k && (i.drink || i.nova > 2) || i.k && X.BY[i.k].g === 'Honey' ? X.nut(i)[6] * i.g / 100 : 0), 0) >= 25; };
function box(m) {
  const I = m.items.filter(i => i.g > 0); if (!I.length) return ''; const u = usual(m), r = window.RHYTHM?.soon(), near = (window.AGAIN?.pairs() || []).find(x => x.a === 'me' || x.b === 'me'), pal = near && (S.folk || []).find(p => p.id === (near.a === 'me' ? near.b : near.a));
  const d = dish(m), plain = I.every(i => (i.cook === 'raw' || i.cook === 'boiled') && (i.k || i.nova < 3)), /* pizza has no mark for how it was made, but it is not raw */ cup = I.some(i => i.k === 'coffee'), main = m.type === 'meal', z = window.RHYTHM?.last(), walk = quick(m);
  return `<h3>How to eat it</h3>
  ${row('When', [cup ? z ? `With coffee: before ${z.coffee}, nine hours before you sleep.` : 'With coffee: nine hours before sleep or earlier.' : main ? z ? `Before ${z.meal}, three hours before you sleep.` : 'Three hours before sleep or earlier.' : 'When you are hungry.', u && `You usually eat it around ${u}.`, r && `Next in your rhythm: ${r.hm}.`])}
  ${row('How fast', ['Slowly. Put the fork down now and then.'])}
  ${row('With whom', ['With somebody you like, or alone in peace. Without a screen.', pal && `<span>${esc(pal.n)}: the taste closest to yours.</span>`])}
  ${row('Music', [TUNE[S.tune] ? `<span>${TUNE[S.tune]}</span> (<span>your taste</span>)` : 'Slow and calm, or silence.', `<button class="b q sm" data-a="tune">${TUNE[S.tune] ? 'Change' : 'My taste'}</button>`])}
  ${row('Recipe', d ? [`<span>${esc(d.d.n)}</span>,`, `${d.d.min} minutes.`, `<button class="b q sm" data-a="shopdish" data-v="${d.i}">Show the steps</button>`] : plain ? ['You need none. Everything here is raw or steamed.'] : ['With or without, as you like.', m.ex ? '' : '<button class="b q sm" data-a="cooksteps">Write me the steps</button>'])}
  ${walk ? row('Afterwards', ['Some short, easy walks instead of sitting.']) : ''}
  <details class="hwy"><summary class="sm">Why</summary><div class="mut sm">${cup ? `<p><span>Later coffee shortened the sleep, 24 studies pooled</span> ${SRC('10.1016/j.smrv.2023.101764', 'Gardiner 2023')}</p>` : main ? `<p><span>Less time went with far more heartburn, 147 patients and 294 others</span> ${SRC('10.1111/j.1572-0241.2005.00354.x', 'Fujiwara 2005')}</p>` : ''}<p><span>Slow eaters took in less and were no hungrier, 22 studies</span> ${SRC('10.3945/ajcn.113.081745', 'Robinson 2014')}</p><p><span>With a distraction people ate more, also at the next meal, 24 studies</span> ${SRC('10.3945/ajcn.112.045245', 'Robinson 2013')}</p><p><span>Eating lasted longest with slow music, and longer with any music than in silence, two experiments with chocolate</span> ${SRC('10.1016/j.appet.2020.104801', 'Mathiesen 2020')}</p><p><span>With music people ate slightly more, so little that it can be chance, nine articles</span> ${SRC('10.3390/nu13082571', 'Cui 2021')}</p>${walk ? `<p><span>After a meal, breaks with easy walking kept the blood sugar lower than standing or sitting, seven trials of one day, mostly with overweight adults</span> ${SRC('10.1007/s40279-022-01649-4', 'Buffey 2022')}</p>` : ''}</div></details>`;
}
const paint = () => { const b = $('#howbox'), on = !!$('#howbox details[open]'); if (!b || !X.M) return; b.innerHTML = box(X.M); b.hidden = !b.innerHTML; if (on && $('#howbox details')) $('#howbox details').open = true; };
ACT.tune = () => X.sheet(`<h2 style="padding-inline-end:44px">Music while you eat</h2><p>Slow music goes with slow eating. The kind of music is your own taste.</p><div style="display:grid;gap:10px">${Object.entries(TUNE).map(([k, t]) => `<button class="b ${S.tune === k ? 'p' : 's'}" data-a="tuneset" data-v="${k}" aria-pressed="${S.tune === k}">${t}</button>`).join('')}</div>`);
ACT.tuneset = b => { S.tune = S.tune === b.dataset.v ? '' : b.dataset.v; X.mine(); X.close(); paint(); };
ACT.cooksteps = () => { const q = $('#mq'); if (!q) return; q.value = LANG.tr('How do I cook this, step by step, with times and the moment for salt?'); ACT.askmeal(); $('#qabox').scrollIntoView({ block: 'center', behavior: 'auto' }); };
window.MEALCARD = { paint, box, usual, dish };
}
