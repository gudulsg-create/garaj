// Sitede Hain Var — sitenin 3B modelleri: zemin, yollar, bloklar, dükkânlar, cami, parklar. Bir kez kurulur; hareketli şeyler sahne.js'tedir.
import { sekil, sakli } from '../../uc/sekil.js';
import { yerlestir } from '../../uc/matris.js';
import { renk } from '../gece/model.js';
import { mal } from '../../uc/malzeme.js';
import { SINIR, BLOKLAR, ODALAR, CAMI, KAMELYA, UCGEN, SELALE, CIKSORUT, YOLLAR, TOPLAN, ESYALAR, AGACLAR, KATI, ARIZA, GECITLER, duvarlar, yerel } from './harita.js';

const PI = Math.PI; const KOYU = 0x2a2d33; const METAL = 0x4a4e54; const ALU = 0xc4c8cb;
const CIM = mal(0x74834c, 'cim'); const KILIT = mal(0xb3aa9b, 'kilit'); const KILIT2 = mal(0xa58f7c, 'kilit'); const KALDIRIM = mal(0xa9a59c, 'kilit'); const ASFALT = mal(0x67686b, 'asfalt'); const BETON = mal(0xb9b4a9, 'dam'); const PATIKA = mal(0xb79d78, 'toprak'); const AHSAP = mal(0x8f6238, 'ahsap'); const DAM = mal(0x8f8d88, 'dam'); const TAS = mal(0xd9c7a1, 'tas'); const MERMER = mal(0xd8d3c8, 'fayans');
const CAMLAR = [0x2c3a45, 0x35444f, 0xb9bab4, 0x27323b, 0xa8a79f, 0x3a4a55].map((c) => mal(c, 'cam')); const VITRIN = mal(0x31424d, 'cam');
const rast = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** Yatay çokgen (dışbükey): [x, z] köşeleri. */
export function duzlem(s, l, y, r) { const c = typeof r === 'number' ? renk(r) : r; for (let i = 1; i < l.length - 1; i++) for (const [x, z] of [l[0], l[i], l[i + 1]]) s.v.push(x, y, z, 0, 1, 0, c[0], c[1], c[2], c[3] ?? 0); return s; }
const dik4 = (x, z, w, d) => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
const daire = (x, z, a, b = a, n = 28) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * PI * 2) * a, z + Math.sin((i / n) * PI * 2) * b]);
const kutu = (s, x, y, z, w, h, d, r, k = 0) => s.kutu(x, y + h / 2, z, w, h, d, k, r);
/** Çizgi boyunca şerit; köşelerde daire ile yuvarlanır. */
function serit(s, l, en, y, r) { for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]]; const u = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = [-(b[1] - a[1]) / u * en / 2, (b[0] - a[0]) / u * en / 2]; duzlem(s, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], y, r); if (i) duzlem(s, daire(a[0], a[1], en / 2, en / 2, 18), y, r); } }

/** Kenar taşı: kapalı çizgi boyunca alçak beton bordür. */
function bordur(s, l, h = 0.13, en = 0.2) { l.forEach((a, i) => { const b = l[(i + 1) % l.length]; const u = Math.hypot(b[0] - a[0], b[1] - a[1]); s.ekle(sekil().kutu(0, h / 2, 0, u + en * 0.7, h, en, 0, BETON).bitir(), yerlestir((a[0] + b[0]) / 2, 0.04, (a[1] + b[1]) / 2, 0, -Math.atan2(b[1] - a[1], b[0] - a[0]))); }); }

function zemin() {
  const s = sekil(); const e = 40; const { x0, x1, z0, z1 } = SINIR;
  duzlem(s, [[x0 - e, z0 - e], [x1 + e, z0 - e], [x1 + e, z1 + e], [x0 - e, z1 + e]], -0.02, CIM);
  // site zemini: bloklar arası kilit taşı, ortada bahçe
  const bahce = [[-6, -14], [20, -8], [18, 19], [-3, 19]]; duzlem(s, [[-20, -36], [8, -36], [64, -23], [66, 41], [-1, 41], [-22, 21]], 0.03, KILIT); duzlem(s, bahce, 0.05, CIM); bordur(s, bahce); duzlem(s, dik4(7, 11.2, 13.4, 9.4), 0.07, KILIT2);
  duzlem(s, daire(TOPLAN.x, TOPLAN.z, 4.4, 4.4, 40), 0.085, mal(0x7f6a5a, 'kilit')); duzlem(s, daire(TOPLAN.x, TOPLAN.z, 3.9, 3.9, 40), 0.095, KILIT); duzlem(s, dik4(7, 17.4, 2.2, 3.4), 0.07, KILIT2);
  for (const [x, z, a, b] of [[40, -8, 3, 4], [38, 11, 5, 2.6], [14, 20, 3.4, 2], [62, 20, 3, 5], [35, -27, 5, 3], [-19, 13, 3, 4], [6, 33, 3.6, 3.4], [40.4, 27, 3, 1.6]]) { const d = daire(x, z, a, b, 22); duzlem(s, d, 0.055, CIM); bordur(s, d, 0.12, 0.17); }
  YOLLAR.forEach((y, i) => { serit(s, y.l, y.en + 2.6, 0.06 + i * 0.001, KALDIRIM); }); YOLLAR.forEach((y, i) => { serit(s, y.l, y.en + 0.5, 0.07 + i * 0.001, BETON); }); YOLLAR.forEach((y, i) => { serit(s, y.l, y.en, 0.08 + i * 0.002, ASFALT); });
  for (const y of YOLLAR) for (let i = 0; i < y.l.length - 1; i++) { const [a, b] = [y.l[i], y.l[i + 1]]; const u = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 3; t < u - 3; t += 5) { const p = (k) => [a[0] + ((b[0] - a[0]) * k) / u, a[1] + ((b[1] - a[1]) * k) / u]; serit(s, [p(t), p(t + 2.2)], 0.16, 0.105, mal(0xc9c6bc, 'asfalt')); } }
  // üçgen park, şelale parkı, çıksorut
  const [m0, m1] = [0, 1].map((k) => UCGEN.reduce((a, p) => a + p[k], 0) / 3); const buyut = (o) => UCGEN.map(([x, z]) => [m0 + (x - m0) * o, m1 + (z - m1) * o]); duzlem(s, buyut(1.06), 0.1, KALDIRIM); duzlem(s, buyut(0.98), 0.115, CIM); bordur(s, buyut(0.98), 0.2, 0.24); serit(s, [[-58, -16.6], [-43, -12], [-30, -28]], 1.8, 0.125, KILIT2); serit(s, [[-43, -12], [-31.5, 8]], 1.8, 0.127, KILIT2); duzlem(s, daire(KAMELYA.x, KAMELYA.z, 3.7), 0.13, KILIT);
  duzlem(s, daire(SELALE.x, SELALE.z, SELALE.r, SELALE.r, 40), 0.1, KILIT); duzlem(s, daire(SELALE.x, SELALE.z, SELALE.r - 1.4, SELALE.r - 1.4, 40), 0.115, CIM); bordur(s, daire(SELALE.x, SELALE.z, SELALE.r - 1.4, SELALE.r - 1.4, 40), 0.18); duzlem(s, daire(SELALE.x, SELALE.z + 1, 6.4, 5.6, 32), 0.125, KILIT2); serit(s, [[SELALE.x, -50], [SELALE.x, -72]], 2.6, 0.128, KILIT2);
  const c = CIKSORUT; duzlem(s, dik4(c.x, c.z, c.w, c.d), 0.1, CIM); duzlem(s, dik4(51, -63, 21, 11), 0.115, mal(0x9c5a40, 'tartan')); duzlem(s, dik4(51, -63, 19.6, 9.6), 0.125, mal(0x4a6b63, 'tartan')); duzlem(s, dik4(63.4, -56, 9, 8), 0.13, mal(0x7c4434, 'tartan')); duzlem(s, dik4(63.4, -56, 8.6, 7.6), 0.135, mal(0x9a5a44, 'tartan')); serit(s, [[43, -46], [47, -55], [57, -55]], 1.8, 0.12, KILIT2);
  duzlem(s, dik4(CAMI.x, CAMI.z, 21, 21), 0.1, mal(0xcfc3aa, 'fayans')); duzlem(s, dik4(22, -60, 17, 18), 0.09, KILIT);
  for (const o of ODALAR) duzlem(s, dik4(o.x, o.z, o.w, o.d), 0.14, { garaj: mal(0x8b8d8e, 'dam'), bakkal: mal(0xc4b79c, 'fayans'), a101: mal(0xd3d4d2, 'fayans'), muhtar: mal(0xa87a50, 'ahsap'), zom: mal(0xb09a7e, 'fayans') }[o.id]);
  return s.bitir();
}

