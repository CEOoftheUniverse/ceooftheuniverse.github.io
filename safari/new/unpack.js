// Opens a file that somebody already has, on this device, piece by piece: a zip gives the files inside, a gz the one inside, everything else itself.
// Nothing is loaded as a whole, so a file of several gigabytes needs little memory. No request goes out, no server sees it.
// files(f) gives [{ name, size, stream() }], text(stream, fn, tick) hands the text over piece by piece and stops when fn gives false. tick(bytes so far) comes some times a second and lets the page answer in between; when it gives false, the reading ends with the code "stopped".
{
const u16 = (d, o) => d.getUint16(o, true), u32 = (d, o) => d.getUint32(o, true), u64 = (d, o) => Number(d.getBigUint64(o, true)), view = async (f, a, b) => new DataView(await f.slice(a, b).arrayBuffer()), ALL = 0xffffffff;
const inflate = (s, how) => { let d; try { d = new DecompressionStream(how); } catch (e) { throw { code: 'old' }; } return s.pipeThrough(d); }; // iPhones before iOS 16.4 cannot do it
async function inside(f) { // the list of contents stands at the end of a zip
  const from = Math.max(0, f.size - 65557), end = await view(f, from, f.size); let e = end.byteLength - 22; while (e >= 0 && u32(end, e) !== 0x06054b50) e--; if (e < 0) throw { code: 'broken' };
  let size = u32(end, e + 12), at = u32(end, e + 16); if ((size === ALL || at === ALL || u16(end, e + 10) === 0xffff) && e >= 20 && u32(end, e - 20) === 0x07064b50) { const p = u64(end, e - 12), z = await view(f, p, p + 56); if (z.byteLength === 56 && u32(z, 0) === 0x06064b50) { size = u64(z, 40); at = u64(z, 48); } } // larger than 4 GB
  const c = await view(f, at, at + size), L = [], say = new TextDecoder();
  for (let o = 0; o + 46 <= c.byteLength && u32(c, o) === 0x02014b50;) {
    const how = u16(c, o + 10), n = u16(c, o + 28), x = u16(c, o + 30), name = say.decode(new Uint8Array(c.buffer, o + 46, n)); let packed = u32(c, o + 20), full = u32(c, o + 24), head = u32(c, o + 42);
    for (let i = o + 46 + n, to = i + x; i + 4 <= to; i += 4 + u16(c, i + 2)) if (u16(c, i) === 1) { let y = i + 4; if (full === ALL) { full = u64(c, y); y += 8; } if (packed === ALL) { packed = u64(c, y); y += 8; } if (head === ALL) head = u64(c, y); }
    if (!name.endsWith('/') && (how === 0 || how === 8)) L.push({ name, size: full, stream: async () => { const h = await view(f, head, head + 30); if (h.byteLength < 30 || u32(h, 0) !== 0x04034b50) throw { code: 'broken' }; const a = head + 30 + u16(h, 26) + u16(h, 28), s = f.slice(a, a + packed).stream(); return how ? inflate(s, 'deflate-raw') : s; } });
    o += 46 + n + x + u16(c, o + 32);
  }
  return L;
}
async function files(f) {
  const h = new Uint8Array(await f.slice(0, 4).arrayBuffer()); if (h[0] === 0x50 && h[1] === 0x4b && h[2] < 9) return inside(f);
  return [{ name: f.name || '', size: f.size, stream: async () => h[0] === 0x1f && h[1] === 0x8b ? inflate(f.stream(), 'gzip') : f.stream() }];
}
async function text(s, fn, tick) {
  const r = s.getReader(), d = new TextDecoder(); let n = 0, at = performance.now(); try { for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (fn(d.decode(value, { stream: true })) === false) { r.cancel().catch(() => {}); return; } if (tick && performance.now() - at > 80) { if (tick(n) === false) { r.cancel().catch(() => {}); throw { code: 'stopped' }; } if (!document.hidden) await new Promise(f => setTimeout(f)); at = performance.now(); } } } catch (e) { throw e?.code && typeof e.code === 'string' ? e : { code: 'broken' }; } fn(d.decode());
}
window.UNPACK = { files, text };
}
