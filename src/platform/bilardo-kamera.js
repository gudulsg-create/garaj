// Garaj — bilardonun kameraları ve topların dönüşü. Sahne: x sağa, y yukarı, z oyuncuya doğru; masanın ortası (0, 0, 0), uzunluk cm.
import { EN, BOY, R } from '../masa/bilardo-fizik.js';
import { carp4, bakis } from '../oyunlar/gece/motor.js';
import { ters4, uygula, yereVur } from '../uc/matris.js';

export const BANT = 5; // bandın eni
export const KENAR = 8; // ahşap kenarın eni
export const YUK = 4; // kenarın yüksekliği
const DIS = BANT + KENAR; const EGIM = 0.3; const UZAK = 420;
/** Ekrana sığması gereken köşeler. */
export const CERCEVE = [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [[a * (EN / 2 + DIS), YUK, b * (BOY / 2 + DIS)], [a * (EN / 2 + DIS), -6, b * (BOY / 2 + DIS)]]));
const kur = (P, V, goz, en, boy, ek) => { const pv = carp4(P, V); const T = ters4(pv); return { pv, goz, ekran: (p) => { const [x, y] = uygula(pv, p); return [((x + 1) * en) / 2, ((1 - y) * boy) / 2]; }, /** Ekran pikselinden masa yerine [x, y]. */ masa: (px, py) => { const v = yereVur(T, (2 * px) / en - 1, 1 - (2 * py) / boy, 0); return v ? [v[0] + EN / 2, v[2] + BOY / 2] : null; }, ...ek }; };
const perspektif = (fx, fy, ox, oy, n, f) => new Float32Array([fx, 0, 0, 0, 0, fy, 0, 0, -ox, -oy, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);

/** Masanın tamamı. Boşluklar CSS pikseli; geniş ekranda masaya yandan bakılır, uzun kenar yatay durur. */
export function masaKamera({ en, boy, ust = 0, alt = 0, sol = 0, sag = 0 }) {
  const yatik = en > boy; const e = Math.sin(EGIM) * UZAK; const goz = yatik ? [e, Math.cos(EGIM) * UZAK, 0] : [0, Math.cos(EGIM) * UZAK, e]; const V = bakis(goz, [0, 0, 0]);
  let [x0, x1, y0, y1] = [1e9, -1e9, 1e9, -1e9]; for (const [x, y, z] of CERCEVE) { const w = -(V[2] * x + V[6] * y + V[10] * z + V[14]); const a = (V[0] * x + V[4] * y + V[8] * z + V[12]) / w; const b = (V[1] * x + V[5] * y + V[9] * z + V[13]) / w; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
  const k = Math.min(Math.max(40, en - sol - sag) / (x1 - x0), Math.max(40, boy - ust - alt) / (y1 - y0)); const fx = (2 * k) / en; const fy = (2 * k) / boy;
  return kur(perspektif(fx, fy, (sol + en - sag) / en - 1 - (fx * (x0 + x1)) / 2, 1 - (ust + boy - alt) / boy - (fy * (y0 + y1)) / 2, 60, 1600), V, goz, en, boy, { yatik });
}
/** Beyazın arkasından, ıstaka boyunca bakış. */
export function istakaKamera({ en, boy, x, y, dx, dy }) {
  const u = Math.hypot(dx, dy); const a = dx / u; const b = dy / u; const X = x - EN / 2; const Z = y - BOY / 2; const goz = [X - a * 74, 40, Z - b * 74]; const V = bakis(goz, [X + a * 46, -2, Z + b * 46]); const t = Math.min(0.42, (0.74 * en) / boy); const tx = Math.max(t, 0.36); return kur(perspektif(1 / tx, en / boy / tx, 0, 0, 4, 1600), V, goz, en, boy, { yatik: false });
}
/** Başlangıç duruşu: 3×3 dönüş (sütun öncelikli), x ve y ekseninde açı. */
export function don3(rx, ry) { const [cx, sx, cy, sy] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry)]; return [cy, 0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx]; }
/** Topu t saniye döndürür: (sx, sy) yuvarlanma hızı, w yan efe (hepsi cm/sn). */
export function yuvarlan(m, sx, sy, w, t) {
  const o = [sy, w, -sx]; const h = Math.hypot(...o); const q = (h / R) * t; if (q < 1e-6) return m; const [x, y, z] = o.map((v) => v / h); const c = Math.cos(q); const s = Math.sin(q); const k = 1 - c;
  const D = [c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k];
  const r = new Array(9); for (let j = 0; j < 3; j++) { for (let i = 0; i < 3; i++) r[j * 3 + i] = D[i] * m[j * 3] + D[3 + i] * m[j * 3 + 1] + D[6 + i] * m[j * 3 + 2]; const u = Math.hypot(r[j * 3], r[j * 3 + 1], r[j * 3 + 2]); for (let i = 0; i < 3; i++) r[j * 3 + i] /= u; } return r;
}
