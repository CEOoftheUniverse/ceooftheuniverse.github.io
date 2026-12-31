// "Movement", off for everybody until switched on: three buttons in the diary, one tap for ten minutes, strength on two days. Always the last seven days, so that no Monday starts at zero.
// What counts comes from the page of the NHS for adults from 19 to 64 (opened on 29 Dec 2026, last reviewed 22 May 2024): 150 minutes of moderate movement a week, or 75 of vigorous, which is why fast minutes count double, and strength on at least two days.
// Kept on the phone with the answers about sleep (S.days[day].e), one letter for every tap: a = ten brisk minutes, v = ten fast ones, g = strength. Never burnt calories, never a price for eating, nothing red, no streak.
{
const X = window.FOOD, { S, ACT, dayKey } = X, on = () => !!window.FACE && !FACE.gone('move'), WEEK = 150, MOST = 60, NHS = 'https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64/';
const noon = d => +new Date(d + 'T12:00:00'), today = () => dayKey(Date.now()), week = () => [6, 5, 4, 3, 2, 1, 0].map(i => dayKey(noon(today()) - i * 864e5)), name = (d, weekday) => LANG.when(new Date(noon(d)), { weekday });
const taps = d => S.days?.[d]?.e || '', times = (d, c) => taps(d).split(c).length - 1, dev = d => window.WATCH?.minutes(d) || [0, 0], real = d => Math.max(10 * (times(d, 'a') + times(d, 'v')), dev(d)[0] + dev(d)[1]), count = d => Math.max(10 * (times(d, 'a') + 2 * times(d, 'v')), dev(d)[0] + 2 * dev(d)[1]), /* taps, or the minutes of a watch (watch.js), whichever is more */ strong = d => taps(d).includes('g');
let pick = null; // the day the buttons write to: today, until a finger chooses another one; the next morning it is today again
const day = () => pick?.on === today() ? pick.d : today();
const icon = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`, BELL = icon('<path d="M8 12h8M8 6.500v11M16 6.500v11M4.800 9v6M19.200 9v6"/>');
const WALK = icon('<circle cx="13" cy="4.200" r="1.900"/><path d="M12.400 8.600 11 14l3 3 .8 4.200M11 14l-1.600 3.700L6.800 21M12.400 8.600 9 10.200l-1 3.200M12.700 9.400l2.300 2.500 2.700.9"/>'), RUN = icon('<circle cx="15.500" cy="4.200" r="1.900"/><path d="M13.400 8.300 10.600 13l3.600 2.600-1 5.600M10.600 13l-1.900 3.600H4.400M13.400 8.300 9.300 7.700 7.200 11M13.700 9l2.500 2.600 3.400-.8"/>');
function inner() {
  const W = week(), d = day(), c = W.reduce((a, x) => a + count(x), 0), g = W.filter(strong).length, tile = (v, pic, t, s, a = '') => `<button class="mvb" data-a="move" data-v="${v}"${a}>${pic}<span>${t}</span><small>${s}</small></button>`;
  return `<h3>Movement this week</h3><p class="whm"><b class="num" translate="no">${c} / ${WEEK}</b> <span>minutes</span></p><div class="bar${c >= WEEK ? ' g' : ''}"><i style="--v:${Math.min(100, Math.round(c / WEEK * 100))}%"></i></div>
  <p class="sm">${c < WEEK ? '<span>150 minutes in a week are right for most adults.</span> <span>Running and fast sport count double.</span>' : `<span>That is enough for this week.</span>${g < 2 ? ' <span>Strength on two days belongs to it.</span>' : ''}`}</p><p class="sm"><span>Days with strength:</span> <b translate="no">${g} / 2</b></p>
  <div class="mv7">${W.map(x => `<button class="mvd" data-a="moveday" data-d="${x}" aria-pressed="${x === d}">${strong(x) ? BELL : ''}<i${count(x) ? ' class="y"' : ''} style="--v:${Math.min(1, count(x) / 60)}"></i><span>${name(x, 'short')}</span><span class="vh" translate="no">${count(x)}</span></button>`).join('')}</div>
  <p class="mvw">${d === today() ? '<span>Today</span>' : `<span>${name(d, 'long')}</span>`}</p><div class="mv3">${tile('a', WALK, 'Walk, bike', '+10 min')}${tile('v', RUN, 'Run, sport', '+10 min, double')}${tile('g', BELL, 'Strength', strong(d) ? 'Done' : 'Once a day', ` aria-pressed="${strong(d)}"`)}</div>${taps(d) ? '<button class="b q s" data-a="moveback">Take the last one back</button>' : ''}${window.SPORT ? SPORT.button() : ''}
  <details class="hwy"><summary class="sm">How it counts</summary><p class="mut sm"><b>Walk, bike</b> <span>So briskly that you can talk, but not sing. Dancing and hiking count too.</span></p><p class="mut sm"><b>Run, sport</b> <span>So fast that you can say only a few words without a breath. Swimming and stairs count too.</span></p><p class="mut sm"><b>Strength</b> <span>Until you need a short rest: weights, push-ups, yoga, heavy shopping bags.</span></p>${W.some(x => dev(x)[0] + dev(x)[1]) ? '<p class="mut sm">Where your watch counted more minutes than your taps, they are used.</p>' : ''}<p class="mut sm"><span>The numbers are for adults from 19 to 64.</span> <span>After a long break or with an illness, ask your doctor first.</span> <a href="${NHS}" target="_blank" rel="noopener" translate="no">NHS</a></p></details>`;
}
const card = () => on() ? `<div class="card" id="mvday">${inner()}</div>` : '';
function paint(back) { const c = document.querySelector('#mvday'); if (!c) return; const o = !!c.querySelector('details').open; c.innerHTML = inner(); c.querySelector('details').open = o; if (back) c.querySelector(back)?.focus({ preventScroll: true }); }
const put = (d, f, back) => { const held = document.activeElement?.closest?.('#mvday'); BODY.put(d, x => { const e = f(x.e || ''); if (e) x.e = e; else delete x.e; }); paint(held && back); }; // the finger stays where it was
Object.assign(ACT, {
  move: b => { const v = b.dataset.v; put(day(), e => v === 'g' && e.includes('g') ? e.replace('g', '') : e.length < MOST ? e + v : e, `[data-v=${v}]`); },
  moveback: () => put(day(), e => e.slice(0, -1), '[data-a=moveback]'),
  moveday: b => { pick = { d: b.dataset.d, on: today() }; paint(`[data-d="${b.dataset.d}"]`); },
});
// The question "How much did you move today?" (body.js), answered by the minutes. Without any minute it stays open.
const level = d => { const m = on() ? real(d) : 0; return m ? m < 30 ? 1 : m < 60 ? 2 : 3 : null; };
const add = s => put(day(), e => [...s].reduce((a, c) => c === 'g' && a.includes('g') || a.length >= MOST ? a : a + c, e)); // sport.js
window.MOVE = { card, level, paint, add };
}
