// Photos and long queues need more room than localStorage gives. This is a small shelf in IndexedDB, with memory as the fallback.
//   PICS.put(box, id, value)  PICS.get(box, id)  PICS.all(box) gives [[id, value]]  PICS.del(box, id)  PICS.drop(box, pattern)  PICS.clear(box)
// Boxes: thumb (small pictures of saved meals), queue (photos that still wait for their reading).
window.GET ||= f => fetch(f).then(r => r.json()); // normally from the head of index.html, with a second and a third try; this one counts where a host forbids scripts inside the page
window.PICS = (() => {
  const mem = { thumb: new Map(), queue: new Map() }; let db = null;
  const open = db ??= new Promise(ok => { try { const r = indexedDB.open('enjoyce', 1); r.onupgradeneeded = () => ['thumb', 'queue'].forEach(b => r.result.createObjectStore(b)); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); setTimeout(() => ok(null), 4000); } catch (e) { ok(null); } }), api = { good: false };
  open.then(d => api.good = !!d);
  const run = async (box, mode, f) => { const d = await open; if (!d) return undefined; return new Promise((ok, no) => { const t = d.transaction(box, mode), r = f(t.objectStore(box)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no({ code: 'full' }); }); };
  return Object.assign(api, {
    put: async (box, id, v) => { mem[box].set(id, v); try { await run(box, 'readwrite', s => s.put(v, id)); if (await open) mem[box].delete(id); return true; } catch (e) { return false; } },
    get: async (box, id) => mem[box].get(id) ?? await run(box, 'readonly', s => s.get(id)).catch(() => undefined),
    all: async box => { const d = await open, L = [...mem[box]]; if (!d) return L; const [k, v] = await Promise.all([run(box, 'readonly', s => s.getAllKeys()), run(box, 'readonly', s => s.getAll())]).catch(() => [[], []]); return [...k.map((x, i) => [x, v[i]]), ...L]; },
    keys: async box => [...(await run(box, 'readonly', s => s.getAllKeys()).catch(() => []) || []), ...mem[box].keys()],
    // Everything whose name fits goes at once, in one step.
    drop: async (box, re) => { for (const k of [...mem[box].keys()]) if (re.test(k)) mem[box].delete(k); await run(box, 'readwrite', s => { const r = s.getAllKeys(); r.onsuccess = () => r.result.forEach(k => re.test(k) && s.delete(k)); return r; }).catch(() => {}); },
    del: async (box, id) => { mem[box].delete(id); await run(box, 'readwrite', s => s.delete(id)).catch(() => {}); }, clear: async box => { mem[box].clear(); await run(box, 'readwrite', s => s.clear()).catch(() => {}); }
  });
})();