/** Önü +z'ye bakan parçalar; duvara döndürülerek eklenir. */
const pencere = sakli((w, h, c, panjur) => {
  const s = sekil(); const P = 0xe4e4df; kutu(s, 0, -0.1, 0.07, w + 0.34, 0.09, 0.26, MERMER); kutu(s, 0, 0, 0.012, w + 0.16, h + 0.08, 0.03, 0x8d877b); kutu(s, 0, 0.04, 0.03, w - 0.1, h - 0.08, 0.02, CAMLAR[c]);
  for (const a of [-1, 1]) kutu(s, a * (w / 2 - 0.03), 0, 0.06, 0.08, h, 0.09, P); kutu(s, 0, 0, 0.06, w, 0.08, 0.09, P); kutu(s, 0, h - 0.08, 0.06, w, 0.08, 0.09, P); kutu(s, w * 0.12, 0, 0.065, 0.06, h, 0.08, P); if (panjur) { kutu(s, 0, h * (1 - panjur), 0.075, w - 0.1, h * panjur, 0.05, mal(0xc9c7bf, 'oluklu')); kutu(s, 0, h - 0.02, 0.09, w + 0.06, 0.17, 0.16, P); } return s.bitir();
});
const klima = sakli(() => { const s = sekil(); kutu(s, 0, 0, 0.24, 0.8, 0.56, 0.34, 0xd9dad6); s.ekle(sekil().silindir(0, 0, 0, 0.21, 0.03, 0x50555a, 14).silindir(0, 0.03, 0, 0.06, 0.02, 0xaab0b4, 8).bitir(), yerlestir(-0.12, 0.28, 0.41, PI / 2)); for (const x of [-0.3, 0.3]) kutu(s, x, -0.05, 0.16, 0.05, 0.05, 0.36, METAL); return s.bitir(); });
const canak = sakli(() => { const s = sekil().torna([[0, 0], [0.22, 0.03], [0.42, 0.14]], 0xc9ccce, 14).cubuk([0, 0, 0], [0, 0.42, 0], 0.02, METAL, 4).kure(0, 0.44, 0, 0.05, 0.05, 0.05, KOYU, 4, 6); return s.bitir(); });
const balkon = sakli((w, d, tur) => {
  const s = sekil(); kutu(s, 0, -0.17, d / 2, w, 0.17, d, mal(0xcfc9bc, 'siva')); kutu(s, 0, 0, d / 2, w - 0.06, 0.015, d - 0.06, mal(0xa9917a, 'fayans'));
  kutu(s, 0, 0, 0.03, 1.3, 1.62, 0.07, 0xe4e4df); kutu(s, 0, 0.06, 0.05, 1.16, 1.5, 0.05, CAMLAR[tur ? 1 : 2]); kutu(s, 0, 0.06, 0.07, 0.07, 1.5, 0.05, 0xe4e4df);
  if (tur === 1) { kutu(s, 0, 0, d - 0.05, w, 0.62, 0.09, mal(0xcfc9bc, 'siva')); for (const a of [-1, 1]) kutu(s, a * (w / 2 - 0.045), 0, d / 2, 0.09, 0.62, d, mal(0xcfc9bc, 'siva')); } else { for (let x = -w / 2 + 0.05; x < w / 2; x += 0.15) kutu(s, x, 0.03, d - 0.05, 0.025, 0.72, 0.025, METAL); for (const a of [-1, 1]) for (let z = 0.12; z < d - 0.08; z += 0.16) kutu(s, a * (w / 2 - 0.05), 0.03, z, 0.025, 0.72, 0.025, METAL); }
  const y = tur === 1 ? 0.76 : 0.74; kutu(s, 0, y, d - 0.05, w, 0.05, 0.07, METAL); for (const a of [-1, 1]) kutu(s, a * (w / 2 - 0.05), y, d / 2, 0.07, 0.05, d, METAL); return s.bitir();
});
const kemer = (w, h, n = 10) => [[-w / 2, 0], [w / 2, 0], ...Array.from({ length: n + 1 }, (_, i) => [Math.cos((i / n) * PI) * w / 2, h - w / 2 + Math.sin((i / n) * PI) * w / 2])];

