/*! Movable columns 1.0 · drag a column name to a new place. No dependencies.
 * Phones and tablets: tap the toggle button, then drag a column name, or tap one name and then tap where it should go.
 * Computers: drag a column name with the mouse any time; a plain click still does what it did before (for example, sort).
 * Keyboard: in move mode, focus a column name and press Left/Right (Home/End); Enter or Space picks and places.
 * The order is kept in this browser (localStorage) under opt.storageKey.
 *
 * MovableColumns(table, {
 *   button, reset, hint, hintText,   elements: the toggle button, a "reset order" button, the hint box and its text node
 *   storageKey,                      where the order is kept (leave out to keep nothing)
 *   labels,                          {off, on, idle, pick, moved, reset}; {c} = column name, {i} = place, {n} = count
 *   key(th),                         stable column id (default: data-key, data-k, then the header text)
 *   natural,                         the first order of the column ids (default: as the header shows them now)
 *   apply(order),                    DATA MODE: the page re-renders its own columns in this order, using
 *                                    .arrange(list, keyFn) while rendering. Leave out for DOM MODE: the component
 *                                    moves the cells of every row itself, also after the page re-renders rows.
 *   scroller,                        the element that scrolls sideways (default: nearest overflow-x auto/scroll)
 *   fixed,                           ids of columns that stay where they are (DATA MODE); leave them out of natural
 *   onChange(order), mouseDrag       mouseDrag: false turns off mouse dragging outside move mode
 * }) -> {arrange, order, set, reset, toggle, isOn}
 * DOM mode moves cells by position, so the page must always render the same set of columns; rows whose cell count
 * differs from the header (for example a detail row with colspan) are left alone.
 */
