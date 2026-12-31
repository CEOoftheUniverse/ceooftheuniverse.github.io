// Sleep, movement and food of one day. Two options, both off at the start ("Show or hide parts"):
//   sleep  meal and sleep side by side: the last meal, the last coffee and the night after them
//   one    the day in one number: the plain average of food, sleep and movement, next to yesterday
// One tap each, nothing typed, nothing measured. Where somebody opened the file of a phone, watch or ring (watch.js), it answers, until the own tap says otherwise. S.days: { "2026-12-29": { s: 0 to 3, the night that ended on this morning; m: 0 to 3, the movement of this day; e: the taps of move.js; ns, nm: 1 after "×" } }, for the last 400 days.
{
const X = window.FOOD, { $, esc, R, S, ACT, dayKey } = X, two = n => String(n).padStart(2, '0');
const ASK = { s: ['How did you sleep?', ['Badly', 'So-so', 'Well', 'Very well']], m: ['How much did you move today?', ['Hardly', 'A short walk', 'Half an hour', 'An hour or more']] };
const on = k => !!window.FACE && !FACE.gone(k), get = d => { const x = S.days?.[d] || {}, w = window.WATCH?.of(d) || {}, a = window.MOVE?.level(d), m = x.m ?? (a == null ? w.m : w.m == null ? a : Math.max(a, w.m)), s = x.s ?? w.s; return { ...x, ...(s == null ? {} : { s }), ...(m == null ? {} : { m }) }; }, /* the minutes of move.js and the file of a watch answer the questions, a tapped answer wins */ at = (d, h) => +new Date(`${d}T${two(h)}:00:00`), before = (d, n = 1) => dayKey(at(d, 12) - n * 864e5), today = () => dayKey(Date.now());

/* ---------- which meal belongs to which night ---------- */
const CUP = /coffee|latte|cappuc|mocha|americano|espresso|macchiato|커피|라떼|라테|아메리카노|모카|에스프레소|咖啡|拿铁|кав[аиу]|лате|капучино|еспресо/i, FREE = /decaf|caffeine.free|디카페인|без кофеїн|低因|脱因|无咖啡因/i;
const cup = i => i.g > 0 && (i.k === 'coffee' || X.role(i) === 'drink' && CUP.test(i.name) && !FREE.test(i.name));
// From three in the afternoon until five in the morning something eaten can be the last meal before the night. Coffee counts from five to five.
function nights() {
  const N = {}; Object.values(S.meals).forEach(m => { const L = (m.items || []).filter(i => i.g > 0); if (!L.length) return; const h = new Date(m.at).getHours(), k = dayKey(m.at), n = N[h < 5 ? k : before(k, -1)] ??= {}; if ((h < 5 || h >= 15) && L.some(i => X.role(i) !== 'drink')) n.meal = Math.max(n.meal || 0, m.at); if (L.some(cup)) n.coffee = Math.max(n.coffee || 0, m.at); }); return N;
}
const clock = t => { const d = new Date(t); return two(d.getHours()) + ':' + two(d.getMinutes()); };

/* ---------- early against late ---------- */
// Minutes after noon, from -420 (five in the morning) to 1020.
const mins = (t, d) => R((t - at(before(d), 12)) / 6e4), hm = n => { const x = (n + 2160) % 1440; return two(Math.floor(x / 60)) + ':' + two(x % 60); }, of = s => { const [h, m] = s.split(':').map(Number), n = (h * 60 + m + 720) % 1440; return n > 1020 ? n - 1440 : n; };
function split(kind, N) { // the line is the own bedtime minus three hours (coffee: nine), else the middle of the own evenings. At least five nights on each side.
  const L = [...new Set([...Object.keys(S.days || {}), ...(window.WATCH?.days() || [])])].map(d => [d, get(d)]).filter(([d, x]) => x.s != null && N[d]?.[kind]).map(([d, x]) => [mins(N[d][kind], d), x.s >= 2]); if (L.length < 10) return null; const z = window.RHYTHM?.last(), T = L.map(x => x[0]).sort((a, b) => a - b), h = T.length >> 1, cut = z ? of(z[kind]) : R((T[h - 1] + T[h]) / 60) * 30;
  const side = f => { const M = L.filter(x => f(x[0])); return [M.filter(x => x[1]).length, M.length]; }, a = side(t => t < cut), b = side(t => t >= cut); return a[1] < 5 || b[1] < 5 ? null : { cut: hm(cut), a, b };
}

/* ---------- pictures ---------- */
const moon = v => { const f = (v + 1) / 4, r = 9 * Math.abs(1 - 2 * f); return `<svg viewBox="0 0 22 22" class="mn" aria-hidden="true"><circle cx="11" cy="11" r="9" ${v == null ? 'fill="none" stroke="var(--mut)" stroke-dasharray="2 3" opacity=".6"' : 'fill="var(--mut)" opacity=".35"'}/>${v == null ? '' : `<path d="M11 2A9 9 0 0 1 11 20A${r} 9 0 0 ${f < .5 ? 0 : 1} 11 2z" fill="#f5b72e"/>`}</svg>`; };
const steps = v => `<svg viewBox="0 0 22 22" class="mn" aria-hidden="true">${[0, 1, 2, 3].map(i => `<rect x="${1.5 + i * 5}" y="${15 - i * 4}" width="4" height="${5 + i * 4}" rx="1.5" fill="${i <= v ? '#6fbf73' : 'var(--mut)'}" ${i <= v ? '' : 'opacity=".35"'}/>`).join('')}</svg>`;
const ask = (k, d = today(), end = '') => `<div class="bqh"><b>${ASK[k][0]}</b>${end}</div><div class="bq">${ASK[k][1].map((t, i) => `<button class="chip" data-a="body" data-k="${k}" data-v="${i}" data-d="${d}" aria-pressed="${get(d)[k] === i}">${k === 's' ? moon(i) : steps(i)}<span>${t}</span></button>`).join('')}</div>`;

/* ---------- the two cards of the diary ---------- */
function sleep() {
  const N = nights(), D = [6, 5, 4, 3, 2, 1, 0].map(n => before(today(), n)), cell = (d, k) => N[d]?.[k] ? clock(N[d][k]) : '–', say = (t, s) => s ? `<p style="margin:0 0 8px">${t(s)} <span>Later than that, you slept well in ${s.b[0]} of ${s.b[1]} nights.</span></p>` : '', a = split('meal', N), b = split('coffee', N);
  return `<div class="card" id="slp"><h3>Meal and sleep</h3>${ask('s')}
    <table class="slt"><thead><tr><th></th>${D.map(d => `<th scope="col">${LANG.when(new Date(at(d, 12)), { weekday: 'short' })}</th>`).join('')}</tr></thead><tbody><tr><th scope="row">Sleep</th>${D.map(d => `<td>${moon(get(d).s)}<span class="vh">${get(d).s == null ? '–' : ASK.s[1][get(d).s]}</span></td>`).join('')}</tr><tr><th scope="row">Last meal</th>${D.map(d => `<td>${cell(d, 'meal')}</td>`).join('')}</tr><tr><th scope="row">Last coffee</th>${D.map(d => `<td>${cell(d, 'coffee')}</td>`).join('')}</tr></tbody></table><p class="mut sm" style="margin:0 0 10px">Each column is the evening and the night before that morning.</p>
    ${say(s => `<span>Last meal before ${s.cut}: you slept well in ${s.a[0]} of ${s.a[1]} nights.</span>`, a)}${say(s => `<span>Last coffee before ${s.cut}: you slept well in ${s.a[0]} of ${s.a[1]} nights.</span>`, b)}<p class="mut sm">${a || b ? 'It can be chance. Change only this one thing for a week and look again.' : 'From five early and five late evenings on, I compare them.'}</p></div>`;
}
function day(d) { // the plain average of what is known, from two parts on
  const L = Object.values(S.meals).filter(m => dayKey(m.at) === d && m.items?.length && !X.score(m).none), x = get(d), P = [L.length ? L.reduce((a, m) => a + X.score(m).total, 0) / L.length : null, x.s == null ? null : 25 * (x.s + 1), x.m == null ? null : 25 * (x.m + 1)], K = P.filter(v => v != null); return { P, v: K.length > 1 ? K.reduce((a, b) => a + b, 0) / K.length : null };
}
function one() {
  const t = day(today()), y = day(before(today())), bar = (n, v) => v == null ? `<div class="bar g"><span>${n}</span><span>–</span><i style="--v:0%"></i></div>` : X.bar(n, v);
  return `<div class="card" id="oneday"><h3>Your day in one number</h3>${t.v == null ? '<p class="mut">With two of these three your day gets its number.</p>' : `<div class="row" style="align-items:baseline"><b class="num" style="font-size:44px;line-height:1">${R(t.v)}</b>${y.v == null ? '' : `<span class="mut">Yesterday ${R(y.v)}</span>`}</div>`}<div class="bars" style="margin:10px 0 16px">${bar('Food', t.P[0])}${bar('Sleep', t.P[1])}${bar('Movement', t.P[2])}</div><div style="display:grid;gap:14px;margin-bottom:14px">${on('sleep') ? '' : `<div>${ask('s')}</div>`}<div>${ask('m')}</div></div>
    <details class="hwy"><summary class="sm">How it counts</summary><div class="mut sm"><p><span>The plain average of the three.</span> <span>Food is the average of your meals today.</span> ${window.WATCH?.days().length ? '<span>Sleep and movement are your own words in four steps, 25, 50, 75 and 100.</span> <span>Where you gave no answer, the file of your phone, watch or ring chose the step.</span>' : '<span>Sleep and movement are your own words in four steps, 25, 50, 75 and 100. Nothing is measured.</span>'}${S.days?.[today()]?.m == null && window.MOVE?.level(today()) != null ? ' <span>Today the minutes under “Movement this week” chose the step.</span>' : ''}</p><p><span>At least 150 minutes of movement a week are recommended, a little over 20 minutes a day</span> (<a href="https://www.who.int/news-room/fact-sheets/detail/physical-activity" target="_blank" rel="noopener">World Health Organization</a>)</p></div></details></div>`;
}
const cards = () => (on('one') ? one() : '') + (on('sleep') ? sleep() : '');

/* ---------- the same question on the start page, at its time ---------- */
function home() { const h = new Date().getHours(), x = get(today()), k = (on('sleep') || on('one')) && h >= 4 && h < 14 && x.s == null && !x.ns ? 's' : on('one') && h >= 18 && x.m == null && !x.nm ? 'm' : ''; return k ? `<div class="card" id="bodyask" style="margin-bottom:12px;text-align:start">${ask(k, today(), `<button class="st2" data-a="bodyno" data-k="${k}" aria-label="Not today">×</button>`)}</div>` : ''; }
const paint = () => { const a = $('#slp'), b = $('#oneday'), c = $('#bodyask'); if (a) a.outerHTML = sleep(); if (b) b.outerHTML = one(); if (c) c.outerHTML = home(); };
const put = (d, f) => { const o = S.days ??= {}, x = o[d] ??= {}; f(x); if (!Object.keys(x).length) delete o[d]; Object.keys(o).sort().slice(0, -400).forEach(k => delete o[k]); X.mine(); paint(); };
Object.assign(ACT, { body: b => { const { k, v, d } = b.dataset; put(d, x => { if (x[k] === +v) delete x[k]; else x[k] = +v; }); }, bodyno: b => put(today(), x => { x['n' + b.dataset.k] = 1; }) });
const tidy = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([d]) => /^\d{4}-\d\d-\d\d$/.test(d)).sort().slice(-400).map(([d, x]) => [d, Object.fromEntries(['s', 'm', 'ns', 'nm'].concat(x?.w > 0 ? 'w' : []).filter(k => Number.isInteger(x?.[k]) && x[k] >= 0 && x[k] <= (k === 'w' ? 40 : 3)).map(k => [k, x[k]]).concat(typeof x?.e === 'string' && /^[avg]+$/.test(x.e) ? [['e', x.e.slice(0, 60)]] : []))])); // what comes from a copy or from the database
window.BODY = { cards, home, tidy, get, put, night: d => nights()[d] || {} };
}
