// The simple mode: one button, one picture, one answer. Everything else rests until it is switched off. It belongs to this phone only and is not synced.
{
const X = window.FOOD, { esc, R, S, num, BY, ACT } = X, root = document.documentElement;
const word = v => v >= 75 ? 'Very good' : v >= 60 ? 'Good' : v >= 45 ? 'Fine, but not every day' : 'Only now and then';
const CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.6"/></svg>';
const dress = () => { root.dataset.easy = S.easy ? '1' : ''; };
function draw(v, notice) { // true: the simple page is drawn
  if (!S.easy) return false; const M = X.M;
  if (!M) { v.innerHTML = `<div class="wrap" id="soon">${SOON.cards()}</div><div class="hero easy"><div class="wrap"><button class="eb" id="go" data-a="photo" aria-label="Take a photo">${CAM}</button><h1>Show me your food</h1>${notice ? `<p class="card sm" role="alert">${esc(notice)}</p>` : ''}<div class="row" style="justify-content:center;margin-top:18px"><button class="b s" data-a="lesson">In a shop</button><button class="b q" data-a="easyoff">Show everything</button></div></div></div>`; return true; }
  const none = !M.items.some(i => i.g > 0), s = none ? null : X.score(M), t = none ? null : X.tips(M)[0], pic = M.img ? `<div class="pic" style="--r:${num(M.r) || 1.4}"><img src="${M.img}" alt="${esc(M.title)}"></div>` : '';
  v.innerHTML = `<div class="hero easy"><div class="wrap">${pic}${none ? '<h1>I see no food here</h1><p>Try once more, a little closer.</p>' : `<div class="mini">${X.slice(s.total)}</div><h1>${word(s.total)}</h1>${t && BY[t.k] ? `<div class="card et">${X.tile(BY[t.k].t, 72)}<span><b>${esc(t.text)}</b>${t.i != null ? `<br><span class="mut sm">${esc(t.sub)}</span>` : ''}</span></div>` : '<p>Enjoy your meal.</p>'}`}<button class="b p" data-a="easynext" style="margin-top:16px;min-width:200px">Next</button></div></div>`; return true;
}

/* ---------- three pictures: how to shop with the camera ---------- */
const pack = (x, c, n, on) => `<rect x="${x}" y="34" width="34" height="52" rx="6" fill="${c}"/>${n ? `<circle cx="${x + 17}" cy="60" r="${on ? 19 : 13}" fill="${on ? 'var(--rind)' : '#fff'}" stroke="var(--ink)" stroke-width="${on ? 3 : 0}"/><text x="${x + 17}" y="${on ? 67 : 65}" text-anchor="middle" font-size="${on ? 20 : 14}" font-weight="800" fill="#1b0a20">${n}</text>` : ''}`;
const board = '<rect x="6" y="88" width="148" height="7" rx="3" fill="var(--mut)"/>', C = ['#e58f4e', '#6fae5a', '#7a8fd6'];
const PICT = [
  `${C.map((c, i) => pack(14 + i * 48, c)).join('')}${board}<circle cx="80" cy="112" r="9" fill="var(--pink)"/><path d="M62 140q0-18 18-18t18 18z" fill="var(--pink)"/>`,
  `${C.map((c, i) => pack(14 + i * 48, c)).join('')}${board}<rect x="50" y="20" width="60" height="112" rx="10" fill="none" stroke="var(--ink)" stroke-width="5"/><circle cx="80" cy="118" r="8" fill="var(--pink)"/>`,
  `${pack(14, C[0], 41)}${pack(62, C[1], 78, 1)}${pack(110, C[2], 55)}${board}<path d="M80 134v-26M70 117l10-10 10 10" fill="none" stroke="var(--pink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`];
const STEP = ['Stand in front of a shelf.', 'Take a photo of it.', 'The biggest number is the best one for you.'];
const lesson = () => X.sheet(`<h2 style="padding-inline-end:44px">Shopping with the camera</h2><ol class="les">${PICT.map((p, i) => `<li><svg viewBox="0 0 160 144" aria-hidden="true">${p}</svg><b>${STEP[i]}</b></li>`).join('')}</ol><button class="b p" data-a="lessongo">Try it</button>`);

document.addEventListener('change', e => { if (e.target.id !== 'easy') return; S.easy = e.target.checked; X.keep(); dress(); if (S.easy) { X.close(); X.go('rate'); scrollTo(0, 0); } });
Object.assign(ACT, {
  lesson, lessongo: () => { X.close(); X.go('shop'); scrollTo(0, 0); }, easyoff: () => { S.easy = false; X.keep(); dress(); X.go('rate'); X.toast('Everything is back.'); },
  easynext: () => { if (X.M?.items.some(i => i.g > 0)) ACT.save(); else { if (X.M?.soon) SOON.out(X.M.soon); X.M = null; } X.go('rate'); scrollTo(0, 0); SOON.next(); }
});
window.EASY = { draw, dress, lesson, word }; dress();
}
