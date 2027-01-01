// Garaj Ligi 3B — tribünün biçimi ve koltukların yerleri (saf).
const PI = Math.PI;
/** Köşeleri yuvarlak dikdörtgen yol: [{x, z, nx, nz, s: metre, kose}] ; d kadar dışarı kayar. */
export const YOL = (() => {
  const A = 61; const B = 42.5; const R = 13; const l = []; let s = 0; const ekle = (x, z, nx, nz, kose) => { const o = l.at(-1); if (o) s += Math.hypot(x - o.x, z - o.z) + (kose ? 0.9 : 0); l.push({ x, z, nx, nz, s, kose }); };
  const kenar = (x0, z0, x1, z1, nx, nz, n) => { for (let i = 0; i <= n; i++) ekle(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, nx, nz, false); }; const kose = (cx, cz, a0) => { for (let i = 1; i < 10; i++) { const a = a0 + (i / 10) * PI / 2; ekle(cx + Math.cos(a) * R, cz + Math.sin(a) * R, Math.cos(a), Math.sin(a), true); } };
  kenar(-A + R, -B, A - R, -B, 0, -1, 12); kose(A - R, -B + R, -PI / 2); kenar(A, -B + R, A, B - R, 1, 0, 8); kose(A - R, B - R, 0); kenar(A - R, B, -A + R, B, 0, 1, 12); kose(-A + R, B - R, PI / 2); kenar(-A, B - R, -A, -B + R, -1, 0, 8); kose(-A + R, -B + R, PI); ekle(-A + R, -B, 0, -1, true); return l;
})();
/** Tribün kesitleri: [başlangıç uzaklığı, yükseklik, bitiş uzaklığı, yükseklik, sıra sayısı] */
export const KAT = { 1: [[0, 1.5, 15, 9.8, 17]], 2: [[0, 1.5, 15, 9.4, 17], [12.5, 13.2, 28, 25, 19]], 3: [[0, 1.5, 14, 8.8, 16], [11.5, 12, 23, 20.6, 14], [20, 24.4, 36, 38.6, 20]], 4: [[0, 1.5, 14, 8.8, 16], [11.5, 12, 23, 20.6, 14], [20, 24.4, 36, 38.6, 20], [32.5, 42.6, 47, 57.5, 18]] };
/** Deplasman taraftarının köşesi mi? no: kat sırası, n: kat sayısı */
export const deplasmanMi = (p, no, n) => p.x > 30 && p.z > 8 && no === n - 1 - (n > 1 ? 1 : 0);
const ARA = 0.68; const zarci = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
/** n katlı stadın dolu sayılabilecek koltukları, kat başına {n: adet, v: 9 sayılık kayıtlar}: [x, y, z, zar, zar2, deplasman, boyu (m), sıra 0–1, karşı tribün]. Sıra karışıktır: ilk %d'si çizilince tribün eşit seyrelir. */
export function koltuklar(n) {
  return KAT[n].map(([d0, y0, d1, y1, sr], no) => {
    const r = zarci(991 + no * 77); const l = []; for (let j = 0; j < sr; j++) { const u = (j + 0.45) / sr; const d = d0 + (d1 - d0) * u; const y = y0 + (y1 - y0) * ((j + 0.2) / sr); let art = (j % 2) * ARA * 0.5;
      for (let i = 1; i < YOL.length; i++) { const [a, b] = [YOL[i - 1], YOL[i]]; if (n === 1 && (a.kose || b.kose)) continue; const A = [a.x + a.nx * d, a.z + a.nz * d]; const B = [b.x + b.nx * d, b.z + b.nz * d]; const boy = Math.hypot(B[0] - A[0], B[1] - A[1]); let t = art; for (; t < boy; t += ARA) { const w = t / boy; const s = a.s + (b.s - a.s) * w + no * 31; if (s % 13.8 < 1.35) continue; l.push([A[0] + (B[0] - A[0]) * w + (r() - 0.5) * 0.12, y, A[1] + (B[1] - A[1]) * w + (r() - 0.5) * 0.12, r(), r(), deplasmanMi(a, no, n) ? 1 : 0, 0.93 + r() * 0.14, u, a.nz < -0.9 && !a.kose ? 1 : 0]); } art = t - boy; } }
    for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return { n: l.length, v: new Float32Array(l.flat()) };
  });
}
/** Koltukları saha çevresinde `adet` dilime ayırır: {v: dilim sırasına dizilmiş kayıtlar, l: [{bas, n, kutu: [x0, y0, z0, x1, y1, z1]}]}. Dilim içinde karışık sıra korunur. */
export function dilimle(v, adet) {
  const say = v.length / 9; const no = new Uint8Array(say); const n = new Uint32Array(adet); for (let i = 0; i < say; i++) { const a = (Math.atan2(v[i * 9 + 2] * 1.4, v[i * 9]) / (2 * PI) + 0.5) * adet; no[i] = Math.min(adet - 1, Math.floor(a)); n[no[i]]++; }
  let bas = 0; const l = Array.from(n, (x) => { const d = { bas, n: x, kutu: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }; bas += x; return d; }); const o = new Float32Array(v.length); const yer = l.map((d) => d.bas);
  for (let i = 0; i < say; i++) { const d = l[no[i]]; o.set(v.subarray(i * 9, i * 9 + 9), yer[no[i]]++ * 9); for (let j = 0; j < 3; j++) { d.kutu[j] = Math.min(d.kutu[j], v[i * 9 + j]); d.kutu[j + 3] = Math.max(d.kutu[j + 3], v[i * 9 + j]); } } return { v: o, l: l.filter((d) => d.n) };
}
/** Kutu görüş alanına değiyor mu? pv: görüş matrisi (sütun sıralı). */
export function kutuGorunur(pv, k) {
  const dis = [0, 0, 0, 0, 0]; for (let i = 0; i < 8; i++) { const x = k[i & 1 ? 3 : 0]; const y = k[i & 2 ? 4 : 1]; const z = k[i & 4 ? 5 : 2]; const q = (r) => pv[r] * x + pv[r + 4] * y + pv[r + 8] * z + pv[r + 12]; const w = q(3); const a = q(0); const b = q(1); if (a < -w) dis[0]++; if (a > w) dis[1]++; if (b < -w) dis[2]++; if (b > w) dis[3]++; if (w <= 0) dis[4]++; } return !dis.includes(8);
}