/** Mantolama renkleri: gövde ve ara cephe. */
const CEPHE = [[0xd8cdb6, 0x9b7e62], [0xcfcfca, 0x767a7e], [0xddd0b4, 0xa8745a], [0xd3c4ad, 0x86705c], [0xd9d4c8, 0x8a8f86], [0xd6c6a6, 0x9a6a50], [0xcfcac0, 0x6f7478], [0xdacdb8, 0xa08766]];
/** Blok: artı biçimli gövde, balkonlar, doğramalar, kiremit çatı ve çatıda güneş enerjisi. Yerel eksende kurulur. */
function blok(b, no) {
  const s = sekil(); const h = b.h; const G = [[b.w, b.d * 0.58], [b.w * 0.6, b.d]]; const [T, V] = CEPHE[no % 8].map((c) => mal(c, 'siva')); const koy = (v, x, y, z, a) => s.ekle(v, yerlestir(x, y, z, 0, a));
  G.forEach(([w, d], i) => { kutu(s, 0, 0, 0, w, h, d, i ? V : T); kutu(s, 0, 0, 0, w + 0.14, 0.75, d + 0.14, mal(0xa89c86, 'tas')); for (const y of [2.86, 5.4]) kutu(s, 0, y, 0, w + 0.1, 0.13, d + 0.1, mal(0xe0dace, 'siva')); });
  for (const sg of [-1, 1]) kutu(s, 0, 0.75, sg * (b.d / 2 + 0.02), 2.5, h - 0.75, 0.08, T);
  const D = [[0, 1, b.d / 2], [PI, -1, b.d / 2]];
  [1.2, 3.7, 6.25].forEach((y, kat) => {
    for (const [a, sg, z] of D) {
      const q = (x) => rast(x * 3.1 + y * 7.7 + sg * 5 + no * 13); const c = (x) => Math.floor(q(x) * 5.99); const pj = (x) => [0, 0, 0.3, 0, 0.55, 0][Math.floor(q(x + 50) * 5.99)];
      if (kat || sg < 0) koy(pencere(1.3, 1.35, c(0), pj(0)), 0, y, sg * (z + 0.06), a); for (const x of [-3, 3]) { if (kat) { koy(balkon(2.5, 1.25, (no + (x > 0)) % 3 === 1 ? 1 : 0), x, y - 0.42, sg * z, a); if (q(x + 9) > 0.55) s.ekle(canak(), yerlestir(x + 1, y + 0.62, sg * (z + 1.25), sg * 0.9, 0.4, 0, 0.9)); } else koy(pencere(1.5, 1.35, c(x), pj(x)), x, y, sg * z, a); }
      for (const x of [-6.05, 6.05]) { koy(pencere(1.4, 1.35, c(x), pj(x)), x, y, sg * b.d * 0.29, a); if (q(x + 20) > 0.6) koy(klima(), x * 0.86, y - 0.75, sg * b.d * 0.29, a); }
      for (const w of [-1.9, 1.9]) koy(pencere(1.3, 1.35, c(w + 30), pj(w)), sg * b.w / 2, y, w, sg * PI / 2); if (q(77) > 0.4) koy(klima(), sg * b.w / 2, y + 0.2, 0, sg * PI / 2); for (const x of [-1, 1]) koy(pencere(0.7, 0.8, 3, 0), x * b.w * 0.3, y + 0.4, sg * b.d * 0.4, x * PI / 2);
    }
  });
  // yağmur inişleri
  for (const x of [-1, 1]) for (const z of [-1, 1]) s.cubuk([x * (b.w / 2 - 0.2), 0, z * (b.d * 0.29 + 0.09)], [x * (b.w / 2 - 0.2), h, z * (b.d * 0.29 + 0.09)], 0.06, 0xb9b6ad, 6);
  // giriş: mermer basamak, alüminyum kapı, saçak, zil paneli
  const on = b.d / 2; kutu(s, 0, 0, on + 0.6, 3, 0.16, 1.4, MERMER); kutu(s, 0, 0, on + 0.08, 2.3, 2.6, 0.16, mal(0x6d5a4a, 'tas')); kutu(s, 0, 0.16, on + 0.17, 1.7, 2.1, 0.05, VITRIN); for (const x of [-0.85, 0, 0.85]) kutu(s, x, 0.16, on + 0.2, 0.09, 2.14, 0.08, METAL); for (const y of [0.16, 0.95, 2.22]) kutu(s, 0, y, on + 0.2, 1.75, 0.08, 0.08, METAL); for (const x of [-0.14, 0.14]) s.cubuk([x, 0.8, on + 0.28], [x, 1.4, on + 0.28], 0.025, ALU, 6);
  kutu(s, 0, 2.62, on + 0.75, 3.1, 0.14, 1.6, mal(0xb9b4a9, 'dam')); kutu(s, 0, 2.6, on + 1.54, 3.14, 0.2, 0.05, METAL); for (const x of [-1.4, 1.4]) kutu(s, x, 0, on + 1.35, 0.13, 2.62, 0.13, METAL); kutu(s, 1.4, 1.1, on + 0.17, 0.34, 0.55, 0.06, ALU); for (let i = 0; i < 6; i++) kutu(s, 1.33 + (i % 2) * 0.14, 1.18 + Math.floor(i / 2) * 0.14, on + 0.21, 0.05, 0.05, 0.02, KOYU);
  kutu(s, -4, 0, -on - 0.05, 1.3, 1.95, 0.12, mal(0x5a5f64, 'oluklu')); kutu(s, -3.55, 0.85, -on - 0.13, 0.08, 0.3, 0.06, ALU);
  // çatı: saçak, oluk, kırma kiremit, mahya, düz orta
  const cati = (w, d, y0, u) => {
    const n = w / 2 + 0.6; const m = d / 2 + 0.6; const a = n - u * 1.5; const c = m - u * 1.5; const Y = [y0, y0 + u]; const K = [[-n, -m, -a, -c], [n, -m, a, -c], [n, m, a, c], [-n, m, -a, c]]; const t = mal(b.cati, 'kiremit');
    for (let i = 0; i < 4; i++) { const p = K[i]; const q = K[(i + 1) % 4]; const no2 = [[0, -1], [1, 0], [0, 1], [-1, 0]][i]; for (const [x, yy, z] of [[p[0], Y[0], p[1]], [q[0], Y[0], q[1]], [q[2], Y[1], q[3]], [p[0], Y[0], p[1]], [q[2], Y[1], q[3]], [p[2], Y[1], p[3]]]) s.v.push(x, yy, z, no2[0] * 0.555, 0.832, no2[1] * 0.555, ...t); s.cubuk([p[0], Y[0] + 0.02, p[1]], [p[2], Y[1] + 0.03, p[3]], 0.12, renk(b.cati).map((x, j) => (j < 3 ? x * 0.62 : 0)), 7); }
    duzlem(s, [[-a, -c], [a, -c], [a, c], [-a, c]], Y[1], DAM); for (const [x, z, p, q] of [[0, -c, 2 * a, 0.2], [0, c, 2 * a, 0.2], [-a, 0, 0.2, 2 * c], [a, 0, 0.2, 2 * c]]) kutu(s, x, Y[1] - 0.05, z, p, 0.2, q, BETON); kutu(s, 0, y0 - 0.2, 0, w + 1.1, 0.2, d + 1.1, mal(0xd9d3c6, 'siva')); for (const [x, z, p, q] of [[0, -m, 2 * n, 0.14], [0, m, 2 * n, 0.14], [-n, 0, 0.14, 2 * m], [n, 0, 0.14, 2 * m]]) kutu(s, x, y0 - 0.1, z, p, 0.14, q, 0x8b8a85);
  };
  for (const [w, d] of G) cati(w, d, h, 1.3); const Y = h + 1.3;
  for (let i = 0; i < 8; i++) { const x = -3.3 + (i % 4) * 2.1; const z = -2.2 + Math.floor(i / 4) * 2.1; s.ekle(sekil().kutu(0, 0, 0, 1.55, 0.05, 1.05, 0, ALU).kutu(0, 0.03, 0, 1.47, 0.03, 0.97, 0, mal(0x141d2b, 'cam')).bitir(), yerlestir(x, Y + 0.42, z, 0.65)); s.ekle(sekil().silindir(0, -0.8, 0, 0.23, 1.6, 0xc9cccd, 12, 0.05).bitir(), yerlestir(x, Y + 0.85, z - 0.55, 0, 0, PI / 2)); for (const q of [-0.6, 0.6]) s.cubuk([x + q, Y, z - 0.55], [x + q, Y + 0.8, z - 0.55], 0.03, METAL, 4); }
  kutu(s, 3.2, Y - 0.6, 2.2, 0.8, 1.9, 0.8, mal(0x9a5b45, 'tas')); kutu(s, 3.2, Y + 1.3, 2.2, 0.95, 0.12, 0.95, BETON); s.ekle(canak(), yerlestir(-3.4, Y + 0.6, 2.4, 0.9, 0.3, 0, 1.4)).cubuk([-3.4, Y, 2.4], [-3.4, Y + 0.6, 2.4], 0.04, METAL, 5).cubuk([4, Y, -2.4], [4, Y + 1.9, -2.4], 0.03, METAL, 5); for (let i = 0; i < 4; i++) s.cubuk([3.6, Y + 1.2 + i * 0.2, -2.4], [4.4, Y + 1.2 + i * 0.2, -2.4], 0.015, ALU, 4);
  return s.bitir();
}

