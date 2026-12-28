// Garaj — hazır insan gövdesini (futbolcu-veri.js) çözer, forma renklerini ayırır ve eklem açılarına göre kemikleri döndürür.
import { yerlestir, uygula } from './matris.js';
import { carp4 } from './temel.js';
import { FUTBOLCU } from './futbolcu-veri.js';

const cozB = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); const J = FUTBOLCU.eklem; const C = [0, J.kalcaL[1], J.kalcaL[2]]; const BEL = [0, C[1] + 0.1, C[2]]; const OLCEK = 0.94;
const cikar = (a, b) => a.map((x, i) => x - b[i]); const uz = (a, b) => Math.hypot(...cikar(a, b)); const tasi = (p) => yerlestir(p[0], p[1], p[2]); const eksi = (p) => tasi(p.map((x) => -x));
/** a→b yönünü aşağı çeviren en kısa dönüş; kol ve bacak açıları sarkık duruştan ölçülür. */
function sarkit(a, b) {
  const u = uz(a, b); const [x, y, z] = cikar(b, a).map((v) => v / u); const c = -y; const [kx, kz] = [z, -x]; const t = 1 / (1 + c); // eksen: yön × (0, −1, 0)
  return new Float32Array([c + kx * kx * t, kz, kx * kz * t, 0, -kz, c, kx, 0, kx * kz * t, -kx, c + kz * kz * t, 0, 0, 0, 0, 1]);
}
const UZUV = [['L', 3, 1], ['R', 7, -1]].map(([y, no, s]) => ({ no, s, omuz: cikar(J[`omuz${y}`], BEL), ust: carp4(sarkit(J[`omuz${y}`], J[`dirsek${y}`]), eksi(J[`omuz${y}`])), Lu: uz(J[`omuz${y}`], J[`dirsek${y}`]), alt: carp4(sarkit(J[`dirsek${y}`], J[`el${y}`]), eksi(J[`dirsek${y}`])), kalca: cikar(J[`kalca${y}`], C), uyluk: carp4(sarkit(J[`kalca${y}`], J[`diz${y}`]), eksi(J[`kalca${y}`])), Lt: uz(J[`kalca${y}`], J[`diz${y}`]), baldir: carp4(sarkit(J[`diz${y}`], J[`bilek${y}`]), eksi(J[`diz${y}`])) }));
/** Duruş dizisinden 11 kemik matrisi (art arda) ve sırt numarasının yeri. */
export function kemikler(p, on) {
  const [x, y, z, , yat, eg, bur, ...a] = p; const o = new Float32Array(176); const koy = (i, m) => o.set(m, i * 16); const kok = carp4(yerlestir(x, y, z, 0, 0, yat), yerlestir(0, 0, 0, 0, on, 0, OLCEK)); const ust = carp4(kok, yerlestir(0, 0.1, 0, eg, bur));
  koy(0, carp4(kok, eksi(C))); koy(1, carp4(ust, eksi(BEL))); const by = cikar(J.boyun, BEL); koy(2, carp4(carp4(ust, yerlestir(...by, -eg * 0.6)), eksi(J.boyun)));
  for (const [k, u] of UZUV.entries()) { const [k1, k2, k3] = a.slice(k * 3); const [h1, h2, h3] = a.slice(6 + k * 3); const kol = carp4(ust, yerlestir(...u.omuz, k1, 0, k2)); koy(u.no, carp4(kol, u.ust)); koy(u.no + 1, carp4(carp4(kol, yerlestir(0, -u.Lu, 0, k3)), u.alt)); const b = carp4(kok, yerlestir(...u.kalca, h1, 0, h2)); koy(u.no + 2, carp4(b, u.uyluk)); koy(u.no + 3, carp4(carp4(b, yerlestir(0, -u.Lt, 0, h3)), u.baldir)); }
  return { ke: o, sirt: ust };
}
/** Köşe verisi: [x y z · normal · renk ışıma] × n, kemik no ve ağırlık, üçgen sırası. Boyanacak parçalar beyazdır. */
export function futbolcuAgi() {
  const yer = new Int16Array(cozB(FUTBOLCU.yer).buffer); const sira = new Uint16Array(cozB(FUTBOLCU.sira).buffer); const b = cozB(FUTBOLCU.kemik); const w = cozB(FUTBOLCU.agirlik); const n = yer.length / 3; const veri = new Float32Array(n * 10); const kemik = new Uint8Array(n * 8); const N = new Float32Array(n * 3); const p = (i, e) => yer[i * 3 + e] / 10000;
  for (let t = 0; t < sira.length; t += 3) { const [i, j, k] = [sira[t], sira[t + 1], sira[t + 2]]; const u = [0, 1, 2].map((e) => p(j, e) - p(i, e)); const v = [0, 1, 2].map((e) => p(k, e) - p(i, e)); const c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [i, j, k]) for (let e = 0; e < 3; e++) N[q * 3 + e] += c[e]; }
  const parca = new Uint8Array(n); FUTBOLCU.parca.forEach(([bas, adet], no) => { for (let t = bas; t < bas + adet; t++) parca[sira[t]] = no; }); const GZ = [1, -1].map((s) => { const t = [0, 0, 0, 0]; for (let i = 0; i < n; i++) if (parca[i] === 6 && p(i, 0) * s > 0) { for (let e = 0; e < 3; e++) t[e] += p(i, e); t[3]++; } return t.slice(0, 3).map((x) => x / t[3]); });
  for (let i = 0; i < n; i++) {
    const h = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; const [x, y, z] = [p(i, 0), p(i, 1), p(i, 2)]; let r = [1, 1, 1]; const no = parca[i];
    if (no === 6) { const m = GZ[x > 0 ? 0 : 1]; const d = cikar([x, y, z], m); const k = d[2] / Math.hypot(...d); r = k > 0.95 ? [0.03, 0.03, 0.04] : k > 0.8 ? [0.3, 0.19, 0.1] : [0.93, 0.92, 0.9]; } else if (no === 4) r = y < 0.018 ? [0.92, 0.92, 0.9] : [0.09, 0.1, 0.13]; else if (no === 3) r = y > J.dizL[1] - 0.1 && y < J.dizL[1] - 0.075 ? [0.2, 0.24, 0.36] : [1, 1, 1]; else if (no === 0 && y > 1.6 && z > 0.08) { const k = Math.abs(x); if (y > 1.725 && y < 1.737 && k > 0.014 && k < 0.05) r = [0.35, 0.26, 0.2]; else if (y > 1.622 && y < 1.64 && k < 0.026) r = [0.88, 0.62, 0.6]; }
    veri.set([x, y, z, N[i * 3] / h, N[i * 3 + 1] / h, N[i * 3 + 2] / h, ...r, 0], i * 10); kemik.set([b[i * 4], b[i * 4 + 1], b[i * 4 + 2], b[i * 4 + 3], w[i * 4], w[i * 4 + 1], w[i * 4 + 2], w[i * 4 + 3]], i * 8);
  }
  let arka = 0; for (let i = 0; i < n; i++) if (parca[i] === 1 && Math.abs(p(i, 0)) < 0.09 && p(i, 1) > 1.22 && p(i, 1) < 1.42) arka = Math.min(arka, p(i, 2)); return { veri, kemik, sira, parca: FUTBOLCU.parca, no: [0, 1.32 - BEL[1], arka - 0.006 - BEL[2]] };
}
/** Kaptan bandının (y ekseninde birim bilezik) sol üst koldaki yeri; kol kemiğiyle birlikte döner. */
const BANT = (() => { const [a, b] = [J.omuzL, J.dirsekL]; const R = sarkit(a, b); const T = new Float32Array(16); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) T[i * 4 + j] = R[j * 4 + i]; T[15] = 1; return carp4(tasi(a.map((x, i) => x + (b[i] - x) * 0.43 - [0.007, 0.006, 0.009][i])), T); })();
export const bantYeri = (ke) => carp4(ke.subarray(48, 64), BANT);
/** Sırt numarasının dünya matrisi. */
export const sirtNo = (sirt, no) => carp4(sirt, yerlestir(...no, 0.05, 0, 0, [-0.12, 0.125, 0.12]));
/** Deneme için: bir köşenin duruştaki yeri. */
export const koseYeri = (ag, ke, i) => { const q = [0, 0, 0]; const v = [...ag.veri.slice(i * 10, i * 10 + 3)]; for (let k = 0; k < 4; k++) { const w = ag.kemik[i * 8 + 4 + k] / 255; if (w) uygula(ke.subarray(ag.kemik[i * 8 + k] * 16, ag.kemik[i * 8 + k] * 16 + 16), v).forEach((x, e) => { q[e] += x * w; }); } return q; };
