// An optional voice for the answers of the AI, off for everybody at first. This file is only the socket. The voice itself is voice.js, and voice.json says how large its
// sound files are: {"mb":14}. As long as voice.json is empty there is no voice yet, so there is no switch and no button. The voice of the phone never steps in for it.
//   window.Voice, from voice.js: can(lang) gives true or false; say(text, lang, { onstart, onend }); stop()
{
const X = window.FOOD, { S, ACT } = X, lang = () => LANG.code === 'own' ? LANG.tag : LANG.code, api = { asked: false }; let mb = 0, ready = null, script = null, cur = null, watch = 0;
const LOUD = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>', HALT = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="3"/></svg>';
const on = () => (S.on || []).includes('hear'), show = (b, st) => { b.dataset.st = st; b.setAttribute('aria-label', st === 'on' ? 'Stop' : 'Hear it'); b.innerHTML = st === 'on' ? HALT : st === 'wait' ? '<span class="spin"></span>' : LOUD; };
async function check() { // is there a voice for this language? Only then the buttons appear
  const l = lang(); try { await (script ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'voice.js'; s.onload = ok; s.onerror = no; document.head.append(s); })); ready = await window.Voice?.can(l) ? l : ''; } catch (e) { script = null; ready = ''; } if (ready === lang()) document.querySelectorAll('.hrb[hidden]').forEach(b => { b.hidden = false; });
}
function stop(over) { clearInterval(watch); if (cur) { show(cur, ''); cur = null; if (over !== true) window.Voice?.stop(); } }
ACT.hear = async b => {
  if (b === cur) return stop(); stop(); const t = (b.previousElementSibling?.textContent || '').trim(); if (!t || !window.Voice) return; cur = b; show(b, 'wait'); watch = setInterval(() => { if (!b.isConnected || !b.checkVisibility()) stop(); }, 250);
  try { await window.Voice.say(t, lang(), { onstart: () => { if (b === cur) show(b, 'on'); }, onend: () => { if (b === cur) stop(true); } }); } catch (e) { if (b === cur) { stop(true); X.toast('The voice did not come. Please try once more.'); } }
};
document.addEventListener('change', e => { if (e.target.dataset?.part === 'hear') { if (e.target.checked) check(); else stop(); } });
setTimeout(async () => { const d = await GET('voice.json').catch(() => null); if (d?.mb > 0) { mb = Math.round(d.mb); FACE.PARTS['With a meal'].hear = ['Read answers aloud in a cute voice', '', `A small button beside every answer of the AI. Nothing speaks by itself. The first tap loads the voice once, about ${mb} MB.`]; if (on()) check(); } api.asked = true; }, 900);
window.HEAR = Object.assign(api, { button: () => { if (!on()) return ''; if (mb && ready !== lang()) setTimeout(check, 0); /* hidden until the voice is there */ return `<button class="st2 hrb" data-a="hear" aria-label="Hear it"${ready === lang() ? '' : ' hidden'}>${LOUD}</button>`; } });
}
