// "Food photos", off for others and on for the owner of the page: the own meal photos as a wall, and four openly licensed photos of other people as examples. A photo opens its meal, "All photos" leads back to the same place.
// Only this person sees the own photos. No likes, no followers, no invented people. Photos of other people need a place where visitors may write; this page has none, and the wall says so.
// The examples: author and licence from the official interface of Wikimedia Commons, 29 Dec 2026, only made smaller. Claude read each photo once. What it was less than 60 % sure of is left out or corrected with the words of the photographer.
{
const X = window.FOOD, { $, esc, R, S, ACT } = X, on = () => !!window.FACE && !FACE.gone('wall'), gone = k => !!window.FACE?.gone(k), COMMONS = 'https://commons.wikimedia.org/wiki/File:', CC = 'https://creativecommons.org/';
// One food: a key of the table, or a name with its values per 100 g. g = from, best, to.
const it = (k, g, cook, x, y, sure, n, nova, veg, role) => n ? { k: '', name: k, g, cook, x, y, sure, n, nova, veg, role, drink: false } : { k, g, cook, x, y, sure }, OMELETTE = [150, 10, 9, 2.5, 7, 0, 6, 450];
// c: file, author, licence and its page. al: the name of the dish for the search of a shop in that place.
const EX = [
  { img: 'ex1.webp', r: 1.333, c: 'file|Homemade_lunch_box.jpg|MassaWikiniki|CC0|publicdomain/zero/1.0/', al: { kr: '가라아게 도시락', cn: '炸鸡块便当', jp: '唐揚げ弁当' }, title: 'Fried chicken bento', items: [
    it('Fried chicken (karaage)', [75, 100, 130], 'deep', 60, 58, 95, [290, 20, 18, 4, 12, .5, 1, 600], 3, 0, 'protein'), it('white_rice', [140, 180, 230], 'boiled', 62, 36, 95), it('chestnut', [12, 22, 40], 'boiled', 68, 45, 90), it('Rolled omelette', [45, 62, 80], 'fried', 30, 44, 95, OMELETTE, 3, 0, 'protein'), it('spinach', [35, 50, 75], 'boiled', 33, 57, 80), it('Cucumber slices', [35, 48, 65], 'raw', 42, 41, 97, [15, .7, .1, 0, 3.6, .5, 1.7, 2], 1, 100, 'veg'), it('tomato', [25, 33, 45], 'raw', 34, 34, 98)] },
  { img: 'ex2.webp', r: 1.356, c: 'file|Makunouchi_bento_of_Hotto_Motto.jpg|毒島みるく|CC0|publicdomain/zero/1.0/', al: { kr: '고등어구이 도시락', cn: '烤鲭鱼便当', jp: '焼き鯖弁当' }, title: 'Grilled mackerel bento', items: [
    it('white_rice', [180, 220, 270], 'boiled', 61, 61, 97), it('mackerel_chub', [50, 70, 90], 'grilled', 41, 30, 92), it('chicken', [60, 80, 105], 'grilled', 29, 46, 72), it('Rolled omelette', [20, 28, 38], 'fried', 40, 16, 90, OMELETTE, 3, 0, 'protein'), it('Simmered carrot', [25, 35, 45], 'boiled', 51, 14, 60, [55, .8, .2, 0, 12, 2.5, 8, 350], 3, 90, 'veg'), it('Simmered shiitake', [8, 14, 22], 'boiled', 56, 18, 65, [75, 3, .3, 0, 15, 4, 8, 600], 3, 0, 'veg'), it('radish', [25, 40, 55], 'raw', 24, 23, 70), it('Burdock and carrot, fried in strips', [30, 40, 55], 'fried', 75, 25, 90, [100, 1.8, 3.5, .5, 15, 4, 7, 550], 3, 85, 'veg'), it('Pickled mustard greens', [22, 32, 45], 'fried', 23, 67, 80, [60, 2, 3, .4, 6, 3, 1.5, 1200], 3, 90, 'veg')] },
  { img: 'ex3.webp', r: 1.333, c: 'file|Homemade_bento.jpg|Maria_from_McLean,_Virginia,_USA|CC_BY_2.0|licenses/by/2.0/', al: { kr: '우동 도시락', cn: '乌冬面便当', jp: 'うどん弁当' }, title: 'Udon bento', items: [
    it('Udon noodles', [120, 160, 210], 'boiled', 32, 24, 93, [125, 3, .4, .1, 27, 1.3, .3, 120], 3, 0, 'grain'), it('Flying fish roe', [4, 7, 11], 'raw', 32, 18, 90, [110, 15, 3, .8, 8, 0, 6, 1200], 3, 0, 'protein'), it('broccoli', [30, 45, 65], 'fried', 76, 37, 95), it('Fried cuttlefish balls', [20, 28, 38], 'fried', 60, 30, 90, [200, 15, 11, 3, 10, .5, 2, 550], 3, 5, 'protein'), it('Soup in a small bottle', [7, 12, 18], 'raw', 75, 25, 90, [90, 3, 2, .3, 15, 0, 10, 2500], 3, 0, 'sauce'), it('Kamaboko fish cake', [35, 50, 70], 'boiled', 22, 68, 90, [95, 12, .9, .2, 10, 0, 2, 900], 4, 0, 'protein'), it('peach', [25, 35, 50], 'raw', 22, 87, 90), it('Mini toasts', [18, 26, 36], 'grilled', 48, 72, 90, [310, 11, 4, .9, 56, 6, 6, 500], 3, 0, 'grain'), it('button', [25, 35, 48], 'grilled', 73, 79, 90)] },
  { img: 'ex4.webp', r: 1.333, c: 'file|Egg_Fried_rice.jpg|Anna_Ekambaram|CC_BY-SA_4.0|licenses/by-sa/4.0/', al: { kr: '계란 야채 볶음밥', cn: '鸡蛋蔬菜炒饭', jp: '卵野菜チャーハン' }, title: 'Egg fried rice', items: [
    it('white_rice', [130, 170, 220], 'fried', 45, 39, 92), it('eggs_jeju', [10, 20, 35], 'fried', 59, 37, 75), it('Green pepper and chilli', [10, 18, 28], 'fried', 43, 41, 72, [27, 1, .3, .1, 6, 2, 3, 120], 1, 100, 'veg'), it('carrot', [10, 15, 25], 'fried', 47, 72, 90), it('tomato', [8, 16, 25], 'fried', 68, 54, 75), it('peas', [7, 11, 17], 'fried', 53, 59, 95), it('Cabbage and onion', [10, 20, 35], 'fried', 28, 47, 60, [35, 1.3, .2, 0, 7, 2, 4, 120], 1, 100, 'veg')] }];
const meal = i => ({ ex: true, wall: 1, no: i, r: EX[i].r, img: EX[i].img, ...X.clean({ title: EX[i].title, type: 'meal', items: EX[i].items }) }), said = t => t.replace(/_/g, ' '), away = (u, t) => `<a href="${u}" target="_blank" rel="noopener" translate="no">${esc(said(t))}</a>`;
const by = i => { const [, f, n, l, u] = EX[i].c.split('|'); return `${away(COMMONS + encodeURIComponent(f), n)} · ${away(CC + u, l)}`; };
// The own photos in the chosen order. A meal without a number of enjoyment stands behind the others.
const PAGE = 24, SORT = { new: ['Newest', () => 0], best: ['Best score', m => X.score(m).total], joy: ['Enjoyed most', m => m.joy ?? -1] }; let sort = 'new', shown = PAGE, at = 0;
const mine = () => Object.values(S.meals).filter(m => m.thumb).map(m => [m, SORT[sort][1](m)]).sort((a, b) => b[1] - a[1] || b[0].at - a[0].at).map(x => x[0]);
const day = t => { const d = new Date(t), now = Date.now(); return X.dayKey(t) === X.dayKey(now) ? 'Today' : LANG.when(d, { day: 'numeric', month: 'short', ...(d.getFullYear() === new Date(now).getFullYear() ? {} : { year: 'numeric' }) }); };
const tile = (m, a, line) => { const s = X.score(m); return `<button class="wlt" data-a="wallopen" ${a}><img src="${esc(m.thumb || m.img)}" alt="" loading="lazy">${m.ex ? '<span class="tag">Example</span>' : ''}${s.none ? '' : `<b class="wls" translate="no">${R(s.total)}</b>`}<span class="wln">${esc(m.title)}</span>${line}</button>`; };
function html() {
  const L = mine();
  return `<div id="wall"><h2 style="padding-inline-end:44px">Food photos</h2><h3>Yours, only you see them</h3>
  ${L.length ? `${L.length > 1 ? `<div class="chips" role="group" aria-label="Order of the photos">${Object.entries(SORT).map(([k, [n]]) => `<button class="chip" data-a="wallsort" data-v="${k}" aria-pressed="${k === sort}">${n}</button>`).join('')}</div>` : ''}<div class="wlg">${L.slice(0, shown).map(m => tile(m, `data-id="${esc(m.id)}"`, `<span class="mut sm">${day(m.at)}</span>`)).join('')}</div>${L.length > shown ? '<button class="b s" data-a="wallmore">Show more photos</button>' : ''}` : '<p>Your first photo comes here by itself.</p><div class="row"><button class="b p s" data-a="photo">Take or choose a photo</button></div>'}
  <h3>Examples from other people</h3><div class="wlg">${EX.map((_, i) => tile(meal(i), `data-x="${i}"`, '')).join('')}</div>
  <p class="mut sm"><span>Photos from Wikimedia Commons, only made smaller:</span> ${EX.map((_, i) => by(i)).join(', ')}</p><p class="mut sm">This page cannot take photos of other people yet.</p></div>`;
}
const draw = () => { const w = $('#wall'); if (w) w.outerHTML = html(); };
// Nothing was changed on the page of a saved meal: then it may close when the person goes back.
const same = m => { const o = S.meals[m.id]; return !!o && ['title', 'type', 'joy', 'remark'].every(k => (o[k] ?? '') === (m[k] ?? '')) && JSON.stringify(o.items) === JSON.stringify(m.items); };
function open() { // from the diary, or back from the page of a photo
  const back = X.tab === 'rate' && !!X.M?.wall; if (back) { if (X.M.ex || same(X.M)) X.M = null; X.go('diary'); scrollTo(0, 0); } else { shown = PAGE; at = 0; }
  X.sheet(html()); $('#dlg').scrollTop = at;
}
const head = h => on() ? `<div class="row" style="justify-content:space-between">${h}<button class="b s" data-a="wall">Photos</button></div>` : '';
const top = m => m.wall ? '<div><button class="b s" data-a="wall">All photos</button></div>' : '';
const under = m => m.wall ? `${m.ex ? `<p class="mut sm"><span>Photo:</span> ${by(m.no)}</p>` : ''}<div class="row"><button class="b p s" data-a="wallwant">I want this</button>${gone('ask') ? '' : '<button class="b s" data-a="wallask">Ask</button>'}</div>` : '';
const note = () => '<p class="wrap mut sm" style="margin-top:10px"><span>Claude read this photo on 29 December 2026.</span> <span>What it was not sure of is left out, or corrected with the words of the photographer.</span></p>';
// "I want this": order the dish, buy its foods, or cook it.
const foods = m => [...new Set(m.items.filter(i => i.g > 0 && i.k && X.aisle(i.k) && !X.list.avoid(i.k)).map(i => i.k))];
function want() {
  const m = X.M; if (!m) return; const K = foods(m), d = window.MEALCARD?.dish(m), q = m.ex && EX[m.no]?.al[X.P().reg] || m.title;
  X.sheet(`<h2 style="padding-inline-end:44px">I want this</h2><div class="row" style="flex-wrap:nowrap;margin:10px 0 14px">${m.img ? `<img class="wli" src="${esc(m.img)}" alt="">` : ''}<b>${esc(m.title)}</b></div><div class="wlw">${window.ORDER?.btn('', 'b p', { n: m.title, q }) || ''}${K.length && !gone('shop') ? `<button class="b" data-a="walllist">Put these on my list</button><p class="mut sm">${K.map(k => `<span>${esc(X.nm(k))}</span>`).join(' · ')}</p>` : ''}${d ? `<button class="b" data-a="shopdish" data-v="${d.i}">Cook it</button><p class="mut sm">${esc(d.d.n)}</p>` : gone('ask') ? '' : '<button class="b" data-a="wallcook">Cook it</button><p class="mut sm">Claude writes the steps for you.</p>'}</div>`);
}
const again = ACT.again;
Object.assign(ACT, {
  wall: open, wallwant: want, wallsort: b => { sort = b.dataset.v; shown = PAGE; draw(); }, wallmore: () => { shown += PAGE; draw(); },
  wallopen: b => { const m = S.meals[b.dataset.id], x = +b.dataset.x; if (!m && !EX[x]) return; at = $('#dlg').scrollTop; X.close(); X.lay(); X.M = m ? { ...JSON.parse(JSON.stringify(m)), img: m.thumb, wall: 1 } : meal(x); X.go('rate'); scrollTo(0, 0); },
  wallask: () => { const q = $('#mq'); if (!q) return; $('#qabox').scrollIntoView({ block: 'center', behavior: 'auto' }); q.focus({ preventScroll: true }); },
  wallcook: () => { X.close(); ACT.cooksteps(); },
  walllist: () => { const K = foods(X.M); X.renderShop(); const p = X.P(); K.forEach(k => p.rows.some(r => r.k === k) || p.rows.push({ k, hand: 1 })); X.list.weigh(); X.close(); X.list.again(); X.toast('Added to your list.'); }, // the Shop page makes the list first, where there is none yet
  again: b => X.M?.wall && X.M.ex ? open() : again(b)
});
window.WALL = { head, top, under, note };
}
