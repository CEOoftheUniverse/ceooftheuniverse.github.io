// A code to scan, drawn on this device: the usual square kind (ISO/IEC 18004), written as bytes, level M (about 15 % of it may be damaged), sizes 1 to 6.
//   QR.home                   the address of this app. It stands only here: change it when there is a version outside Claude
//   QR.of(text)               rows of 0 and 1, or null when the text is longer than 106 bytes
//   QR.draw(g, x, y, px, m)   draws them on a canvas, px wide each, with the white edge of four squares that every reader needs; gives back the whole width
{
const home = 'https://claude.ai/artifact/R474zLeLj1i77h6PBc52y3';
const DATA = [0, 16, 28, 44, 64, 86, 108], CHECK = [0, 10, 16, 26, 18, 24, 16], PARTS = [0, 1, 1, 1, 2, 2, 4]; // per size: bytes for the text, check bytes of each part, parts

// The check bytes of Reed and Solomon, in the field of 256 numbers.
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = x * 2 ^ (x > 127 ? 0x11d : 0); }
const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
function check(data, n) {
  let G = [1]; for (let i = 0; i < n; i++) G = [...G, 0].map((v, j) => v ^ mul(G[j - 1] || 0, EXP[i]));
  const r = [...data, ...Array(n).fill(0)]; for (let i = 0; i < data.length; i++) { const f = r[i]; for (let j = 1; f && j <= n; j++) r[i + j] ^= mul(G[j], f); } return r.slice(-n);
}

const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x, y) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
// How hard a pattern is to read: long runs, full blocks, stripes that look like a corner, much more dark than light. The easiest of the eight is taken.
function cost(A) {
  const n = A.length; let c = 0;
  for (const R of [A, A.map((_, x) => A.map(r => r[x]))]) for (const r of R) { const t = r.join(''); for (const g of t.match(/0+|1+/g)) if (g.length > 4) c += g.length - 2; c += 40 * (t.match(/(?=10111010000|00001011101)/g) || []).length; }
  for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) if (A[y][x] === A[y][x - 1] && A[y][x] === A[y - 1][x] && A[y][x] === A[y - 1][x - 1]) c += 3;
  return c + 10 * Math.floor(Math.abs(A.flat().reduce((a, b) => a + b, 0) * 20 - n * n * 10) / (n * n));
}

function of(text) {
  const B = [...new TextEncoder().encode(text)], v = DATA.findIndex((d, i) => i && d >= B.length + 2); if (v < 0) return null;
  const two = (x, w) => x.toString(2).padStart(w, '0'), D = (two(4, 4) + two(B.length, 8) + B.map(b => two(b, 8)).join('') + '0000').match(/.{8}/g).map(x => parseInt(x, 2)); for (let i = 0; D.length < DATA[v]; i++) D.push(i % 2 ? 17 : 236);
  const k = DATA[v] / PARTS[v], P = Array.from({ length: PARTS[v] }, (_, i) => D.slice(i * k, i * k + k)), E = P.map(p => check(p, CHECK[v])), all = [...P[0].keys()].flatMap(i => P.map(p => p[i])).concat([...E[0].keys()].flatMap(i => E.map(e => e[i])));
  const n = 17 + 4 * v, M = Array.from({ length: n }, () => Array(n).fill(0)), F = M.map(r => r.map(() => 0)), set = (x, y, on) => { if (x >= 0 && y >= 0 && x < n && y < n) { M[y][x] = on ? 1 : 0; F[y][x] = 1; } };
  // what is the same in every code: the two dotted lines, the three corners, the small fourth one
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  const eye = (cx, cy, r, light) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) set(cx + x, cy + y, !light.includes(Math.max(Math.abs(x), Math.abs(y)))); };
  eye(3, 3, 4, [2, 4]); eye(n - 4, 3, 4, [2, 4]); eye(3, n - 4, 4, [2, 4]); if (v > 1) eye(n - 7, n - 7, 2, [1]);
  const note = mask => { let r = mask; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537; const f = (mask << 10 | r) ^ 0x5412, bit = i => f >> i & 1; for (let i = 0; i < 6; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i)); for (let i = 0; i < 8; i++) set(n - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, n - 15 + i, bit(i)); set(8, n - 8, 1); };
  // the text runs in pairs of columns from the right, up and down in turn
  note(0); let i = 0; for (let right = n - 1; right > 0; right -= 2) { if (right === 6) right = 5; for (let q = 0; q < n; q++) for (let j = 0; j < 2; j++) { const x = right - j, y = right + 1 & 2 ? q : n - 1 - q; if (F[y][x]) continue; M[y][x] = i < all.length * 8 ? all[i >> 3] >> 7 - (i & 7) & 1 : 0; i++; } }
  let best = null; MASKS.forEach((m, a) => { note(a); const A = M.map((r, y) => r.map((on, x) => F[y][x] || m(x, y) ? on : 1 - on)), c = cost(A); if (!best || c < best.c) best = { c, A }; }); return best.A;
}

const draw = (g, x, y, px, m) => { const z = (m.length + 8) * px; g.save(); g.fillStyle = '#fff'; g.beginPath(); if (g.roundRect) g.roundRect(x, y, z, z, px * 3); else g.rect(x, y, z, z); g.fill(); g.fillStyle = '#43243c'; m.forEach((r, j) => r.forEach((on, i) => { if (on) g.fillRect(x + (i + 4) * px, y + (j + 4) * px, px, px); })); g.restore(); return z; };
window.QR = { home, of, draw };
}
