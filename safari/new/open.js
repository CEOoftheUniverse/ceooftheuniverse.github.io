// Open about itself: what a photo costs and who gets what, and "Tell us". Nothing is sent from here: the person's words go into a small file or the clipboard.
{
const X = window.FOOD, { $, esc, S, ACT } = X, VERSION = '29 December 2026, M8';
const KIND = { mistake: 'A mistake', wish: 'A wish', against: 'A reason against a feature', app: 'Another app that I want' };
// 70 photos for 29 cents, calculated in store/PRICES.md: 20 % sales tax inside the price, then 15 % for the store, 0.25 cents a photo for the AI.
const PACK = [['AI that reads the photos', 17.5], ['Sales tax, here 20 %', 4.8], ['App store, 15 %', 3.6], ['Left for work and yearly store fees', 3]];
const part = ([n, c]) => `<div class="bar g"><span>${n}</span><span>${c.toFixed(1)}</span><i style="--v:${100 * c / 29}%"></i></div>`;
const costText = X.help.costs = () => `<h2 style="padding-inline-end:44px">What this app costs</h2><p><b>Nothing is for sale today.</b> Inside Claude each photo counts towards your own Claude plan, and this app earns nothing from it.</p>
  <h3>One photo</h3><div class="nums"><div><b>0.25</b>cents with the fast model</div><div><b>4.3</b>cents with the careful model</div></div><p class="mut sm">Measured on 16 weighed plates, 10 % of the photos asked twice.</p>
  <h3>If it ever has a price: 70 photos for 29 US cents</h3><p class="mut sm">Who gets how many cents of it:</p>${PACK.map(part).join('')}<p class="mut sm">A plan, not a promise. Unused photos would never expire, and no trial would turn into a payment.</p>`, costs = () => X.sheet(costText());
const tell = () => X.sheet(`<h2 style="padding-inline-end:44px">Tell us</h2><p>What went wrong, what do you wish for, or why is a feature a bad idea? Good reasons against it help as much as praise.</p>
  <select class="fld" id="uk" aria-label="What is it?">${Object.entries(KIND).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select><textarea class="fld" id="ut" maxlength="2000" rows="5" placeholder="In your own words, in any language" aria-label="In your own words, in any language"></textarea>
  ${X.writes() ? '<button class="b p" data-a="tellpost">Post it in the forum</button><p class="mut sm">The makers read the forum. Everybody who opens this page can read it too. Your name is not shown.</p>' : ''}<div class="row"><button class="b ${X.writes() ? '' : 'p '}s" data-a="tellsave">Save as a file</button><button class="b s" data-a="tellcopy">Copy the text</button></div><p class="mut sm"><span>${X.writes() ? 'A file or a copy is not sent to anybody.' : 'Nothing is sent. Only invited people can write in the forum of this public page.'}</span> <span>The text holds your words, the version and the language of this app, and nothing from your diary.</span></p>`);
const text = () => { const w = $('#ut').value.trim(); if (!w) { X.toast('Write a few words first.'); $('#ut').focus(); return ''; } return `${KIND[$('#uk').value] || KIND.wish}\nVersion: ${VERSION}\nLanguage: ${document.documentElement.lang || 'en'}\n\n${w}\n`; };
Object.assign(ACT, {
  costs, tell, tellpost: () => { const w = $('#ut').value.trim(); if (!w) return text(); const k = KIND[$('#uk').value] || KIND.wish, line = w.split('\n')[0], t = line.length > 90 ? line.slice(0, 88).replace(/\s+\S*$/, '') + ' …' : line; X.close(); return X.post({ kind: 'us', t, text: `${LANG.tr(k)}\n${w}` }); },
  tellsave: () => { const t = text(); if (t) return RHYTHM.put(t, 'tell-us.txt', 'Saved. You decide who gets it.', 'text/plain'); },
  tellcopy: async () => { const t = text(); if (!t) return; try { await navigator.clipboard.writeText(t); X.toast('Copied.'); } catch (e) { X.toast('Copying does not work here. Save it as a file.'); } }
});
window.OPEN = { costs, tell, text, PACK };
}