const TABELA = { garaj: 0x2b2e33, bakkal: 0x1f5a3c, a101: 0x1c8792, muhtar: 0x7c2a22, zom: 0x6b2416 };
function oda(o) {
  const g = sekil(); const on = sekil(); const cati = sekil(); const D = { garaj: mal(0xc3b9a6, 'siva'), bakkal: mal(0xcfb98e, 'siva'), a101: mal(0xc9cbca, 'siva'), muhtar: mal(0xd3c39f, 'tas'), zom: mal(0xc9b394, 'siva') }[o.id]; const S = TABELA[o.id]; const yon = o.kapi === 'g' ? 1 : -1;
  for (const d of duvarlar(o)) {
    const s = d.z > o.z + o.d / 2 - 1 && d.w > d.d ? on : g; kutu(s, d.x, 0, d.z, d.w, o.h, d.d, D); kutu(s, d.x, 0, d.z, d.w + 0.08, 0.4, d.d + 0.08, mal(0x8e8777, 'tas')); const dis = Math.sign(d.z - o.z);
    if (d.w > d.d && dis === yon) { const w = d.w - 0.7; if (w > 0.9 && o.id !== 'garaj') { const z = d.z + yon * 0.27; kutu(s, d.x, 0.5, z, w, 2, 0.06, VITRIN); for (const y of [0.45, 2.45]) kutu(s, d.x, y, z, w + 0.1, 0.09, 0.14, METAL); const n = Math.max(1, Math.round(w / 1.3)); for (let i = 0; i <= n; i++) kutu(s, d.x - w / 2 + (w * i) / n, 0.5, z, 0.07, 2, 0.13, METAL); } }
    else if (d.w <= d.d && d.d > 5) for (const z of [-1, 1]) s.ekle(pencere(1.3, 1, 1, 0), yerlestir(d.x + Math.sign(d.x - o.x) * 0.25, 1.4, d.z + z * d.d * 0.22, 0, Math.sign(d.x - o.x) * PI / 2)); else if (d.w > 6) for (const x of [-1, 1]) s.ekle(pencere(1.5, 0.8, 3, 0), yerlestir(d.x + x * d.w * 0.25, 1.75, d.z + dis * 0.25, 0, dis > 0 ? 0 : PI));
  }
  // düz çatı: zift membran, harpuşta, havalandırma, klima
  kutu(cati, o.x, o.h, o.z, o.w + 0.5, 0.22, o.d + 0.5, DAM); for (const a of [-1, 1]) { kutu(cati, o.x, o.h, o.z + a * (o.d / 2 + 0.14), o.w + 0.56, 0.6, 0.24, D); kutu(cati, o.x, o.h + 0.6, o.z + a * (o.d / 2 + 0.14), o.w + 0.66, 0.06, 0.36, 0x8f9396); kutu(cati, o.x + a * (o.w / 2 + 0.14), o.h, o.z, 0.24, 0.6, o.d + 0.56, D); kutu(cati, o.x + a * (o.w / 2 + 0.14), o.h + 0.6, o.z, 0.36, 0.06, o.d + 0.6, 0x8f9396); }
  const Y = o.h + 0.22; for (let i = 0; i < (o.w > 12 ? 3 : 2); i++) { const x = o.x - o.w / 2 + 1.6 + i * 1.9; const z = o.z - o.d / 2 + 1.5; kutu(cati, x, Y, z, 1.3, 0.12, 1.1, BETON); kutu(cati, x, Y + 0.12, z, 1.15, 0.85, 0.95, mal(0xb9bcba, 'oluklu')); cati.silindir(x, Y + 0.97, z, 0.38, 0.05, 0x3b4045, 16).silindir(x, Y + 1.02, z, 0.09, 0.03, ALU, 8); }
  for (const [a, b] of [[0.32, -0.25], [0.18, 0.2]]) cati.silindir(o.x + a * o.w, Y, o.z + b * o.d, 0.13, 0.6, 0xa9acae, 10).torna([[0.26, 0], [0, 0.16]], 0x8f9396, 10, o.x + a * o.w, Y + 0.62, o.z + b * o.d); kutu(cati, o.x + o.w * 0.26, Y, o.z + 0.6, 1.5, 0.22, 1.1, 0xa9acae); kutu(cati, o.x + o.w * 0.26, Y + 0.22, o.z + 0.6, 1.36, 0.05, 0.96, VITRIN); cati.cubuk([o.x - o.w / 2 + 2.9, Y + 0.1, o.z - o.d / 2 + 1.5], [o.x + o.w * 0.3, Y + 0.1, o.z - o.d / 2 + 1.2], 0.05, 0xd0cfc8, 6);
  // ışıklı tabela kutusu
  const tz = o.z + yon * (o.d / 2 + 0.36); kutu(cati, o.x, o.h - 0.42, tz, o.w * 0.72, 1.12, 0.24, S); for (const y of [-0.46, 0.68]) kutu(cati, o.x, o.h + y, tz, o.w * 0.72 + 0.08, 0.06, 0.3, ALU);
  if (o.id === 'garaj') { cati.ekle(sekil().silindir(0, -o.kapiEn / 2, 0, 0.3, o.kapiEn, mal(0x9a9ea1, 'oluklu'), 16).bitir(), yerlestir(o.x, o.h - 0.45, o.z + o.d / 2 - 0.5, 0, 0, PI / 2)); kutu(cati, o.x, o.h - 0.85, o.z + o.d / 2 - 0.2, o.kapiEn, 0.6, 0.06, mal(0x9a9ea1, 'oluklu')); for (const x of [-1, 1]) kutu(on, o.x + (x * o.kapiEn) / 2, 0, o.z + o.d / 2 - 0.1, 0.12, o.h - 0.3, 0.3, METAL); }
  if (o.id === 'bakkal' || o.id === 'a101' || o.id === 'zom') { const w = o.kapiEn + 2.6; cati.ekle(sekil().kutu(0, 0, 0, w, 0.05, 1.5, 0, mal(S, 'ahsap')).bitir(), yerlestir(o.x, o.h - 0.75, o.z + yon * (o.d / 2 + 0.95), yon * 0.3)); kutu(cati, o.x, o.h - 1.14, o.z + yon * (o.d / 2 + 1.66), w, 0.2, 0.03, S); for (const x of [-1, 1]) cati.cubuk([o.x + (x * w) / 2, o.h - 1.05, o.z + yon * (o.d / 2 + 0.3)], [o.x + (x * w) / 2, o.h - 0.98, o.z + yon * (o.d / 2 + 1.6)], 0.03, METAL, 5); }
  if (o.id === 'muhtar') { s1(cati, o.x + o.w / 2 - 1, o.h + 0.4, o.z + o.d / 2 - 0.6); }
  return { duvar: g.bitir(), on: on.bitir(), cati: cati.bitir() };
}
/** Bayrak direği; bayrak sahnede dokuyla basılır. */
function s1(s, x, y, z) { s.cubuk([x, y, z], [x, y + 3.2, z], 0.05, 0xdadfe3); }

