// "Water and other drinks", off for everybody until switched on: eight small glasses in the diary, one tap for one glass, and a line on the first screen. Drinks that are in the diary already count by themselves.
// What counts comes from the page of the NHS (opened on 29 Dec 2026, last reviewed 17 May 2023): 6 to 8 cups or glasses of fluid a day; water, lower-fat milk and lower-sugar drinks, tea and coffee too. No reminder, no streak, nothing red.
// Kept on the phone with the answers about sleep and movement (S.days). No question to an AI, nothing is sent.
{
const X = window.FOOD, { esc, R, S, ACT, dayKey } = X, on = () => !!window.FACE && !FACE.gone('water'), GLASS = 200, today = () => dayKey(Date.now());
const NHS = 'https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/';
const STRONG = /\b(beer|lager|ale|wine|sake|soju|makgeolli|vodka|whisk(?:e)?y|rum|gin|tequila|cocktail|champagne|prosecco|cider|brandy|cognac|liqueur|sangria|spritz)\b|맥주|소주|막걸리|와인|위스키|보드카|칵테일|하이볼|사케|啤酒|白酒|红酒|葡萄酒|黄酒|清酒|烧酒|威士忌|伏特加|鸡尾酒|香槟|(?<!\p{L})(?:пив[оа]|вин[оа]|горілк\p{L}*|віскі|коньяк\p{L}*|шампанськ\p{L}*|сидр\p{L}*)(?!\p{L})/iu, FREE = /non.?alcoholic|alcohol.?free|\b0[.,]0|root beer|ginger (?:beer|ale)|무알|논알|безалкогольн|无酒精|无醇/iu;
const drinks = () => Object.values(S.meals).filter(m => dayKey(m.at) === today()).sort((a, b) => a.at - b.at).flatMap(m => m.items || []).filter(i => i.g > 0 && (i.drink || /^(coffee|greentea|kefir)$/.test(i.k) || X.role(i) === 'drink')), names = L => [...new Set(L.map(i => X.nameOf(i)))];
function sum() {
  const own = window.BODY?.get(today()).w || 0, D = drinks(), no = D.filter(i => STRONG.test(i.name || '') && !FREE.test(i.name)), yes = D.filter(i => !no.includes(i)), sweet = yes.filter(i => X.nut(i)[6] > 5), ml = L => L.reduce((a, i) => a + i.g, 0), all = ml(yes) + own * GLASS;
  return { own, all, n: R(all / GLASS), plain: all - ml(sweet), sweet: names(sweet), from: names(yes), no: names(no) };
}
// One glass: a little wider at the top. f = how full it is, 0 to 1.
const glass = (x, f, sweet) => { const y = 31 - 25 * f, w = 6 + 3 * f; return `${f > .04 ? `<path class="wgl${sweet ? ' s' : ''}" d="M${x - 6} 31L${x - w} ${y}H${x + w}L${x + 6} 31Z"/>` : ''}<path class="wgr" d="M${x - 9.500} 4L${x - 6.300} 31.500H${x + 6.300}L${x + 9.500} 4"/>`; };
const row = s => `<svg class="wat" viewBox="0 0 264 36" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => glass(16.500 + i * 33, Math.max(0, Math.min(1, s.all / GLASS - i)), i * GLASS >= s.plain)).join('')}</svg>`;
const list = L => L.map(n => `<span>${esc(n)}</span>`).join(' · '), count = s => `<span>Glasses today</span> <b class="num" translate="no">${s.n}</b>`;
function inner() {
  const s = sum(); return `<h3>Water and other drinks</h3><p class="whm">${count(s)}</p>${row(s)}<p class="sm">${s.n >= 6 ? 'That is enough for most people.' : '6 to 8 glasses a day are right for most people.'}</p>
  <div class="row"><button class="b s" data-a="water">Add a glass of water</button>${s.own ? '<button class="b q s" data-a="waterback">Take one back</button>' : ''}</div>${s.from.length ? `<p class="mut sm"><span>From your diary:</span> ${list(s.from)}</p>` : ''}${s.sweet.length ? `<p class="mut sm"><span>Sweet drinks count too, but they bring sugar:</span> ${list(s.sweet)}</p>` : ''}${s.no.length ? `<p class="mut sm"><span>Not counted:</span> ${list(s.no)}</p>` : ''}
  <details class="hwy"><summary class="sm">How it counts</summary><p class="mut sm"><span>200 ml are one glass. Water, milk, tea and coffee count, and so do the drinks of your meals. Food brings some water as well.</span></p><p class="mut sm"><span>You may need more in the heat, when you move for a long time, when you are ill, pregnant or breastfeeding.</span> <a href="${NHS}" target="_blank" rel="noopener" translate="no">NHS</a></p><p class="mut sm">If a doctor has set a limit for drinking, that one counts.</p></details>`;
}
const card = () => on() ? `<div class="card" id="watday">${inner()}</div>` : '';
const home = () => on() ? `<div class="card row" id="wathome">${line()}</div>` : '', line = () => `<span>${count(sum())}</span><button class="b s" data-a="water">Add a glass of water</button>`;
function paint() { const d = document.querySelector('#watday'), h = document.querySelector('#wathome'); if (d) { const o = !!d.querySelector('details')?.open; d.innerHTML = inner(); d.querySelector('details').open = o; } if (h) h.innerHTML = line(); }
const put = f => (b => { const w = document.activeElement?.closest?.('#watday,#wathome')?.id; BODY.put(today(), x => { x.w = Math.max(0, Math.min(40, f(x.w || 0))); if (!x.w) delete x.w; }); paint(); if (w) document.querySelector(`#${w} [data-a=water]`)?.focus({ preventScroll: true }); }); // the finger stays where it was
Object.assign(ACT, { water: put(n => n + 1), waterback: put(n => n - 1) });
window.WATER = { card, home, sum, paint };
}
