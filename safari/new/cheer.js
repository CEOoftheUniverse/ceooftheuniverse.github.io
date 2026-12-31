// "A word from the rice ball": one short warm sentence at the answer. A part, off for others, on for the owner's account.
// Every sentence is true for this very meal: its foods, its numbers, its hour, the meals before it. None is a reproach, none speaks of weight, calories or an illness, none promises anything.
// No question to an AI and nothing stored: one meal always keeps its sentence. Silent where joy does not fit: a photo without food, the small print of a pack, a warning about a medicine.
{
const X = window.FOOD, { $, S, R, ACT } = X, on = () => !!window.FACE && !FACE.gone('cheer'), DAY = 864e5;
const KIND = [ // foods that the rice ball knows, the first one that is on the plate speaks
  [/^(gim|dasima|miyeok|hijiki|mozuku|aosa)$/, ['Seaweed! I wear it every day.']], [/^(white_rice|brownrice|black_rice|c:friedrice|c:sushi)$/, ['Rice! Say hello to my family.']], [/^(kimchi|sauerkraut|natto|tempeh|kefir|yogurt|miso)$/, ['Something fermented. Good things take their time.']],
  [/^(blackberry|aronia|blackcurrant|gooseberry|raspberry|redcurrant|mulberry|blueberry|blueberry_c|haskap|strawberry|cranberry|elderberry)$/, ['Berries. Small, round and wonderful.']], [/^(lentils|white_beans|mung|adzuki|blackbean|chickpea|peas|edamame|soybean)$/, ['Small and round, and so much in it.']], [/^(sardines|sardines_fresh|salmon_w|salmon_f|anchovy|saury|herring|mackerel_chub|cod|tilefish|hairtail|tuna|eel)$/, ['Fish today. A good catch.']], [/^(eggs_jeju|quail)$/, ['An egg. Round friends are good friends.']], [/(^|_)m$|^(button|maitake|kingoyster|shimeji|shiitake|matsutake|enoki|lionsmane|woodear)$/, ['Mushrooms. The forest came to visit.']], [/^(tofu)$/, ['Tofu. Soft outside, soft inside, like me.']]];
const past = m => Object.values(S.meals).filter(x => x.id !== m.id && x.items?.length && x.at < m.at).reduce((a, x) => Math.max(a, x.at), 0), pick = (L, m) => L[Math.floor((m.at || 0) / 1000) % L.length]; // one meal, one sentence: its own time chooses
function say(m) { // { t: the sentence, mood } or null
  if (!on() || !m?.items?.length || window.FIVE?.bad(m) || window.FIVE?.labelBox(m) || window.PILLS?.box(m)) return null; const L = m.items.filter(i => i.g > 0), s = L.length && X.score(m); if (!s || s.none) return null;
  const v = s.total, mood = v >= 60 ? 'happy' : 'ok', was = past(m), one = (...L) => ({ t: pick(L, m), mood }), h = new Date(m.at).getHours(), t = s.t;
  if (!was) return { t: 'Our first meal together. I am happy that you are here.', mood: 'happy' }; if (m.at - was > 3 * DAY) return { t: 'Good to see you again.', mood: 'happy' };
  if (L.every(i => X.role(i) === 'drink')) return one('Cheers!', 'A sip together.');
  const F = [], n = new Set(L.flatMap(i => window.PLANTS?.plant(i).L.map(p => p.id) || [])).size;
  if (n >= 5) F.push(`${n} plants on one plate. It looks like a small garden.`); if (t[5] >= 10) F.push(`${R(t[5])} g of fibre in one meal. Lovely.`); if (t[1] >= 30) F.push(`${R(t[1])} g of protein. A strong plate.`);
  const k = KIND.find(([x]) => L.some(i => i.k && x.test(i.k) && i.g >= 5)); if (k) F.push(...k[1]); if (h >= 5 && h < 10) F.push('Good morning. A nice way to begin.'); if (h >= 21 || h < 3) F.push('A quiet late plate. Rest well afterwards.');
  if (F.length) return one(...F); return v >= 80 ? one('I would not change a thing.', 'This plate makes me dance a little.') : v >= 60 ? one('A good plate. I would sit down with you.', 'Nice and round, like me.') : one('This one is for the joy of it. Take your time.', 'No plate has to be perfect. I like yours.');
}
const box = m => { const w = say(m); return w ? `<div class="chr"><button class="chf" data-a="cheerwho" aria-label="The rice ball">${PAL.svg(w.mood)}</button><span>${w.t}</span></div>` : ''; };
// a tap on the rice ball: who it is, and the way to silence it right here
Object.assign(ACT, { cheerwho: () => X.sheet(`<div class="chr">${PAL.svg('happy')}<h3>The rice ball</h3></div><p>I say one short, warm sentence about your meal. It is true for this meal and never a reproach.</p><p>It asks no AI, and nothing is sent or kept.</p><button class="b s" data-a="cheeroff">Be quiet from now on</button>`),
  cheeroff: () => { FACE.turn('cheer', false); X.close(); const e = $('#chbox'); if (e) e.innerHTML = ''; X.toast('I am quiet now. “Show or hide parts” wakes me up again.'); } });
// On the first card the sentence stands beside the photo when there is room. With a long title it goes under the buttons, and “In your diary” back to its old place: the answers never move down for it.
const fit = () => document.querySelectorAll('#soon .sob > .chw').forEach(w => { const b = w.parentElement, row = b.closest('.so').querySelector('.sor'); if (b.offsetHeight <= 68 || !row) return; const d = row.querySelector('.mut'); if (d) w.before(d); row.after(w); });
new MutationObserver(() => requestAnimationFrame(fit)).observe($('#v-rate'), { childList: true, subtree: true });
window.CHEER = { say, box };
}