const URUN = [0x9c3226, 0xb98a2c, 0x2f5580, 0x3f7350, 0xb0602c, 0x5d4a75, 0xd2ccbd, 0x9a9f9f, 0x6e4a32];
const ara = (l, x) => { for (let i = 1; i < l.length; i++) if (x <= l[i][0]) { const [a, b] = [l[i - 1], l[i]]; const t = Math.max(0, (x - a[0]) / (b[0] - a[0])); return a[1] + (b[1] - a[1]) * t * t * (3 - 2 * t); } return l[l.length - 1][1]; };
const us = (v, k) => Math.sign(v) * Math.abs(v) ** k;
/** Binek araba: gövde ve kabin eğrilerden çekilir. Burun +x. */
const arabaKur = sakli((r) => {
  const s = sekil(); const B = mal(r, 'boya'); const C = mal(0x10161c, 'cam'); const L = 0x17191c;
  s.yuzey(26, 18, (u, w) => { const x = (u - 0.5) * 4.3; const k = (1 - Math.abs(2 * u - 1) ** 16) ** 0.4; const ust = ara([[-2.15, 0.86], [-1.7, 1], [0.8, 0.97], [1.5, 0.88], [2.15, 0.7]], x); const t = w * PI * 2; const W = 0.92 * (1 - 0.13 * Math.abs(x / 2.15) ** 4); const m = (ust + 0.27) / 2; return [x, m + us(Math.sin(t), 0.55) * (ust - m) * k, us(Math.cos(t), 0.42) * W * (Math.sin(t) > 0 ? 1 - 0.07 * Math.sin(t) : 1) * k]; }, B);
  s.yuzey(24, 20, (u, w) => { const x = -1.75 + u * 2.75; const H = ara([[-1.75, 0], [-0.85, 0.5], [0.1, 0.5], [1, 0]], x); const t = w * PI; const y = us(Math.sin(t), 0.6); return [x, 0.93 + y * H, us(Math.cos(t), 0.42) * (0.82 - 0.2 * y * (H / 0.5))]; }, (u, w) => { const x = -1.75 + u * 2.75; const y = Math.sin(w * PI); return (y > 0.62 && x > -0.98 && x < 0.24) || Math.abs(x + 0.32) < 0.06 || (y < 0.95 && y > 0.25 && (Math.abs(w - 0.5) > 0.27) && (x > 0.5 || x < -1.2)) ? B : C; });
  for (const x of [-1.32, 1.3]) for (const z of [-1, 1]) s.ekle(sekil().silindir(0, -0.02, 0, 0.45, 0.04, 0x0d0e10, 18).silindir(0, -0.1, 0, 0.36, 0.17, L, 18, 0.04).silindir(0, 0.05, 0, 0.23, 0.04, 0x9da3a8, 14).silindir(0, 0.09, 0, 0.07, 0.02, KOYU, 8).bitir(), yerlestir(x, 0.36, z * 0.88, (z * PI) / 2));
  for (const z of [-0.62, 0.62]) { s.kutu(2.03, 0.66, z, 0.18, 0.13, 0.36, 0.04, [0.92, 0.93, 0.9, 0.12]).kutu(-2.06, 0.78, z, 0.14, 0.15, 0.36, 0.04, 0x8a1712).kutu(0.62, 1.03, z * 1.52, 0.16, 0.12, 0.14, 0.04, B); } kutu(s, 2.12, 0.42, 0, 0.06, 0.2, 1, L); for (const x of [2.16, -2.15]) kutu(s, x, 0.5, 0, 0.03, 0.12, 0.52, 0xe6e6e2); kutu(s, 0, 0.24, 0, 3.6, 0.1, 1.7, L); for (const z of [-0.925, 0.925]) for (const x of [-0.75, 0.18]) kutu(s, x, 0.84, z, 0.16, 0.03, 0.03, ALU);
  return s.bitir();
});
/** Yaprak yaprak ağaç: iç gölge küreleri ve dış yüzeye serpilen yapraklar. t: 0 çınar, 1 akasya, 2 servi, 3 çam */
const agacKur = sakli((t) => {
  const s = sekil(); const K = mal(0x5c4a3a, 'ahsap'); const uzun = t > 1; const O = uzun ? Array.from({ length: 6 }, (_, i) => { const k = i / 5; const r = t === 2 ? 0.62 * Math.sin((0.25 + k * 0.7) * PI) + 0.1 : 1.35 * (1 - k * 0.85); return [0, 0.9 + k * (t === 2 ? 4 : 3.4), 0, r, t === 2 ? 0.75 : 0.5]; }) : [[0, 2.7, 0, 1.15, 0.95], [0.85, 2.3, 0.35, 0.8, 0.65], [-0.8, 2.35, 0.3, 0.85, 0.7], [0.1, 2.3, -0.85, 0.85, 0.65], [0.2, 3.4, 0.1, 0.8, 0.6], [-0.3, 2.2, 0.85, 0.7, 0.55]];
  const Y = [[0x46622c, 0x5a7836, 0x354f24], [0x6b7f38, 0x7f9145, 0x546a2c], [0x2f4a2e, 0x3b5836, 0x243b26], [0x34502f, 0x456237, 0x283f27]][t].map((c) => mal(c, 'yaprak'));
  s.cubuk([0, 0, 0], [0.05, uzun ? 1.2 : 1.7, 0], uzun ? 0.13 : 0.17, K, 8); if (!uzun) for (const [x, y, z] of O.slice(1)) s.cubuk([0.05, 1.4, 0], [x * 0.75, y, z * 0.75], 0.07, K, 5); for (const [x, y, z, r, h] of O) s.kure(x, y, z, r * 0.84, h * 0.84, r * 0.84, Y[2], 5, 8);
  let n = t * 1000 + 3; const R = () => rast((n += 1.37)); const M = uzun ? [0, 2.4, 0] : [0, 2.5, 0];
  for (let i = 0; i < 620; i++) {
    const o = O[Math.floor(R() * O.length)]; const a = R() * PI * 2; const c = R() * 1.8 - 0.8; const q = Math.sqrt(1 - c * c); const d = [Math.cos(a) * q, c, Math.sin(a) * q]; const u = 0.88 + R() * 0.24; const p = [o[0] + d[0] * o[3] * u, o[1] + d[1] * o[4] * u, o[2] + d[2] * o[3] * u]; if (O.some((x) => x !== o && ((p[0] - x[0]) / x[3]) ** 2 + ((p[1] - x[1]) / x[4]) ** 2 + ((p[2] - x[2]) / x[3]) ** 2 < 0.7)) continue;
    const g = [p[0] - M[0], (p[1] - M[1]) * 0.8 + 0.7, p[2] - M[2]].map((v, j) => v * 0.6 + d[j] * 0.5 + (R() - 0.5) * 0.7); const gu = Math.hypot(...g); const b = R() * PI * 2; const L = (t === 2 ? 0.15 : 0.17) + R() * 0.13; const e1 = [Math.cos(b), (R() - 0.5) * 0.9 - 0.2, Math.sin(b)]; const e2 = [-Math.sin(b) * 0.5, (R() - 0.5) * 0.6, Math.cos(b) * 0.5]; const r = Y[Math.floor(R() * 2.6)];
    for (const [x, y] of [[-1, 0], [0.1, 0.8], [1, 0], [-1, 0], [1, 0], [0.1, -0.8]]) s.v.push(...p.map((v, j) => v + (e1[j] * x + e2[j] * y) * L), g[0] / gu, g[1] / gu, g[2] / gu, ...r);
  }
  return s.bitir();
});

