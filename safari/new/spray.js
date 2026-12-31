// "Less weedkiller": Spray-free % at every food, how tests came to it, and what helps.
// Numbers and reasons are taken over from the food chat's page (tools/spray_make.py, file spray.json); nothing is worked out here.
// That page is not linked: it still holds sentences about somebody's own shopping, and those are private. On for the owner of the page, who asked for it; off for everybody else until switched on.
{
const X = window.FOOD, { $, esc, R, S } = X, on = () => !!window.FACE && !FACE.gone('spray');
const HOW = { m: 'Tests of this food:', g: 'Tests of this kind of food:', e: 'An estimate:' }, PULSE = /^(lentils|white_beans|adzuki|blackbean|chickpea|lupin|mung|soybean|peas)$/;
// Read on 29 Dec 2026: PMID 37812147 (pasta), the pages of the WHO's cancer agency and of the EU.
const BOIL = 'https://doi.org/10.1080/19440049.2023.2264976', WHO = 'https://www.iarc.who.int/featured-news/media-centre-iarc-news-glyphosate/', EU = 'https://food.ec.europa.eu/plants/pesticides/approval-active-substances-safeners-and-synergists/renewal-approval/glyphosate_en';
let D = null, wait = null, broken = false;
const load = () => wait ||= GET('spray.json').then(j => { D = j; }, () => { wait = null; broken = true; }).then(() => { if (D && X.tab === 'foods') window.TABLE?.draw(1); const e = $('#spraybox'); if (e) e.innerHTML = inner(e.dataset.k); });
const val = k => { if (!on()) return null; if (!D && !broken) load(); return D?.f[k]?.[0] ?? null; };
const out = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`, pc = v => v < .01 ? .01 : +v.toPrecision(1), say = s => `<span>${esc(s)}</span>`;
function inner(k) {
  if (!D) { if (!broken) load(); const t = broken ? 'The table did not load. Please open this food once more.' : 'One moment.'; broken = false; return `<h3>Spray-free</h3><p class="mut">${t}</p>`; }
  const r = D.f[k]; if (!r) return '<h3>Spray-free</h3><p><b>No number.</b> <span>I only know one certified farm here, and that says nothing about others.</span></p>'; const [v, how, d, s, l, day] = r, T = s.map(i => D.s[i]);
  return `<h3>Spray-free</h3><p><b class="num" style="font-size:26px">${R(v)} %</b><br><span>100 means that tests find no weedkiller.</span></p>
  <p><b>${HOW[how]}</b> ${say(D.d[d])}</p><p>${T.map(say).join(' ')}</p>
  ${PULSE.test(k) ? `<p><b>In the kitchen:</b> <span>Boil them in plenty of water and pour it away.</span> <span>From pasta about 73 % went into the water within 15 minutes. For beans nobody has measured it yet.</span> ${out(BOIL, 'Study')}</p>` : ''}
  ${day ? `<p>${day < .01 ? 'One portion holds less than 0.01 % of what the EU calls safe for one day at 70 kg.' : `One portion holds about ${pc(day).toLocaleString(LANG.date)} % of what the EU calls safe for one day at 70 kg.`}</p>` : ''}
  <p class="mut sm"><span>Counted for food from shops in Korea.</span>${T.concat(D.d[d]).some(t => t.includes('†')) ? ' <span>† Without a source that I could open.</span>' : ''}</p>
  <details><summary class="sm" style="font-weight:800;min-height:32px;cursor:pointer">Where the numbers come from</summary><p class="sm">100, minus how often tests find glyphosate (up to 45), minus how much they find (up to 35), minus how directly it is sprayed on the plant (up to 20). These weights are a choice.</p><p class="sm"><span>The cancer agency of the WHO calls glyphosate “probably” cancer-causing (2015).</span> ${out(WHO, 'WHO')}<br><span>The EU allows it until December 2033.</span> ${out(EU, 'EU')}</p>${l.length ? `<p class="sm">${l.map(i => `<a href="${esc(D.l[i][1])}" target="_blank" rel="noopener" translate="no">${esc(D.l[i][0])}</a>`).join('<br>')}</p>` : ''}<p class="sm">The numbers are those of the World food ranking, read on 29 December 2026.</p></details>`;
}
const box = k => on() ? `<div class="card" id="spraybox" data-k="${k}" style="display:grid;gap:8px">${inner(k)}</div>` : '';
window.SPRAY = { on, val, box, load };
}