(function (w) {
  'use strict';
  var CSS = [
    '.mc-on thead th,.mc-on thead td{touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;cursor:grab;box-shadow:inset 0 0 0 2px var(--mc-accent,#d6336c)}',
    '.mc-on thead th::before,.mc-on thead td::before{content:"\\22EE\\22EE";letter-spacing:-.3em;margin-right:.55em;opacity:.55;font-weight:400}',
    '.mc-on thead .mc-picked{background:var(--mc-accent,#d6336c)!important;color:#fff!important}',
    'html.mc-dragging,html.mc-dragging *{cursor:grabbing!important;-webkit-user-select:none!important;user-select:none!important}',
    '.mc-src{opacity:.3}',
    '.mc-ghost{position:fixed;z-index:2147483646;pointer-events:none;padding:6px 12px;border-radius:999px;background:var(--mc-accent,#d6336c);color:#fff;font:700 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.28);transform:translate(-50%,-150%);white-space:nowrap}',
    '.mc-line{position:fixed;z-index:2147483645;pointer-events:none;width:4px;margin-left:-2px;border-radius:2px;background:var(--mc-accent,#d6336c);box-shadow:0 0 0 2px rgba(255,255,255,.75)}',
    '.mc-sr{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap}'
  ].join('');
  var LABELS = {
    off: '\u21C4 Move columns',
    on: '\u2713 Done',
    idle: 'Drag a column name to a new place, or tap one and then tap where it should go.',
    pick: 'Now tap where \u201C{c}\u201D should go. Tap it again to cancel.',
    moved: '\u201C{c}\u201D is now column {i} of {n}.',
    reset: 'Columns are back in their first order.'
  };
  function fmt(s, o) { return String(s).replace(/\{(\w)\}/g, function (m, k) { return o[k] != null ? o[k] : m; }); }
  function same(a, b) { if (a.length !== b.length) return false; for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }

  function MovableColumns(table, opt) {
    opt = opt || {};
    var doc = table.ownerDocument, win = doc.defaultView, L = {}, k;
    for (k in LABELS) L[k] = LABELS[k];
    if (opt.labels) for (k in opt.labels) L[k] = opt.labels[k];
    if (!doc.getElementById('mc-css')) { var css = doc.createElement('style'); css.id = 'mc-css'; css.textContent = CSS; doc.head.appendChild(css); }

    function label(th) { return (th.getAttribute('data-label') || th.textContent || '').replace(/[\u25B2\u25BC\u25B3\u25BD\u2191\u2193\u21C5\u21F5]/g, '').replace(/\s+/g, ' ').trim(); }
    var keyOf = opt.key || function (th) { return th.getAttribute('data-key') || th.getAttribute('data-k') || label(th); };
    function headRow() { var h = table.tHead; return h && h.rows.length ? h.rows[h.rows.length - 1] : null; }
    var stays = (opt.fixed || []).map(String);
    function headCells() { var r = headRow(); return r ? [].slice.call(r.cells).filter(function (c) { return stays.indexOf(String(keyOf(c))) < 0; }) : []; }
    function keysNow() { return headCells().map(function (c) { return String(keyOf(c)); }); }
    function isHead(el) { var c = el && el.closest ? el.closest('th,td') : null, r = headRow(); return c && r && c.parentNode === r && stays.indexOf(String(keyOf(c))) < 0 ? c : null; }
    function findScroller() {
      for (var p = table.parentElement; p && p !== doc.body && p !== doc.documentElement; p = p.parentElement) {
        var o = win.getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll') return p;
      }
      return null;
    }

    var dataMode = typeof opt.apply === 'function';
    var natural = (opt.natural || keysNow()).map(String);
    var order = load() || natural.slice();
    var scroller = opt.scroller || findScroller();
    var on = false, picked = null, drag = null, ghost = null, line = null, raf = 0, eatUntil = 0, mo = null;
    var live = doc.createElement('div'); live.className = 'mc-sr'; live.setAttribute('aria-live', 'polite'); doc.body.appendChild(live);

    function fix(list) { // known ids only, once each; missing ids go back next to their first neighbour
      var out = [], seen = {}, i, x;
      for (i = 0; i < list.length; i++) { x = String(list[i]); if (natural.indexOf(x) >= 0 && !seen[x]) { seen[x] = 1; out.push(x); } }
      for (i = 0; i < natural.length; i++) { x = natural[i]; if (!seen[x]) { out.splice(i ? out.indexOf(natural[i - 1]) + 1 : 0, 0, x); seen[x] = 1; } }
      return out;
    }
    function load() {
      if (!opt.storageKey) return null;
      try { var v = JSON.parse(win.localStorage.getItem(opt.storageKey) || 'null'); return Array.isArray(v) ? fix(v) : null; } catch (e) { return null; }
    }
    function save() {
      if (!opt.storageKey) return;
      try { if (same(order, natural)) win.localStorage.removeItem(opt.storageKey); else win.localStorage.setItem(opt.storageKey, JSON.stringify(order)); } catch (e) { /* storage can be off; the order then lasts for this visit */ }
    }
    function arrange(list, kf) {
      kf = kf || function (x) { return x; };
      var pos = {}, i; for (i = 0; i < order.length; i++) pos[order[i]] = i;
      return list.map(function (x, j) { return [x, j]; }).sort(function (a, b) {
        var A = pos[String(kf(a[0]))], B = pos[String(kf(b[0]))];
        return (A == null ? 1e9 + a[1] : A) - (B == null ? 1e9 + b[1] : B);
      }).map(function (p) { return p[0]; });
    }
    function merge(vis) { // the columns on screen take this order; columns not on screen keep their places
      var inVis = {}, i, j = 0, out = [];
      for (i = 0; i < vis.length; i++) inVis[vis[i]] = 1;
      for (i = 0; i < order.length; i++) out.push(inVis[order[i]] && j < vis.length ? vis[j++] : order[i]);
      return fix(out);
    }

    function applyDom() {
      var hr = headRow(); if (!hr) return;
      var n = hr.cells.length, S = order.join('\u0001'), rows = table.rows, i, j;
      for (i = 0; i < rows.length; i++) {
        var r = rows[i]; if (r.__mc === S) continue;
        var c = r.cells; if (c.length !== n) continue;
        var wide = false; for (j = 0; j < n; j++) if (c[j].colSpan > 1) { wide = true; break; }
        if (wide) continue;
        var cur;
        if (r.__mc) cur = r.__mc.split('\u0001');
        else if (r.parentNode === table.tHead) { cur = []; for (j = 0; j < n; j++) cur.push(String(keyOf(c[j]))); }
        else cur = natural;
        if (cur.length !== n) continue;
        var map = {}; for (j = 0; j < n; j++) map[cur[j]] = c[j];
        var want = arrange(cur), f = doc.createDocumentFragment();
        for (j = 0; j < want.length; j++) f.appendChild(map[want[j]]);
        r.appendChild(f); r.__mc = S;
      }
      if (mo) mo.takeRecords();
    }
    function render() { if (dataMode) opt.apply(order.slice()); else applyDom(); decorate(); }
    function decorate() {
      var cs = headCells();
      for (var i = 0; i < cs.length; i++) {
        var th = cs[i];
        if (on) { if (!th.hasAttribute('tabindex')) { th.setAttribute('tabindex', '0'); th.__mcTab = 1; } }
        else if (th.__mcTab) { th.removeAttribute('tabindex'); th.__mcTab = 0; }
        th.classList.toggle('mc-picked', on && picked !== null && String(keyOf(th)) === picked);
      }
      if (opt.reset) opt.reset.hidden = same(order, natural);
    }
    function hint(t) { if (opt.hintText) opt.hintText.textContent = t || ''; }
    function say(t) { live.textContent = ''; win.setTimeout(function () { live.textContent = t; }, 40); }
    function set(next, moved) {
      next = fix(next);
      if (same(next, order)) { decorate(); return; }
      order = next; save(); render();
      if (moved != null) {
        var ks = keysNow(), i = ks.indexOf(moved), th = headCells()[i];
        var msg = fmt(L.moved, { c: th ? label(th) : moved, i: i + 1, n: ks.length });
        say(msg); if (on) hint(msg);
      }
      if (opt.onChange) opt.onChange(order.slice());
    }
    function reset() {
      picked = null;
      if (!same(order, natural)) { order = natural.slice(); save(); render(); if (opt.onChange) opt.onChange(order.slice()); }
      say(L.reset); if (on) hint(L.reset);
    }
    function toggle(v) {
      on = v === undefined ? !on : !!v; picked = null;
      table.classList.toggle('mc-on', on);
      if (opt.button) { opt.button.setAttribute('aria-pressed', String(on)); opt.button.textContent = on ? L.on : L.off; }
      if (opt.hint) opt.hint.hidden = !on;
      hint(on ? L.idle : ''); decorate(); if (on) say(L.idle);
    }
    function tap(th) {
      var k = String(keyOf(th));
      if (picked === null) { picked = k; decorate(); var m = fmt(L.pick, { c: label(th) }); hint(m); say(m); return; }
      if (picked === k) { picked = null; decorate(); hint(L.idle); return; }
      var ks = keysNow(), a = ks.indexOf(picked), b = ks.indexOf(k), moving = picked;
      picked = null;
      if (a < 0 || b < 0) { decorate(); hint(L.idle); return; }
      ks.splice(a, 1); ks.splice(b, 0, moving); set(merge(ks), moving);
    }
    function refocus(k) {
      win.setTimeout(function () {
        var cs = headCells();
        for (var i = 0; i < cs.length; i++) if (String(keyOf(cs[i])) === k) {
          if (!cs[i].hasAttribute('tabindex')) { cs[i].setAttribute('tabindex', '0'); cs[i].__mcTab = 1; }
          try { cs[i].focus({ preventScroll: true }); cs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) { cs[i].focus(); }
          break;
        }
      }, 0);
    }

    // dragging
    function box() {
      if (scroller) { var r = scroller.getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; }
      return { l: 0, r: win.innerWidth, t: 0, b: win.innerHeight };
    }
    function mark(d, v) {
      var all = [].slice.call(headRow().cells), n = all.length, at = all.indexOf(headCells()[d.from]), rows = table.rows;
      for (var i = 0; i < rows.length; i++) { var c = rows[i].cells; if (c.length === n && c[at]) c[at].classList.toggle('mc-src', v); }
    }
    function start(d) {
      d.from = keysNow().indexOf(d.key); if (d.from < 0) return false;
      d.go = true; picked = null; decorate();
      try { d.th.setPointerCapture(d.id); } catch (e) { /* older browsers */ }
      doc.documentElement.classList.add('mc-dragging'); mark(d, true);
      ghost = doc.createElement('div'); ghost.className = 'mc-ghost'; ghost.textContent = label(d.th); doc.body.appendChild(ghost);
      line = doc.createElement('div'); line.className = 'mc-line'; doc.body.appendChild(line);
      raf = win.requestAnimationFrame(tick);
      return true;
    }
    function place(d) {
      ghost.style.left = d.x + 'px'; ghost.style.top = d.y + 'px';
      var cs = headCells(), o = [], i;
      for (i = 0; i < cs.length; i++) if (i !== d.from) o.push(cs[i].getBoundingClientRect());
      if (!o.length) return;
      var t = 0; for (i = 0; i < o.length; i++) if (rtl() ? d.x < o[i].left + o[i].width / 2 : d.x > o[i].left + o[i].width / 2) t = i + 1;
      d.to = t;
      var b = box(), tb = table.getBoundingClientRect(), x = rtl() ? t === 0 ? o[0].right : o[t - 1].left : t === 0 ? o[0].left : o[t - 1].right;
      x = Math.max(b.l + 2, Math.min(b.r - 2, x));
      var top = Math.max(b.t, tb.top, 0), bot = Math.min(b.b, tb.bottom, win.innerHeight);
      line.style.left = x + 'px'; line.style.top = top + 'px'; line.style.height = Math.max(0, bot - top) + 'px';
    }
    function rtl() { return win.getComputedStyle(table).direction === 'rtl'; } // a table from right to left: its first column stands on the right
    function tick() {
      if (!drag || !drag.go) return;
      var b = box(), z = Math.min(56, (b.r - b.l) / 4), v = 0;
      if (drag.x < b.l + z) v = -Math.min(40, Math.ceil((b.l + z - drag.x) / z * 14));
      else if (drag.x > b.r - z) v = Math.min(40, Math.ceil((drag.x - (b.r - z)) / z * 14));
      if (v) { if (scroller) scroller.scrollLeft += v; else win.scrollBy(v, 0); place(drag); }
      raf = win.requestAnimationFrame(tick);
    }
    function finish(d, commit) {
      win.cancelAnimationFrame(raf); mark(d, false); doc.documentElement.classList.remove('mc-dragging');
      if (ghost) ghost.remove(); if (line) line.remove(); ghost = line = null;
      try { d.th.releasePointerCapture(d.id); } catch (e) { /* already released */ }
      if (commit && d.to >= 0) { var ks = keysNow(), m = ks.splice(d.from, 1)[0]; ks.splice(d.to, 0, m); set(merge(ks), m); }
    }
    function down(e) {
      var th = isHead(e.target); if (!th || drag) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!on) {
        if (e.pointerType !== 'mouse' || opt.mouseDrag === false) return;
        if (e.target.closest('a,button,input,select,textarea,label')) return;
      }
      drag = { id: e.pointerId, th: th, key: String(keyOf(th)), x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, go: false, from: -1, to: -1 };
    }
    function move(e) {
      var d = drag; if (!d || e.pointerId !== d.id) return;
      d.x = e.clientX; d.y = e.clientY;
      if (!d.go) {
        var dx = Math.abs(d.x - d.x0), dy = Math.abs(d.y - d.y0);
        if (dx < 6 && dy < 6) return;
        if (!on && dy > dx) return;               // the mouse moves a column only when it goes sideways
        if (!start(d)) { drag = null; return; }
      }
      place(d);
    }
    function up(e) {
      var d = drag; if (!d || e.pointerId !== d.id) return;
      drag = null;
      if (d.go) { finish(d, e.type === 'pointerup'); eatUntil = Date.now() + 1500; } // eat only the click this drag makes
      else if (on && e.type === 'pointerup') tap(d.th);
    }
    function key(e) {
      if (!on) return;
      var th = isHead(e.target); if (!th) return;
      var k = String(keyOf(th)), ks = keysNow(), i = ks.indexOf(k), j = i;
      switch (e.key) {
        case 'ArrowLeft': j = rtl() ? i + 1 : i - 1; break;
        case 'ArrowRight': j = rtl() ? i - 1 : i + 1; break;
        case 'Home': j = 0; break;
        case 'End': j = ks.length - 1; break;
        case 'Enter': case ' ': e.preventDefault(); tap(th); refocus(k); return;
        case 'Escape': if (picked !== null) { picked = null; decorate(); hint(L.idle); } return;
        default: return;
      }
      e.preventDefault();
      if (j < 0 || j >= ks.length || j === i) return;
      ks.splice(i, 1); ks.splice(j, 0, k); set(merge(ks), k); refocus(k);
    }

    if (opt.button) opt.button.addEventListener('click', function () { toggle(); });
    if (opt.reset) opt.reset.addEventListener('click', reset);
    table.addEventListener('pointerdown', down);
    table.addEventListener('keydown', key);
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', up);
    doc.addEventListener('pointercancel', up);
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drag && drag.go) { var d = drag; drag = null; finish(d, false); } });
    win.addEventListener('blur', function () { var d = drag; drag = null; if (d && d.go) finish(d, false); });
    doc.addEventListener('pointerdown', function () { eatUntil = 0; }, true); // a new press is never eaten
    win.addEventListener('click', function (e) { // in move mode, and the click a drag leaves behind, must not sort
      if (!isHead(e.target)) return;
      if (on || Date.now() < eatUntil) { eatUntil = 0; e.preventDefault(); e.stopImmediatePropagation(); }
    }, true);
    if (w.MutationObserver) { mo = new MutationObserver(function () { if (!dataMode) applyDom(); decorate(); }); mo.observe(table, { childList: true, subtree: true }); }
    if (!dataMode) applyDom();
    toggle(false);

    return {
      arrange: arrange,
      order: function () { return order.slice(); },
      set: function (o) { set(o, null); },
      reset: reset,
      toggle: toggle,
      isOn: function () { return on; }
    };
  }
  w.MovableColumns = MovableColumns;
})(window);