function esya(s, e) {
  const k = (x, y, z, w, h, d, r, q = 0.05) => kutu(s, e.x + x, y, e.z + z, w, h, d, r, q);
  if (e.tur === 'araba') s.ekle(arabaKur(e.renk), yerlestir(e.x, 0.14, e.z, 0, e.d > e.w ? -PI / 2 : 0));
  else if (e.tur === 'koltuk') { k(0, 0.1, 0, 1.5, 0.55, 4, 0x5c3527, 0.15); k(-0.55, 0.5, 0, 0.45, 0.7, 4, 0x6b4030, 0.18); for (const z of [-1.85, 1.85]) k(0, 0.4, z, 1.5, 0.5, 0.4, 0x6b4030, 0.15); }
  else if (e.tur === 'dolap') { k(0, 0, 0, e.w, 1.9, e.d, AHSAP); for (const x of [-0.25, 0.25]) k(x * e.w, 0.2, e.d / 2, e.w * 0.42, 1.5, 0.06, mal(0xa3794a, 'ahsap')); }
  else if (e.tur === 'tezgah') { k(0, 0, 0, e.w, 1, e.d, mal(0x9c7446, 'ahsap')); k(0, 1, 0, e.w + 0.16, 0.12, e.d + 0.16, MERMER); k(0, 1.12, 0, 0.55, 0.4, 0.5, KOYU); }
  else if (e.tur === 'raf') { const uz = e.d > e.w; const L = uz ? e.d : e.w; for (let r = 0; r < 3; r++) { k(0, 0.1 + r * 0.62, 0, e.w, 0.08, e.d, 0xd9dde0, 0); for (let i = 0; i < L / 0.42 - 1; i++) { const t = -L / 2 + 0.42 + i * 0.42; k(uz ? 0 : t, 0.18 + r * 0.62, uz ? t : 0, uz ? 0.7 : 0.3, 0.3 + rast(i + r * 9 + e.x) * 0.16, uz ? 0.3 : 0.7, URUN[Math.floor(rast(Math.floor(i / 2) + r * 5 + e.x * 3) * 9)], 0); } } for (const a of [-1, 1]) k(uz ? 0 : (a * L) / 2, 0, uz ? (a * L) / 2 : 0, uz ? e.w : 0.08, 1.75, uz ? 0.08 : e.d, 0x9aa2a8, 0); }
  else if (e.tur === 'doner') { k(0, 0, 0, 1.6, 0.95, 1.4, 0xb9bec4); k(0, 0.95, -0.55, 1.5, 1.75, 0.16, 0x8f979e); for (const y of [1.25, 1.65, 2.05]) k(0, y, -0.45, 1.1, 0.16, 0.08, [1, 0.45, 0.15, 0.9]); s.cubuk([e.x, 0.95, e.z], [e.x, 2.85, e.z], 0.05, 0xdfe4e8); s.torna([[0, 0], [0.24, 0], [0.3, 0.25], [0.34, 0.27], [0.38, 0.6], [0.43, 0.62], [0.47, 0.98], [0.5, 1], [0.5, 1.4], [0.3, 1.52], [0, 1.52]], [0x8a4a24, 0x9c5529, 0xb8693a, 0x8a4a24, 0xb8693a, 0x9c5529, 0x8a4a24, 0xa85d2f, 0xb8693a, 0xe5a24a], 16, e.x, 1.1, e.z); }
  else if (e.tur === 'sofra') { s.torna([[0, 0], [0.65, 0], [0.65, 0.09], [0, 0.09]], 0xb98655, 16, e.x, 0.85, e.z).cubuk([e.x, 0.1, e.z], [e.x, 0.85, e.z], 0.08, KOYU); s.torna([[0, 0], [0.26, 0], [0.32, 0.05], [0, 0.03]], 0xffffff, 14, e.x, 0.95, e.z); s.kutu(e.x, 1.03, e.z, 0.34, 0.09, 0.16, 0.04, 0xb8693a); }
  else if (e.tur === 'masa') { k(0, 0.85, 0, e.w, 0.14, e.d, mal(0x7a4f2e, 'ahsap')); for (const x of [-1, 1]) k(x * (e.w / 2 - 0.3), 0, 0, 0.35, 0.85, e.d * 0.8, mal(0x5e3d25, 'ahsap')); k(-0.9, 0.99, 0, 0.9, 0.06, 0.65, 0xffffff, 0); k(0.9, 0.99, 0, 0.3, 0.34, 0.3, 0xb23a2e); k(0, 0.2, -1.1, 0.9, 1.3, 0.3, 0x3a3f49, 0.1); }
  else if (e.tur === 'kaydirak') { const x = e.x; const z = e.z; k(0, 0, -1.7, 1.8, 0.1, 1.6, 0xcf9a2e); for (const a of [-0.8, 0.8]) for (const b of [-2.4, -1]) s.cubuk([x + a, 0, z + b], [x + a, 2.9, z + b], 0.08, 0x2d5f96); k(0, 1.7, -1.7, 1.7, 0.12, 1.5, 0xb5402f); s.torna([[0, 0], [1.35, 0], [0, 0.9]], 0xcf9a2e, 4, x, 2.9, z - 1.7); for (const a of [-0.55, 0.55]) s.cubuk([x + a, 1.95, z - 0.95], [x + a, 0.45, z + 2.3], 0.08, 0xf07b2c); s.ekle(sekil().kutu(0, 0, 0, 1.05, 0.08, 3.6, 0, 0xcf9a2e).bitir(), yerlestir(x, 1.05, z + 0.65, 0.43)); }
  else if (e.tur === 'salincak') { const { x, z } = e; s.cubuk([x - 3, 2.7, z], [x + 3, 2.7, z], 0.08, 0xb5402f); for (const a of [-3, 0, 3]) for (const b of [-0.9, 0.9]) s.cubuk([x + a, 0, z + b], [x + a, 2.7, z], 0.07, 0x2d5f96); }
  else if (e.tur === 'pota') { const { x, z } = e; s.cubuk([x, 0, z], [x, 3, z], 0.1, 0x6b7078); s.kutu(x - 0.6, 3.1, z, 0.1, 1.1, 1.7, 0.02, 0xffffff).kutu(x - 0.66, 2.95, z, 0.04, 0.45, 0.6, 0, 0xb5402f).cubuk([x, 3, z], [x - 0.6, 3, z], 0.06, 0x6b7078).ekle(sekil().simit(0, 0, 0, 0.36, 0.035, 0xf07b2c).bitir(), yerlestir(x - 1.05, 2.75, z, PI / 2)); }
  else if (e.tur === 'sadirvan') { s.torna([[0, 0], [1.6, 0], [1.6, 0.8], [1.4, 0.8], [1.35, 0.55], [0, 0.55]], [TAS, MERMER, MERMER, TAS, mal(0x3f7284, 'cam')], 12, e.x, 0.1, e.z); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; s.cubuk([e.x + Math.cos(a) * 1.5, 0.8, e.z + Math.sin(a) * 1.5], [e.x + Math.cos(a) * 1.5, 2.4, e.z + Math.sin(a) * 1.5], 0.07, 0xe8e1d2, 6); } s.torna([[2, 0], [0, 1.1]], mal(0x7d868a, 'kursun'), 12, e.x, 2.4, e.z); }
  else if (e.tur === 'trafo') { k(0, 0, 0, 2.4, 2, 2, mal(0x7f8689, 'oluklu')); k(0, 2, 0, 2.6, 0.14, 2.2, 0x747c84); k(0, 0.15, 1, 1.5, 1.6, 0.08, 0x8d9599); s.levha([[-0.32, -0.28], [0.32, -0.28], [0, 0.3]].map(([a, b]) => [e.x + a, 1.15 + b]), e.z + 1.05, 0.04, 0xf4c52a); }
  else if (e.tur === 'taksi') { k(0, 0, 0, 3, 2, 2.4, mal(0xc99a2c, 'siva')); k(0, 2, 0, 3.3, 0.16, 2.7, KOYU); k(0, 0.9, 1.2, 2, 0.8, 0.06, VITRIN, 0); }
}

