// Whatever cannot be eaten is rated as a thing: a fitness band, soap, a shoe. Half quality, half the joy of the person. It never enters the food diary.
// S.things, the newest first: { id, at, name, p: eight parts 0 to 100, joy, own: 1 once the person moved the joy, good, drawback, u: small picture }
{
const X = window.FOOD, { $, esc, R, S, ACT } = X;
const PART = [['useful', 'Useful', 20], ['works', 'Works well', 20], ['safe', 'Safe materials', 20], ['clean', 'Low in microplastics', 10], ['comfy', 'Soft and pleasant', 10], ['lasts', 'Lasts', 10], ['easy', 'Practical', 5], ['beauty', 'Beautiful', 5]];
const n = (v, d) => { v = Number(v); return Number.isFinite(v) ? Math.round(Math.min(100, Math.max(0, v))) : d; }, line = v => typeof v === 'string' ? v.trim().slice(0, 200) : '';
const quality = t => PART.reduce((a, [k, , w]) => a + t.p[k] * w, 0) / 100, total = t => R((quality(t) + t.joy) / 2), list = () => (Array.isArray(S.things) ? S.things : []);
const ASK = `

One exception comes before everything else. If the main thing in the photo or in the words cannot be eaten or drunk (a device, a watch or fitness band, soap, cleansing foam, cosmetics, clothes, shoes, furniture, a toy, a tool), never list it as food, also when its name holds a food such as lemon or milk. Then reply with only this JSON object instead:
{"items":[],"thing":{"name":"2 to 5 words","useful":70,"works":70,"safe":60,"clean":60,"comfy":70,"lasts":50,"easy":80,"beauty":60},"joy":65,"good":"one real plus, at most 14 words","drawback":"one real downside, at most 14 words"}
All numbers go from 0 to 100, higher is better. useful: how much it helps in daily life. works: how well this kind and make does its job. safe: how free of known toxic or irritating substances it is; read the label when you can, 50 when you cannot tell. clean: how little plastic it sheds or contains, packaging included. comfy: soft and pleasant to use. lasts: how long it serves. easy: practical. beauty: the design of the thing. joy: how much most people enjoy this very thing. Judge only the thing, never a person in the photo.`;
// The answer of the AI, or nothing when it saw food after all.
const from = o => { const h = o?.thing; if (!h || typeof h !== 'object' || !line(h.name) || (Array.isArray(o.items) && o.items.some(i => line(i?.name) || i?.k))) return null; return { name: line(h.name).slice(0, 60), p: Object.fromEntries(PART.map(([k]) => [k, n(h[k], 50)])), joy: n(o.joy, 60), good: line(o.good), drawback: line(o.drawback) }; };
// Old entries from the time when everything was rated as food: they stay in the diary, but nobody is asked to eat soap again.
const soap = m => (m.items || []).length > 0 && m.items.length < 3 && /\b(soap|cleans(ing|er)|foam (tube|wash)|shampoo|conditioner|lotion|detergent|toothpaste|sunscreen|perfume|lipstick|fitness (band|tracker)|smart ?watch)\b/i.test(m.title + ' ' + m.items.map(i => i.name).join(' '));
const keep = (id, t, u) => { S.things = [{ id: 't' + id, at: Date.now(), ...t, u: u || '' }, ...list().filter(x => x.id !== 't' + id)].slice(0, 60); X.keep(); return 't' + id; };
const one = id => list().find(x => x.id === id), pic = t => t.u ? `<img src="${esc(t.u)}" alt="">` : PAL.svg('ok');
const face = t => `<article class="card so thg" data-id="${t.id}"><span class="sop">${pic(t)}</span><button class="sob" data-a="thingopen" data-id="${t.id}"><b>${esc(t.name)}</b><span class="mut sm">Rated as a thing, not as food</span></button><span class="num">${total(t)}</span></article>`;
const card = e => { const t = one(e.thing); return t ? face(t).replace('</article>', `<div class="row sor"><button class="b s p" data-a="thingopen" data-id="${t.id}">Everything about it</button><button class="b s q" data-a="soonstop" data-id="${e.id}">Close</button></div></article>`) : ''; };
const bars = t => PART.map(([k, name]) => `<div class="hw"><b>${name}</b><span class="thb"><i style="width:${t.p[k]}%"></i></span><span class="num">${t.p[k]}</span></div>`).join('');
function open(id) {
  const t = one(id); if (!t) return; X.sheet(`<div id="thing" data-id="${id}"><h2 style="padding-inline-end:44px">${esc(t.name)}</h2><p class="mut sm">Rated as a thing, not as food</p>${t.u ? `<img class="thp" src="${esc(t.u)}" alt="">` : ''}
  <p class="thn"><b id="thtotal">${total(t)}</b> <span class="mut">of 100</span></p><div class="nums"><div><b>${R(quality(t))}</b>Quality</div><div><b id="thjoy">${t.joy}</b>Joy</div></div>
  <label style="display:block;margin:14px 0"><b>How much do you enjoy it?</b><input type="range" id="thr" min="0" max="100" value="${t.joy}" style="width:100%;min-height:44px"></label>
  ${t.good ? `<p>+ ${esc(t.good)}</p>` : ''}${t.drawback ? `<p>− ${esc(t.drawback)}</p>` : ''}<div>${bars(t)}</div><p class="mut sm">Half quality, half your joy. The numbers are the view of the AI, not a test in a laboratory.</p>
  <div class="row" style="margin-top:12px"><button class="b p" data-a="photo">Take a photo</button>${friends({ t: t.name, s: total(t), j: t.joy, k: 'thing' })}<button class="b q" data-a="thinggone" data-id="${id}">Delete</button></div></div>`);
  $('#thr').oninput = ev => { const t = one(id); if (!t) return; t.joy = +ev.target.value; t.own = 1; $('#thtotal').textContent = total(t); $('#thjoy').textContent = t.joy; }; $('#thr').onchange = () => { X.keep(); if (X.tab === 'rate' && !X.M) X.renderRate(); };
}
const mine = () => list().length ? `<div class="card" id="mythings"><h3>My things</h3>${list().slice(0, 12).map(face).join('')}</div>` : '';
Object.assign(ACT, { thingopen: b => open(b.dataset.id), thinggone: b => { S.things = list().filter(x => x.id !== b.dataset.id); S.soon = (S.soon || []).filter(e => e.thing !== b.dataset.id); X.keep(); X.close(); if (X.tab === 'rate' && !X.M) X.renderRate(); } });
const css = document.createElement('style'); css.textContent = `.thp{width:100%;max-height:34vh;object-fit:contain;border-radius:18px;background:var(--pale)}.thn{margin:8px 0 0}.thn b{font-size:52px;line-height:1.1}.thb{flex:1;height:10px;border-radius:9px;background:var(--pale);overflow:hidden;min-width:60px}.thb i{display:block;height:100%;border-radius:9px;background:var(--g,#2f8f5b)}#thing .hw{display:flex;align-items:center;gap:10px}#thing .hw b{flex:0 0 46%}#thing .hw .num{font-size:17px;min-width:32px;text-align:end}#mythings .so{box-shadow:none;border:0;padding:8px 0}`; document.head.append(css);
// Food friends, the photo network: a page of its own. Title, score, joy and food names go along in the address, the photo is added there.
const friends = o => `<a class="b s" target="_blank" rel="noopener" href="https://ceooftheuniverse.github.io/food-friends/#new&t=${encodeURIComponent((o.t || '').slice(0, 100))}&s=${R(o.s)}${o.j == null ? '' : '&j=' + R(o.j)}${o.f ? '&f=' + encodeURIComponent(o.f.slice(0, 300)) : ''}&k=${o.k}">Show it to Food friends</a>`;
window.THING = { friends, ASK, from, keep, card, open, mine, soap, total, quality, PART };
}
