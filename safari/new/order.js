// "Order it": opens one food in the search of a shop. The person picks the shop once. Price and delivery stand in the shop, this app knows neither and claims neither.
{
const X = window.FOOD, { $, esc, ACT, P, BY } = X;
const CART = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h3l2 11h10l2-8H7"/><circle cx="9.500" cy="19.500" r="1.400"/><circle cx="16.500" cy="19.500" r="1.400"/></svg>';
const shops = () => [...X.REG[P().reg][1], ...(P().own ? [['My shop', P().own]] : [])];
// Somebody who chose a shop before this button existed has chosen too.
const picked = () => { const p = P(); return shops().length > 0 && !!(p.pick ?? (p.shop > 0 || p.own)); };
// c: 'ob' is the small round one of a table, everything else says its words. d: a whole dish instead of one food, n = its name, q = the words for the search.
function btn(k, c = 'b s', d) {
  const n = esc(d ? d.n : X.nm(k)), small = c === 'ob', say = t => small ? CART : `${CART}<span>${t}</span>`; if (!picked()) return `<button class="${c} oc" data-a="order" data-k="${k}"${d ? ` data-n="${n}" data-q="${esc(d.q)}"` : ''} aria-label="Order ${n}">${say('Order it')}</button>`;
  const s = esc(X.shopOf()[0]); return `<a class="${c} oc" data-a="ordered" href="${esc(X.shopUrl(d ? d.q : X.term(k)))}" target="_blank" rel="noopener" aria-label="Order ${n} in ${s}">${say(`Order it in ${s}`)}</a>`;
}
let last = []; // the food or the dish the sheet speaks of
function ask(k, d) {
  last = [k, d]; const L = shops(), q = encodeURIComponent(d ? d.q : X.term(k));
  X.sheet(`<div class="row" style="flex-wrap:nowrap;padding-inline-end:44px">${d ? '' : X.tile(BY[k].t, 64)}<div><h2>Order it</h2><p class="mut">${esc(d ? d.n : X.nm(k))}</p></div></div>
  ${L.length ? `<p>Pick your shop. I ask once, afterwards one tap opens the food there.</p><div class="osh">${L.map((s, i) => `<a class="b p" data-a="ordershop" data-i="${i}" href="${esc(s[1].replace('{q}', q))}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join('')}</div>` : '<p>Tell me where you shop, then I show the shops of that place.</p>'}
  <label style="display:grid;gap:6px"><b>Your place</b><select class="fld" id="oreg">${Object.entries(X.REG).map(([r, [n]]) => `<option value="${r}" ${r === P().reg ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  <button class="b s" data-a="orderown">Any other shop</button><p class="mut sm">The price and the cost of delivery stand in the shop. You pay there, never here.</p>`);
}
// What stands on the page gets its new links, and the person stays where they are.
function paint() { const y = scrollY, t = X.tab; if (t === 'foods') window.TABLE?.draw(1); else if (t === 'shop') X.renderShop(); else if (t === 'rate') { X.renderRate(); X.M && X.fresh(); } scrollTo(0, y); }
Object.assign(ACT, {
  order: b => ask(b.dataset.k, b.dataset.q ? { n: b.dataset.n, q: b.dataset.q } : undefined), ordered: () => { }, orderown: () => X.ownSheet(),
  ordershop: b => { const p = P(), i = +b.dataset.i, n = shops()[i]?.[0]; setTimeout(() => { p.shop = i; p.pick = 1; X.keep(); X.close(); paint(); X.toast(`${n} is your shop now. You can change it on the Shop page.`); }, 0); }
});
document.addEventListener('change', e => { if (e.target.id !== 'oreg') return; const p = P(); p.reg = e.target.value; p.shop = p.map = p.pick = 0; X.list.relist(); X.keep(); paint(); ask(...last); });
window.ORDER = { btn, ask, picked, shops, paint };
}