function camiKur() {
  const s = sekil(); const { x, z, w, d, h } = CAMI; const T = TAS; const K = mal(0x7d868a, 'kursun'); const SOVE = mal(0xe6dcc6, 'siva'); kutu(s, x, 0, z, w, h, d, T); kutu(s, x, 0, z, w + 0.3, 0.6, d + 0.3, mal(0xb5a683, 'tas')); kutu(s, x, h - 0.3, z, w + 0.3, 0.18, d + 0.3, SOVE); kutu(s, x, h - 0.1, z, w + 0.7, 0.26, d + 0.7, SOVE); kutu(s, x, h + 0.16, z, w + 0.4, 0.08, d + 0.4, K);
  const pen = sekil().levha(kemer(1.25, 1.75), 0.04, 0.12, SOVE).levha(kemer(0.95, 1.5).map(([a, b]) => [a, b + 0.1]), 0.1, 0.05, mal(0x2f4348, 'cam')); for (const a of [-0.24, 0, 0.24]) kutu(pen, a, 0.1, 0.14, 0.03, 1.35, 0.03, METAL); for (const y of [0.45, 0.8, 1.15]) kutu(pen, 0, y, 0.14, 0.9, 0.03, 0.03, METAL); const P = pen.bitir();
  for (const a of [0, 1, 2, 3]) for (const i of [-4.4, -1.8, 1.8, 4.4]) for (const y of [0.95, 3.1]) s.ekle(P, yerlestir(x + Math.sin((a * PI) / 2) * (w / 2) + Math.cos((a * PI) / 2) * i, y, z + Math.cos((a * PI) / 2) * (d / 2) - Math.sin((a * PI) / 2) * i, 0, (a * PI) / 2));
  // kasnak, kurşun kubbe ve dilimleri
  s.silindir(x, h + 0.1, z, 4.6, 1.15, T, 32); for (let i = 0; i < 16; i++) { const a = (i / 16) * PI * 2; s.ekle(P, yerlestir(x + Math.sin(a) * 4.58, h + 0.2, z + Math.cos(a) * 4.58, 0, a, 0, 0.52)); } s.torna([[4.85, 0], [4.85, 0.14], [4.6, 0.2]], SOVE, 32, x, h + 1.2, z); const kubbe = (r, y, cx, cz, n) => { s.torna(Array.from({ length: 11 }, (_, i) => [Math.cos((i / 10) * PI / 2) * r, Math.sin((i / 10) * PI / 2) * r * 0.82]), K, 40, cx, y, cz); for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2; for (let j = 0; j < 5; j++) { const q = (k) => { const t = (k / 5.3) * PI / 2; return [cx + Math.cos(a) * Math.cos(t) * r, y + Math.sin(t) * r * 0.82, cz + Math.sin(a) * Math.cos(t) * r]; }; s.cubuk(q(j), q(j + 1), 0.045 * Math.sqrt(r / 4.5), K, 4); } } };
  kubbe(4.55, h + 1.38, x, z, 24); s.torna([[0.16, 0], [0.1, 0.4], [0.2, 0.55], [0.06, 0.8], [0.12, 0.95], [0, 1.5]], 0xb08d3a, 10, x, h + 5.05, z); s.simit(x, h + 6.75, z, 0.24, 0.05, 0xb08d3a); for (const a of [-1, 1]) for (const b of [-1, 1]) { s.silindir(x + a * 5, h + 0.2, z + b * 5, 1.35, 0.3, T, 20); kubbe(1.35, h + 0.5, x + a * 5, z + b * 5, 10); }
  // son cemaat yeri
  const on = z + d / 2; kutu(s, x, 2.95, on + 1.1, w - 0.6, 0.3, 2.5, SOVE); for (let i = 0; i < 5; i++) { const a = x - 5 + i * 2.5; s.torna([[0.24, 0], [0.24, 0.16], [0.15, 0.24], [0.13, 2.4], [0.26, 2.7], [0.26, 2.95]], mal(0xd8d0c0, 'siva'), 14, a, 0.08, on + 2); kubbe(1.1, 3.25, a, on + 1.1, 8); }
  const kapi = sekil().levha(kemer(2.3, 2.85), 0.05, 0.14, SOVE).levha(kemer(1.8, 2.55), 0.12, 0.06, mal(0x5b3a22, 'ahsap')).bitir(); s.ekle(kapi, yerlestir(x, 0, on)); kutu(s, x, 0, on + 0.17, 0.04, 2.5, 0.03, KOYU); kutu(s, x + 3.4, 0, on + 0.4, 2.4, 1.1, 0.5, AHSAP); for (let i = 0; i < 6; i++) kutu(s, x + 2.6 + (i % 3) * 0.75, 0.15 + Math.floor(i / 3) * 0.5, on + 0.62, 0.42, 0.16, 0.22, [KOYU, 0x5a3b26, 0x2b3c55][i % 3], 0.04); kutu(s, x, 0.02, on + 1.3, w - 0.6, 0.1, 2.7, MERMER);
  return s.bitir();
}
function minare() { const s = sekil(); const [x, z] = CAMI.minare; const T = TAS; const S = mal(0xe6dcc6, 'siva'); kutu(s, x, 0, z, 2, 2.6, 2, T); kutu(s, x, 2.55, z, 2.16, 0.14, 2.16, S); s.torna([[1, 0], [0.76, 0.6], [0.7, 7.4], [0.86, 7.55], [0.98, 7.8], [1.2, 8], [1.2, 8.12], [0.6, 8.12], [0.55, 10.9], [0.72, 11], [0.72, 11.15], [0, 14.2]], [T, T, S, S, S, S, S, T, S, S, mal(0x70797d, 'kursun')], 18, x, 2.6, z); for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; kutu(s, x + Math.cos(a) * 1.14, 10.7, z + Math.sin(a) * 1.14, 0.09, 0.55, 0.09, S); } s.ekle(sekil().simit(0, 0, 0, 1.15, 0.06, S).bitir(), yerlestir(x, 11.28, z, PI / 2)); s.simit(x, 17.1, z, 0.17, 0.04, 0xb08d3a); return s.bitir(); }

