// Photos and long queues need more room than localStorage gives. This is a small shelf in IndexedDB, with memory as the fallback.
//   PICS.put(box, id, value)  PICS.get(box, id)  PICS.all(box) gives [[id, value]]  PICS.del(box, id)  PICS.drop(box, pattern)  PICS.clear(box)
// Boxes: thumb (small pictures of saved meals), queue (photos that still wait for their reading).
window.GET ||= f => fetch(f).then(r => r.json()); // normally from the head of index.html, with a second and a third try; this one counts where a host forbids scripts inside the page
window.PICS = (() => {
  const mem = { thumb: new Map(), queue: new Map() }; let db = null;
  const open = db ??= new Promise(ok => { try { const r = indexedDB.open('enjoyce', 1); r.onupgradeneeded = () => ['thumb', 'queue'].forEach(b => r.result.createObjectStore(b)); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); setTimeout(() => ok(null), 4000); } catch (e) { ok(null); } }), api = { good: false };
  open.then(d => api.good = !!d);
  // Photos lie here as plain bytes. As a Blob, Safari ties them to the record they came from: when that one was deleted, the copy for “Think longer” could not be read any more (seen on the owner's iPhone, 31 Dec 2026).
  const pack = async (v, n = 0) => v instanceof Blob ? { __b: await v.arrayBuffer(), t: v.type || 'image/jpeg' } : Array.isArray(v) ? Promise.all(v.map(x => pack(x, n + 1))) : v && n < 3 && Object.getPrototypeOf(v) === Object.prototype ? Object.fromEntries(await Promise.all(Object.entries(v).map(async ([k, x]) => [k, await pack(x, n + 1)]))) : v;
  const open1 = (v, n = 0) => v?.__b instanceof ArrayBuffer ? new Blob([v.__b], { type: v.t }) : Array.isArray(v) ? v.map(x => open1(x, n + 1)) : v && n < 3 && Object.getPrototypeOf(v) === Object.prototype ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, open1(x, n + 1)])) : v;
  const run = async (box, mode, f) => { const d = await open; if (!d) return undefined; return new Promise((ok, no) => { const t = d.transaction(box, mode), r = f(t.objectStore(box)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no({ code: 'full' }); }); };
  return Object.assign(api, {
    put: async (box, id, v) => { mem[box].set(id, v); try { const w = box === 'queue' ? await pack(v) : v; if (mem[box].get(id) !== v) return true; await run(box, 'readwrite', s => s.put(w, id)); if (await open && mem[box].get(id) === v) mem[box].delete(id); return true; } catch (e) { return false; } },
    get: async (box, id) => mem[box].get(id) ?? open1(await run(box, 'readonly', s => s.get(id)).catch(() => undefined)),
    all: async box => { const d = await open, L = [...mem[box]]; if (!d) return L; const [k, v] = await Promise.all([run(box, 'readonly', s => s.getAllKeys()), run(box, 'readonly', s => s.getAll())]).catch(() => [[], []]); return [...k.map((x, i) => [x, open1(v[i])]), ...L]; },
    keys: async box => [...(await run(box, 'readonly', s => s.getAllKeys()).catch(() => []) || []), ...mem[box].keys()],
    // Everything whose name fits goes at once, in one step.
    drop: async (box, re) => { for (const k of [...mem[box].keys()]) if (re.test(k)) mem[box].delete(k); await run(box, 'readwrite', s => { const r = s.getAllKeys(); r.onsuccess = () => r.result.forEach(k => re.test(k) && s.delete(k)); return r; }).catch(() => {}); },
    del: async (box, id) => { mem[box].delete(id); await run(box, 'readwrite', s => s.delete(id)).catch(() => {}); }, clear: async box => { mem[box].clear(); await run(box, 'readwrite', s => s.clear()).catch(() => {}); }
  });
})();