/** Bir yere ait olmayan ufak süsler: ağaç, çalı, çiçek, bank, direk, eşyalar. */
function sus() {
  const s = sekil(); AGACLAR.forEach((a, i) => { const o = a.o * (0.9 + rast(i) * 0.3); s.ekle(agacKur(i % 7 === 3 ? 2 : i % 5 === 2 ? 3 : i % 3 === 1 ? 1 : 0), yerlestir(a.x, 0.05, a.z, 0, i * 1.3, 0, o)); }); for (const e of ESYALAR) esya(s, e);
  // kamelya
  const k = KAMELYA; for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; s.cubuk([k.x + Math.cos(a) * 2.5, 0, k.z + Math.sin(a) * 2.5], [k.x + Math.cos(a) * 2.5, 2.6, k.z + Math.sin(a) * 2.5], 0.09, AHSAP, 6); } s.torna([[0, 0], [0.9, 0], [0.9, 0.1], [0, 0.1]], AHSAP, 14, k.x, 0.8, k.z).cubuk([k.x, 0.1, k.z], [k.x, 0.8, k.z], 0.15, 0x74492a);
  // çiçekler: üçgen park ve bahçe
  const C = [0xb5402f, 0xcf9a2e, 0xd9508c, 0xffffff, 0x8a4fc4]; const cicek = (x, z, i) => { s.cubuk([x, 0.1, z], [x, 0.4, z], 0.025, 0x4f8f3f, 4).kure(x, 0.46, z, 0.13, 0.09, 0.13, C[i % 5], 4, 6); }; for (let i = 0; i < 22; i++) cicek(-41 + (i % 11) * 0.42, -17.6 + Math.floor(i / 11) * 0.5 + rast(i) * 0.2, i); for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2; cicek(-14 + Math.cos(a) * 6.9, -63 + Math.sin(a) * 6.1, i); } for (let i = 0; i < 16; i++) cicek(1 + i * 0.36, 18, i);
  // ot öbekleri
  const ucg = (x, z) => x > -58 && x < -30 && z < -6 && z > -30; for (let i = 0; i < 420; i++) { const x = SINIR.x0 + rast(i + 500) * 146; const z = SINIR.z0 + rast(i + 900) * 137; const yol = YOLLAR.some((y) => y.l.some((a, j) => { const b = y.l[j + 1]; if (!b) return false; const vx = b[0] - a[0]; const vz = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz))); return Math.hypot(a[0] + vx * t - x, a[1] + vz * t - z) < y.en / 2 + 2; })); const dolu = (x > -23 && z > -37 && z < 42) || Math.hypot(x + 14, z + 63) < 8 || (Math.abs(x - 51) < 11.5 && Math.abs(z + 63) < 7) || (Math.abs(x + 52) < 11 && Math.abs(z + 52) < 11) || (Math.abs(x - 22) < 9 && Math.abs(z + 60) < 10) || (Math.abs(x - 63) < 5 && Math.abs(z + 56) < 5); if ((yol || dolu) && !ucg(x, z)) continue; for (let j = 0; j < 4; j++) { const a = j * 1.7 + i; const r = renk(j % 2 ? 0x5a6b35 : 0x6f7f42); const u = 0.3 + rast(i * 4 + j) * 0.2; for (const [p, q, y] of [[-0.05, 0, 0.1], [0.05, 0, 0.1], [Math.cos(a) * 0.16, Math.sin(a) * 0.16, u]]) s.v.push(x + Math.cos(a) * 0.12 + p, y, z + Math.sin(a) * 0.12 + q, 0, 1, 0, r[0], r[1], r[2], 0); } }
  // banklar
  for (const [x, z, a] of [[-46.5, -9.4, 0.4], [-39.4, -8.6, -0.5], [-20, -61, PI / 2], [-8, -61, -PI / 2], [48, -51.6, 0], [56, -51.6, 0], [1.4, 10, PI / 2], [12.8, 15, -PI / 2 - 0.4]]) { const b = sekil(); kutu(b, 0, 0.42, 0, 1.8, 0.09, 0.5, AHSAP); kutu(b, 0, 0.6, -0.26, 1.8, 0.4, 0.07, AHSAP); for (const q of [-0.7, 0.7]) kutu(b, q, 0, 0, 0.1, 0.42, 0.45, KOYU); s.ekle(b.bitir(), yerlestir(x, 0.1, z, 0, a)); }
  // sokak lambaları
  for (const [x, z] of [[-1, 16], [17, 9], [33, -8], [44, 6], [38, 28], [8, 24], [-21, -8], [-30, -40], [6, -37.8], [40, -31], [-9, -52], [36, -58], [58, -49], [-56, -20], [30, 39.6], [62, 38]]) { s.cubuk([x, 0, z], [x, 4, z], 0.07, 0x3a3f49, 6).cubuk([x, 4, z], [x + 0.7, 4.2, z], 0.05, 0x3a3f49, 5).kure(x + 0.75, 4.12, z, 0.24, 0.12, 0.18, [1, 0.93, 0.7, 0.8], 5, 8); }
  // zil direği: garajın önü
  const T = TOPLAN; s.torna([[0, 0], [0.7, 0], [0.7, 0.18], [0.45, 0.2], [0.35, 0.9], [0.55, 1], [0, 1]], [0x7a7f86, 0x9aa0a6, 0x9aa0a6, 0xb23a2e, 0xb23a2e, 0xe8e1d2], 16, T.x, 0.1, T.z).kure(T.x, 1.14, T.z, 0.26, 0.2, 0.26, 0xf4c52a, 8, 14);
  // şelale kayaları
  const q = SELALE.kaya; for (let i = 0; i < 26; i++) { const t = (i % 13) / 12; const ust = i > 12; s.kure(q.x - q.w / 2 + t * q.w, ust ? 2.6 + Math.sin(t * PI) * 1.4 : 0.9, q.z + (ust ? -0.4 : 0.5) + rast(i) * 0.9, 1.1 + rast(i + 3) * 0.6, (ust ? 1.5 : 1.5) + rast(i + 5) * 0.6, 1.2, mal([0x9a9285, 0x857d71, 0xa8a092][i % 3], 'kaya'), 6, 9); }
  duzlem(s, daire(q.x, q.z + 3.4, 5.4, 1.5), 0.17, mal(0x8b857a, 'toprak'));
  // bodrum kapakları ve rögarlar, vanalar
  for (const g of GECITLER) s.torna([[0, 0], [0.75, 0], [0.75, 0.05], [0.6, 0.06], [0.58, 0.04], [0, 0.04]], [KOYU, 0x6b7078, 0x6b7078, KOYU, 0x50565e], 18, g.x, 0.13, g.z); for (const v of ARIZA.su) { s.cubuk([v.x, 0, v.z - 0.7], [v.x, 0.9, v.z - 0.7], 0.11, 0x2d5f96).simit(v.x, 1.05, v.z - 0.6, 0.32, 0.055, 0xb5402f).cubuk([v.x - 0.3, 1.05, v.z - 0.6], [v.x + 0.3, 1.05, v.z - 0.6], 0.04, 0xb5402f); }
  // çöp kutuları
  for (const h of ['C', 'G']) { const b = BLOKLAR.find((x) => x.harf === h); [0x2d5f96, 0x2f7a50, 0xcf9a2e].forEach((r, i) => { const [x, z] = yerel(b, 3 + i * 1.1, b.d / 2 + 0.7); kutu(s, x, 0.05, z, 0.85, 1.1, 0.75, r, 0.1); kutu(s, x, 1.15, z, 0.95, 0.14, 0.85, KOYU, 0.05); }); }
  return s.bitir();
}
/** Üçgenleri bulunduğu kareye göre böler ki ekrana girmeyen parça çizilmesin. */
export function parcala(veri, boy = 26) { const h = new Map(); for (let i = 0; i < veri.length; i += 30) { const k = `${Math.floor(veri[i] / boy)},${Math.floor(veri[i + 2] / boy)}`; let l = h.get(k); if (!l) h.set(k, (l = [])); l.push(i); } return [...h].map(([k, l]) => { const v = new Float32Array(l.length * 30); l.forEach((i, j) => v.set(veri.subarray(i, i + 30), j * 30)); const [a, b] = k.split(',').map(Number); return { v, x: (a + 0.5) * boy, z: (b + 0.5) * boy, r: boy * 0.71 + 4 }; }); }

/** Temas gölgesi haritası: dünyaya kuşbakışı bakan gri resim; duvar, ağaç ve araba dipleri koyulaşır. */
export function ortmeKur() {
  const e = 40; const o = { x: SINIR.x0 - e, z: SINIR.z0 - e, w: SINIR.x1 - SINIR.x0 + 2 * e, d: SINIR.z1 - SINIR.z0 + 2 * e }; const B = 1024; const c = document.createElement('canvas'); c.width = c.height = B; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, B, B);
  const kx = B / o.w; const kz = B / o.d; const UZAK = 4000; const lek = (k, w, d, bul, guc, pay = 0) => { g.save(); g.shadowColor = `rgba(0,0,0,${guc})`; g.shadowBlur = bul * kx * 2; g.shadowOffsetX = UZAK; g.scale(kx, kz); g.translate(k.x - o.x - UZAK / kx, k.z - o.z); g.rotate(k.a ?? 0); g.fillStyle = '#000'; if (k.r) { g.beginPath(); g.arc(0, 0, w, 0, PI * 2); g.fill(); } else g.fillRect(-w / 2 - pay, -d / 2 - pay, w + 2 * pay, d + 2 * pay); g.restore(); };
  for (const k of KATI) { if (k.harf) { for (const [w, d] of [[k.w, k.d * 0.58], [k.w * 0.6, k.d]]) { lek(k, w, d, 2.4, 0.4, 0.4); lek(k, w, d, 0.8, 0.5); } } else if (k.r) lek(k, k.o ? 1.5 * k.o : k.r, 0, k.o ? 1.4 : 0.8, k.o ? 0.32 : 0.5); else if (k.tur) lek(k, k.w * 0.92, k.d * 0.9, 0.35, 0.72); else lek(k, k.w, k.d, 0.9, 0.55); }
  return { ...o, tuval: c };
}

/** Bütün dünya: {zemin, sus: parçalar, blok: [], oda: {id: {duvar, on, cati}}, cami, minare, kamelya, ortme} */
export function dunyaKur() {
  const k = KAMELYA; const cati = sekil().torna([[3.3, 0], [3.3, 0.12], [0, 1.7]], [AHSAP, mal(0x9a5a44, 'kiremit')], 6, k.x, 2.55, k.z).bitir();
  return { zemin: zemin(), sus: parcala(sus()), blok: BLOKLAR.map((b, i) => blok(b, i)), oda: Object.fromEntries(ODALAR.map((o) => [o.id, oda(o)])), cami: camiKur(), minare: minare(), kamelya: cati, ortme: ortmeKur() };
}
