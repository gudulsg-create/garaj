// Sitede Hain Var — sitenin 3B modelleri: zemin, yollar, bloklar, dükkânlar, cami, parklar. Bir kez kurulur; hareketli şeyler sahne.js'tedir.
import { sekil, sakli } from '../../uc/sekil.js';
import { yerlestir } from '../../uc/matris.js';
import { renk } from '../gece/model.js';
import { SINIR, BLOKLAR, ODALAR, CAMI, KAMELYA, UCGEN, SELALE, CIKSORUT, YOLLAR, TOPLAN, ESYALAR, AGACLAR, ARIZA, GECITLER, duvarlar, yerel } from './harita.js';

const PI = Math.PI; const BEYAZ = 0xf4f1ea; const KOYU = 0x2a2d33; const CIM = 0x86b356; const CIM2 = 0x79a84c; const ASFALT = 0x5c6169; const BETON = 0xc9c4b8; const CAM = 0x5f7f97; const AHSAP = 0x9a6a3e;
const rast = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/** Yatay çokgen (dışbükey): [x, z] köşeleri. */
export function duzlem(s, l, y, r) { const c = renk(r); for (let i = 1; i < l.length - 1; i++) for (const [x, z] of [l[0], l[i], l[i + 1]]) s.v.push(x, y, z, 0, 1, 0, c[0], c[1], c[2], 0); return s; }
const dik4 = (x, z, w, d) => [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]];
const daire = (x, z, a, b = a, n = 28) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * PI * 2) * a, z + Math.sin((i / n) * PI * 2) * b]);
const kutu = (s, x, y, z, w, h, d, r, k = 0) => s.kutu(x, y + h / 2, z, w, h, d, k, r);
/** Çizgi boyunca şerit; köşelerde daire ile yuvarlanır. */
function serit(s, l, en, y, r) { for (let i = 0; i < l.length - 1; i++) { const [a, b] = [l[i], l[i + 1]]; const u = Math.hypot(b[0] - a[0], b[1] - a[1]); const n = [-(b[1] - a[1]) / u * en / 2, (b[0] - a[0]) / u * en / 2]; duzlem(s, [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], y, r); if (i) duzlem(s, daire(a[0], a[1], en / 2, en / 2, 18), y, r); } }

function zemin() {
  const s = sekil(); const e = 40; const { x0, x1, z0, z1 } = SINIR;
  duzlem(s, [[x0 - e, z0 - e], [x1 + e, z0 - e], [x1 + e, z1 + e], [x0 - e, z1 + e]], -0.02, CIM);
  for (let i = 0; i < 70; i++) duzlem(s, daire(x0 + rast(i) * (x1 - x0), z0 + rast(i + 99) * (z1 - z0), 2 + rast(i + 7) * 4, 1.5 + rast(i + 31) * 3, 14), 0.005 + i * 0.0002, i % 2 ? CIM2 : 0x8fbb60);
  // site zemini: bloklar arası taş döşeme, ortada bahçe
  duzlem(s, [[-20, -36], [8, -36], [64, -23], [66, 41], [-1, 41], [-22, 21]], 0.03, BETON); duzlem(s, [[-6, -14], [20, -8], [18, 19], [-3, 19]], 0.05, CIM); duzlem(s, dik4(7, 11.2, 13.4, 9.4), 0.07, 0xb4aea1); duzlem(s, daire(TOPLAN.x, TOPLAN.z, 4.4), 0.085, 0xd9b38a); duzlem(s, daire(TOPLAN.x, TOPLAN.z, 3.9), 0.095, 0xc7c1b4);
  for (let i = 0; i < 26; i++) { const z = -34 + i * 3; serit(s, [[-20 + Math.max(0, (z - 21) * 1), z], [64, z + 9 * (z < -10 ? 0.6 : 0.1)]], 0.07, 0.036, 0xb3ada0); } for (let i = 0; i < 28; i++) { const x = -19 + i * 3; serit(s, [[x, -34], [x, 40]], 0.07, 0.037, 0xb3ada0); }
  duzlem(s, [[-22, 21.4], [-1, 41], [-22, 41]], 0.045, CIM); duzlem(s, [[8, -36], [66, -36], [66, -23.4]], 0.045, CIM);
  for (const [x, z, a, b] of [[40, -8, 3, 4], [38, 11, 5, 2.6], [14, 20, 3.4, 2], [62, 20, 3, 5], [35, -27, 5, 3], [-19, 13, 3, 4], [6, 33, 3.6, 3.4], [40.4, 27, 3, 1.6]]) duzlem(s, daire(x, z, a, b), 0.055, CIM2);
  YOLLAR.forEach((y, i) => { serit(s, y.l, y.en + 2.2, 0.06 + i * 0.002, 0xb9b4a8); });
  YOLLAR.forEach((y, i) => { serit(s, y.l, y.en, 0.08 + i * 0.002, ASFALT); });
  for (const y of YOLLAR) for (let i = 0; i < y.l.length - 1; i++) { const [a, b] = [y.l[i], y.l[i + 1]]; const u = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 3; t < u - 3; t += 4) { const p = (k) => [a[0] + ((b[0] - a[0]) * k) / u, a[1] + ((b[1] - a[1]) * k) / u]; serit(s, [p(t), p(t + 1.8)], 0.2, 0.105, 0xe8e4d6); } }
  // üçgen park, şelale parkı, çıksorut
  const [m0, m1] = [0, 1].map((k) => UCGEN.reduce((a, p) => a + p[k], 0) / 3); const buyut = (o) => UCGEN.map(([x, z]) => [m0 + (x - m0) * o, m1 + (z - m1) * o]); duzlem(s, buyut(1.06), 0.1, 0xbdb7aa); duzlem(s, buyut(0.98), 0.115, CIM); serit(s, [[-58, -16.6], [-43, -12], [-30, -28]], 1.7, 0.125, 0xd8c7a4); serit(s, [[-43, -12], [-31.5, 8]], 1.7, 0.127, 0xd8c7a4); duzlem(s, daire(KAMELYA.x, KAMELYA.z, 3.7), 0.13, 0xcdbb96);
  duzlem(s, daire(SELALE.x, SELALE.z, SELALE.r, SELALE.r, 40), 0.1, 0xcfc8ba); duzlem(s, daire(SELALE.x, SELALE.z, SELALE.r - 1.4, SELALE.r - 1.4, 40), 0.115, CIM); duzlem(s, daire(SELALE.x, SELALE.z + 1, 6.4, 5.6, 32), 0.125, 0xd8d1c3); serit(s, [[SELALE.x, -50], [SELALE.x, -72]], 2.6, 0.128, 0xd8d1c3);
  const c = CIKSORUT; duzlem(s, dik4(c.x, c.z, c.w, c.d), 0.1, 0x93b95f); duzlem(s, dik4(51, -63, 21, 11), 0.115, 0xd98a5a); duzlem(s, dik4(51, -63, 19.6, 9.6), 0.125, 0x4f9f9a); duzlem(s, dik4(63.4, -56, 9, 8), 0.13, 0xb7563f); duzlem(s, dik4(63.4, -56, 8.6, 7.6), 0.135, 0xc96a4e); serit(s, [[43, -46], [47, -55], [57, -55]], 1.8, 0.12, 0xd8c7a4);
  duzlem(s, dik4(CAMI.x, CAMI.z, 21, 21), 0.1, 0xd9d2c3); duzlem(s, dik4(22, -60, 17, 18), 0.09, 0xcfc8ba);
  for (const o of ODALAR) { const r = { garaj: 0x9da1a5, bakkal: 0xd8c39c, a101: 0xe6e8ea, muhtar: 0xb98e62, zom: 0xd9b98a }[o.id]; duzlem(s, dik4(o.x, o.z, o.w, o.d), 0.14, r); if (o.id !== 'garaj') for (let i = 1; i < o.w; i += 1.5) duzlem(s, dik4(o.x - o.w / 2 + i, o.z, 0.05, o.d), 0.146, 0xb7b0a2); }
  return s.bitir();
}

const kapiSac = 0x6d4a33;
/** Blok: artı biçimli gövde, balkonlar, pencereler, kiremit çatı ve ortada güneş panelleri. Yerel eksende kurulur. */
function blok(b) {
  const s = sekil(); const h = b.h; const G = [[b.w, b.d * 0.58], [b.w * 0.6, b.d]];
  for (const [w, d] of G) { s.kutu(0, h / 2, 0, w, h, d, 0.12, BEYAZ); kutu(s, 0, 0, 0, w + 0.12, 0.8, d + 0.12, 0xa9a398); for (const y of [2.9, 5.5]) kutu(s, 0, y, 0, w + 0.1, 0.16, d + 0.1, 0xd9cdb8); }
  const pen = (x, y, z, yon) => { const [w, d] = yon ? [0.1, 1.2] : [1.2, 0.1]; kutu(s, x, y, z, w + (yon ? 0 : 0.22), 1.42, d + (yon ? 0.22 : 0), 0xffffff); s.kutu(x + (yon ? Math.sign(x) * 0.05 : 0), y + 0.71, z + (yon ? 0 : Math.sign(z) * 0.05), w, 1.2, d, 0, [0.42, 0.55, 0.66, rast(x * 3 + y * 7 + z + b.x) > 0.8 ? 0.35 : 0]); };
  for (const y of [1.2, 3.7, 6.3]) {
    for (const sg of [-1, 1]) {
      for (const x of [-3, 0, 3]) if (!(y < 2 && sg > 0 && x === 0)) pen(x, y, (sg * b.d) / 2 + sg * 0.05, 0); for (const x of [-6.1, 6.1]) pen(x, y, (sg * b.d * 0.58) / 2 + sg * 0.05, 0); for (const z of [-1.9, 1.9]) pen((sg * b.w) / 2 + sg * 0.05, y, z, 1);
      if (y > 2) for (const x of [-3, 3]) { const z = (sg * b.d) / 2 + sg * 0.6; kutu(s, x, y - 0.5, z, 2.3, 0.16, 1.1, 0xe5dccb); kutu(s, x, y - 0.34, z + sg * 0.5, 2.3, 0.75, 0.08, b.cati); for (const q of [-1.1, 1.1]) kutu(s, x + q, y - 0.34, z, 0.08, 0.75, 1.1, b.cati); }
    }
  }
  // giriş
  const on = b.d / 2; kutu(s, 0, 0, on + 0.06, 2.1, 2.5, 0.14, 0xe5dccb); kutu(s, 0, 0, on + 0.12, 1.5, 2.2, 0.12, kapiSac); s.kutu(0, 1.3, on + 0.19, 1, 1.3, 0.04, 0, CAM); kutu(s, 0, 2.6, on + 0.6, 2.8, 0.2, 1.4, b.cati); for (const x of [-1.2, 1.2]) s.cubuk([x, 0, on + 1.1], [x, 2.6, on + 1.1], 0.07, 0xdad6cc);
  kutu(s, 1.35, 1.1, on + 0.1, 0.36, 0.55, 0.1, 0xb9bec4); kutu(s, -4, 0, -on - 0.05, 1.3, 1.9, 0.14, 0x4a5058); kutu(s, -4, 0.2, -on - 0.13, 0.12, 0.9, 0.08, 0xc9a24a);
  // çatı: saçak, kırma kiremit, düz orta
  const cati = (w, d, y0, u, r) => { const n = w / 2 + 0.55; const m = d / 2 + 0.55; const a = n - u * 1.5; const c = m - u * 1.5; const Y = [y0, y0 + u]; const K = [[-n, -m, -a, -c], [n, -m, a, -c], [n, m, a, c], [-n, m, -a, c]]; const t = renk(r); for (let i = 0; i < 4; i++) { const p = K[i]; const q = K[(i + 1) % 4]; const no = [[0, -1], [1, 0], [0, 1], [-1, 0]][i]; const nr = [no[0] * 0.55, 0.83, no[1] * 0.55]; const g = i % 2 ? 0.94 : 1; for (const [x, yy, z] of [[p[0], Y[0], p[1]], [q[0], Y[0], q[1]], [q[2], Y[1], q[3]], [p[0], Y[0], p[1]], [q[2], Y[1], q[3]], [p[2], Y[1], p[3]]]) s.v.push(x, yy, z, ...nr, t[0] * g, t[1] * g, t[2] * g, 0); } duzlem(s, [[-a, -c], [a, -c], [a, c], [-a, c]], Y[1], 0xb7b0a4); kutu(s, 0, y0 - 0.16, 0, w + 1.1, 0.18, d + 1.1, 0xeee7da); };
  for (const [w, d] of G) cati(w, d, h, 1.3, b.cati); for (let i = 0; i < 9; i++) { const x = -2.6 + (i % 3) * 2.6; const z = -2 + Math.floor(i / 3) * 2; s.ekle(sekil().kutu(0, 0, 0, 1.5, 0.08, 1, 0, 0x2f4a6b).bitir(), yerlestir(x, h + 1.75, z, 0.6)).ekle(sekil().silindir(0, -0.75, 0, 0.22, 1.5, 0xdfe4e8, 10).bitir(), yerlestir(x, h + 2.05, z - 0.45, 0, 0, PI / 2)); }
  return s.bitir();
}

function oda(o) {
  const g = sekil(); const on = sekil(); const cati = sekil(); const D = { garaj: 0xe0d6c4, bakkal: 0xf0d9a8, a101: 0xeef1f3, muhtar: 0xe9e2d2, zom: 0xf3e3c6 }[o.id]; const S = { garaj: 0xe0a92c, bakkal: 0x2f8f5b, a101: 0x23a7b5, muhtar: 0xb23a2e, zom: 0x8c2f1a }[o.id];
  for (const d of duvarlar(o)) { const s = d.z > o.z + o.d / 2 - 1 && d.w > d.d ? on : g; kutu(s, d.x, 0, d.z, d.w, o.h, d.d, D); kutu(s, d.x, 0, d.z, d.w + 0.06, 0.45, d.d + 0.06, S); }
  kutu(cati, o.x, o.h, o.z, o.w + 0.7, 0.3, o.d + 0.7, 0xc9c2b4); kutu(cati, o.x, o.h + 0.3, o.z, o.w - 0.3, 0.1, o.d - 0.3, 0xa79f92); const yon = o.kapi === 'g' ? 1 : -1; kutu(cati, o.x, o.h - 0.5, o.z + yon * (o.d / 2 + 0.28), o.w * 0.72, 1.3, 0.22, S);
  if (o.id === 'garaj') { for (let i = 0; i < 6; i++) kutu(cati, o.x, o.h - 0.55 + i * 0.09, o.z + o.d / 2 - 0.1, o.kapiEn, 0.08, 0.5, i % 2 ? 0xb9bec4 : 0xa9afb6); }
  if (o.id === 'bakkal' || o.id === 'a101' || o.id === 'zom') { for (let i = 0; i < 8; i++) { const w = (o.kapiEn + 2.6) / 8; cati.ekle(sekil().kutu(0, 0, 0, w, 0.06, 1.5, 0, i % 2 ? 0xffffff : S).bitir(), yerlestir(o.x - (o.kapiEn + 2.6) / 2 + w * (i + 0.5), o.h - 0.95, o.z + yon * (o.d / 2 + 0.85), yon * 0.3)); } }
  if (o.id === 'muhtar') { s1(cati, o.x + o.w / 2 - 1, o.h + 0.4, o.z + o.d / 2 - 0.6); }
  return { duvar: g.bitir(), on: on.bitir(), cati: cati.bitir() };
}
/** Direkte Türk bayrağı: kırmızı zemin, ay ve yıldız sahnede dokuyla basılır. */
function s1(s, x, y, z) { s.cubuk([x, y, z], [x, y + 3.2, z], 0.05, 0xdadfe3); }

const URUN = [0xd8402f, 0xf4b52a, 0x2f7fd6, 0x2f9e64, 0xf07b2c, 0x8a4fc4, 0xf5efe0, 0x21a3a8];
const arabaKur = sakli((r) => { const s = sekil(); s.kutu(0, 0.58, 0, 4.2, 0.62, 1.9, 0.24, r).kutu(-0.15, 1.08, 0, 2.3, 0.6, 1.6, 0.22, r).kutu(-0.15, 1.12, 0, 2.36, 0.4, 1.5, 0.1, 0x2a3642).kutu(-0.15, 1.12, 0, 1.9, 0.4, 1.66, 0.1, 0x2a3642); for (const x of [-1.3, 1.3]) for (const z of [-0.86, 0.86]) s.ekle(sekil().silindir(0, -0.12, 0, 0.38, 0.24, 0x1d1f24, 16, 0.05).silindir(0, -0.13, 0, 0.2, 0.26, 0xc3c9cf, 10).bitir(), yerlestir(x, 0.38, z, PI / 2)); for (const z of [-0.6, 0.6]) s.kutu(2.06, 0.64, z, 0.1, 0.18, 0.36, 0.03, [1, 0.96, 0.8, 0.5]).kutu(-2.06, 0.66, z, 0.1, 0.16, 0.34, 0.03, 0xb8261a); s.kutu(2.1, 0.42, 0, 0.05, 0.16, 0.6, 0, 0xffffff); return s.bitir(); });
const agacKur = sakli((t) => {
  const s = sekil(); s.cubuk([0, 0, 0], [0, 1.6, 0], 0.17, 0x6f4e33, 7); if (t === 2) { for (let i = 0; i < 4; i++) s.torna([[0, 0], [1.25 - i * 0.24, 0], [0, 1.5]], [0x3b7a48, 0x468a52, 0x3b7a48, 0x468a52][i], 10, 0, 0.9 + i * 0.8, 0); return s.bitir(); }
  const Y = t ? [0x6ba03f, 0x7db04a, 0x5b8f36] : [0x4f8f3f, 0x5e9f48, 0x437d37]; for (const [i, [x, y, z, r]] of [[0, 2.5, 0, 1.25], [0.75, 2.15, 0.35, 0.8], [-0.7, 2.2, 0.3, 0.85], [0.1, 2.2, -0.75, 0.8], [0.15, 3.25, 0.1, 0.8]].entries()) s.kure(x, y, z, r, r * 0.9, r, Y[i % 3], 7, 10); return s.bitir();
});

function esya(s, e) {
  const k = (x, y, z, w, h, d, r, q = 0.05) => kutu(s, e.x + x, y, e.z + z, w, h, d, r, q);
  if (e.tur === 'araba') s.ekle(arabaKur(e.renk), yerlestir(e.x, 0.14, e.z, 0, e.d > e.w ? -PI / 2 : 0));
  else if (e.tur === 'koltuk') { k(0, 0.1, 0, 1.5, 0.55, 4, 0x8a4a35, 0.15); k(-0.55, 0.5, 0, 0.45, 0.7, 4, 0x9b563f, 0.18); for (const z of [-1.85, 1.85]) k(0, 0.4, z, 1.5, 0.5, 0.4, 0x9b563f, 0.15); }
  else if (e.tur === 'dolap') { k(0, 0, 0, e.w, 1.9, e.d, AHSAP); for (const x of [-0.25, 0.25]) k(x * e.w, 0.2, e.d / 2, e.w * 0.42, 1.5, 0.06, 0xb98655); }
  else if (e.tur === 'tezgah') { k(0, 0, 0, e.w, 1, e.d, 0xc99a5e); k(0, 1, 0, e.w + 0.16, 0.12, e.d + 0.16, 0xf2ead9); k(0, 1.12, 0, 0.55, 0.4, 0.5, KOYU); }
  else if (e.tur === 'raf') { const uz = e.d > e.w; const L = uz ? e.d : e.w; for (let r = 0; r < 3; r++) { k(0, 0.1 + r * 0.62, 0, e.w, 0.08, e.d, 0xd9dde0, 0); for (let i = 0; i < L / 0.42 - 1; i++) { const t = -L / 2 + 0.42 + i * 0.42; k(uz ? 0 : t, 0.18 + r * 0.62, uz ? t : 0, uz ? 0.7 : 0.3, 0.3 + rast(i + r * 9 + e.x) * 0.16, uz ? 0.3 : 0.7, URUN[Math.floor(rast(Math.floor(i / 2) + r * 5 + e.x * 3) * 8)], 0); } } for (const a of [-1, 1]) k(uz ? 0 : (a * L) / 2, 0, uz ? (a * L) / 2 : 0, uz ? e.w : 0.08, 1.75, uz ? 0.08 : e.d, 0x9aa2a8, 0); }
  else if (e.tur === 'doner') { k(0, 0, 0, 1.6, 0.95, 1.4, 0xb9bec4); k(0, 0.95, -0.55, 1.5, 1.75, 0.16, 0x8f979e); for (const y of [1.25, 1.65, 2.05]) k(0, y, -0.45, 1.1, 0.16, 0.08, [1, 0.45, 0.15, 0.9]); s.cubuk([e.x, 0.95, e.z], [e.x, 2.85, e.z], 0.05, 0xdfe4e8); s.torna([[0, 0], [0.24, 0], [0.3, 0.25], [0.34, 0.27], [0.38, 0.6], [0.43, 0.62], [0.47, 0.98], [0.5, 1], [0.5, 1.4], [0.3, 1.52], [0, 1.52]], [0x8a4a24, 0x9c5529, 0xb8693a, 0x8a4a24, 0xb8693a, 0x9c5529, 0x8a4a24, 0xa85d2f, 0xb8693a, 0xe5a24a], 16, e.x, 1.1, e.z); }
  else if (e.tur === 'sofra') { s.torna([[0, 0], [0.65, 0], [0.65, 0.09], [0, 0.09]], 0xb98655, 16, e.x, 0.85, e.z).cubuk([e.x, 0.1, e.z], [e.x, 0.85, e.z], 0.08, KOYU); s.torna([[0, 0], [0.26, 0], [0.32, 0.05], [0, 0.03]], 0xffffff, 14, e.x, 0.95, e.z); s.kutu(e.x, 1.03, e.z, 0.34, 0.09, 0.16, 0.04, 0xb8693a); }
  else if (e.tur === 'masa') { k(0, 0.85, 0, e.w, 0.14, e.d, 0x8a5a34); for (const x of [-1, 1]) k(x * (e.w / 2 - 0.3), 0, 0, 0.35, 0.85, e.d * 0.8, 0x74492a); k(-0.9, 0.99, 0, 0.9, 0.06, 0.65, 0xffffff, 0); k(0.9, 0.99, 0, 0.3, 0.34, 0.3, 0xb23a2e); k(0, 0.2, -1.1, 0.9, 1.3, 0.3, 0x3a3f49, 0.1); }
  else if (e.tur === 'kaydirak') { const x = e.x; const z = e.z; k(0, 0, -1.7, 1.8, 0.1, 1.6, 0xf4b52a); for (const a of [-0.8, 0.8]) for (const b of [-2.4, -1]) s.cubuk([x + a, 0, z + b], [x + a, 2.9, z + b], 0.08, 0x2f7fd6); k(0, 1.7, -1.7, 1.7, 0.12, 1.5, 0xe5473a); s.torna([[0, 0], [1.35, 0], [0, 0.9]], 0xf4b52a, 4, x, 2.9, z - 1.7); for (const a of [-0.55, 0.55]) s.cubuk([x + a, 1.95, z - 0.95], [x + a, 0.45, z + 2.3], 0.08, 0xf07b2c); s.ekle(sekil().kutu(0, 0, 0, 1.05, 0.08, 3.6, 0, 0xf4b52a).bitir(), yerlestir(x, 1.05, z + 0.65, 0.43)); }
  else if (e.tur === 'salincak') { const { x, z } = e; s.cubuk([x - 3, 2.7, z], [x + 3, 2.7, z], 0.08, 0xe5473a); for (const a of [-3, 0, 3]) for (const b of [-0.9, 0.9]) s.cubuk([x + a, 0, z + b], [x + a, 2.7, z], 0.07, 0x2f7fd6); }
  else if (e.tur === 'pota') { const { x, z } = e; s.cubuk([x, 0, z], [x, 3, z], 0.1, 0x6b7078); s.kutu(x - 0.6, 3.1, z, 0.1, 1.1, 1.7, 0.02, 0xffffff).kutu(x - 0.66, 2.95, z, 0.04, 0.45, 0.6, 0, 0xe5473a).cubuk([x, 3, z], [x - 0.6, 3, z], 0.06, 0x6b7078).ekle(sekil().simit(0, 0, 0, 0.36, 0.035, 0xf07b2c).bitir(), yerlestir(x - 1.05, 2.75, z, PI / 2)); }
  else if (e.tur === 'sadirvan') { s.torna([[0, 0], [1.6, 0], [1.6, 0.8], [1.4, 0.8], [1.35, 0.55], [0, 0.55]], [0xd9d2c3, 0xe8e1d2, 0xe8e1d2, 0xd9d2c3, 0x74b7cf], 12, e.x, 0.1, e.z); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; s.cubuk([e.x + Math.cos(a) * 1.5, 0.8, e.z + Math.sin(a) * 1.5], [e.x + Math.cos(a) * 1.5, 2.4, e.z + Math.sin(a) * 1.5], 0.07, 0xe8e1d2, 6); } s.torna([[2, 0], [0, 1.1]], 0x4b8f84, 12, e.x, 2.4, e.z); }
  else if (e.tur === 'trafo') { k(0, 0, 0, 2.4, 2, 2, 0x8f979e); k(0, 2, 0, 2.6, 0.14, 2.2, 0x747c84); k(0, 0.15, 1, 1.5, 1.6, 0.08, 0xa9b1b8); s.levha([[-0.32, -0.28], [0.32, -0.28], [0, 0.3]].map(([a, b]) => [e.x + a, 1.15 + b]), e.z + 1.05, 0.04, 0xf4c52a); }
  else if (e.tur === 'taksi') { k(0, 0, 0, 3, 2, 2.4, 0xf4c52a); k(0, 2, 0, 3.3, 0.16, 2.7, KOYU); k(0, 0.9, 1.2, 2, 0.8, 0.06, CAM, 0); }
}

function camiKur() {
  const s = sekil(); const { x, z, w, d, h } = CAMI; const T = 0xe9e0cd; const K = 0x7fa7a0; s.kutu(x, h / 2, z, w, h, d, 0.15, T); kutu(s, x, 0, z, w + 0.3, 0.6, d + 0.3, 0xc2b8a3); kutu(s, x, h - 0.1, z, w + 0.6, 0.3, d + 0.6, 0xd7ccb5);
  for (const a of [-1, 1]) for (const i of [-4.2, -1.6, 1.6, 4.2]) { for (const y of [1.3, 3.3]) { kutu(s, x + i, y, z + (a * d) / 2 + a * 0.04, 1, 1.3, 0.12, [0.35, 0.55, 0.62, 0.15]); kutu(s, x + (a * w) / 2 + a * 0.04, y, z + i, 0.12, 1.3, 1, [0.35, 0.55, 0.62, 0.15]); } }
  s.silindir(x, h, z, 4.6, 1, T, 24).torna([[4.8, 0], ...Array.from({ length: 9 }, (_, i) => [Math.cos((i / 8) * PI / 2) * 4.5, Math.sin((i / 8) * PI / 2) * 3.7])], K, 28, x, h + 0.9, z); s.cubuk([x, h + 4.5, z], [x, h + 5.7, z], 0.07, 0xd9b24a); s.simit(x, h + 6, z, 0.3, 0.07, 0xd9b24a); for (const a of [-1, 1]) for (const b of [-1, 1]) s.torna([[1.5, 0], [1.4, 0.6], [0.9, 1.1], [0, 1.3]], K, 14, x + a * 4.9, h + 0.2, z + b * 4.9);
  // son cemaat yeri
  kutu(s, x, 2.9, z + d / 2 + 1.1, w - 1, 0.25, 2.2, 0xd7ccb5); for (let i = 0; i < 5; i++) { const a = x - 5 + i * 2.5; s.cubuk([a, 0, z + d / 2 + 2], [a, 2.9, z + d / 2 + 2], 0.14, 0xefe8d8); s.torna([[1.1, 0], [0.8, 0.5], [0, 0.7]], K, 12, a, 3.1, z + d / 2 + 1.1); } kutu(s, x, 0, z + d / 2 + 0.06, 1.8, 2.5, 0.14, 0x6f4a2d); kutu(s, x + 3.4, 0, z + d / 2 + 0.4, 2.4, 1.1, 0.5, AHSAP); for (let i = 0; i < 6; i++) kutu(s, x + 2.5 + (i % 3) * 0.75, 0.15 + Math.floor(i / 3) * 0.5, z + d / 2 + 0.62, 0.5, 0.2, 0.25, [KOYU, 0x74492a, 0x2f5f9e][i % 3], 0.05);
  return s.bitir();
}
function minare() { const s = sekil(); const [x, z] = CAMI.minare; const T = 0xe9e0cd; kutu(s, x, 0, z, 2, 2.6, 2, T); s.torna([[0.8, 0], [0.72, 7.6], [1.15, 8], [1.15, 8.7], [0.6, 8.7], [0.55, 11], [0.7, 11.1], [0, 14]], [T, T, 0xd7ccb5, T, T, T, 0x5e8f88], 14, x, 2.4, z); return s.bitir(); }

/** Bir yere ait olmayan ufak süsler: ağaç, çalı, çiçek, bank, direk, eşyalar. */
function sus() {
  const s = sekil(); AGACLAR.forEach((a, i) => { const o = a.o * (0.9 + rast(i) * 0.3); s.ekle(agacKur(i % 7 === 3 ? 2 : i % 3 === 1 ? 1 : 0), yerlestir(a.x, 0.05, a.z, 0, i * 1.3, 0, o)); }); for (const e of ESYALAR) esya(s, e);
  // kamelya
  const k = KAMELYA; for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; s.cubuk([k.x + Math.cos(a) * 2.5, 0, k.z + Math.sin(a) * 2.5], [k.x + Math.cos(a) * 2.5, 2.6, k.z + Math.sin(a) * 2.5], 0.09, AHSAP, 6); } s.torna([[0, 0], [0.9, 0], [0.9, 0.1], [0, 0.1]], AHSAP, 14, k.x, 0.8, k.z).cubuk([k.x, 0.1, k.z], [k.x, 0.8, k.z], 0.15, 0x74492a);
  // çiçekler: üçgen park ve bahçe
  const C = [0xe5473a, 0xf4b52a, 0xd9508c, 0xffffff, 0x8a4fc4]; const cicek = (x, z, i) => { s.cubuk([x, 0.1, z], [x, 0.4, z], 0.025, 0x4f8f3f, 4).kure(x, 0.46, z, 0.13, 0.09, 0.13, C[i % 5], 4, 6); }; for (let i = 0; i < 22; i++) cicek(-41 + (i % 11) * 0.42, -17.6 + Math.floor(i / 11) * 0.5 + rast(i) * 0.2, i); for (let i = 0; i < 40; i++) { const a = (i / 40) * PI * 2; cicek(-14 + Math.cos(a) * 6.9, -63 + Math.sin(a) * 6.1, i); } for (let i = 0; i < 16; i++) cicek(1 + i * 0.36, 18, i);
  // ot öbekleri
  const ucg = (x, z) => x > -58 && x < -30 && z < -6 && z > -30; for (let i = 0; i < 420; i++) { const x = SINIR.x0 + rast(i + 500) * 146; const z = SINIR.z0 + rast(i + 900) * 137; const yol = YOLLAR.some((y) => y.l.some((a, j) => { const b = y.l[j + 1]; if (!b) return false; const vx = b[0] - a[0]; const vz = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz))); return Math.hypot(a[0] + vx * t - x, a[1] + vz * t - z) < y.en / 2 + 2; })); const dolu = (x > -23 && z > -37 && z < 42) || Math.hypot(x + 14, z + 63) < 8 || (Math.abs(x - 51) < 11.5 && Math.abs(z + 63) < 7) || (Math.abs(x + 52) < 11 && Math.abs(z + 52) < 11) || (Math.abs(x - 22) < 9 && Math.abs(z + 60) < 10) || (Math.abs(x - 63) < 5 && Math.abs(z + 56) < 5); if ((yol || dolu) && !ucg(x, z)) continue; for (let j = 0; j < 4; j++) { const a = j * 1.7 + i; const r = renk(j % 2 ? 0x5f9440 : 0x6ea24a); const u = 0.3 + rast(i * 4 + j) * 0.2; for (const [p, q, y] of [[-0.05, 0, 0.1], [0.05, 0, 0.1], [Math.cos(a) * 0.16, Math.sin(a) * 0.16, u]]) s.v.push(x + Math.cos(a) * 0.12 + p, y, z + Math.sin(a) * 0.12 + q, 0, 1, 0, r[0], r[1], r[2], 0); } }
  // banklar
  for (const [x, z, a] of [[-46.5, -9.4, 0.4], [-39.4, -8.6, -0.5], [-20, -61, PI / 2], [-8, -61, -PI / 2], [48, -51.6, 0], [56, -51.6, 0], [1.4, 10, PI / 2], [12.8, 15, -PI / 2 - 0.4]]) { const b = sekil(); kutu(b, 0, 0.42, 0, 1.8, 0.09, 0.5, AHSAP); kutu(b, 0, 0.6, -0.26, 1.8, 0.4, 0.07, AHSAP); for (const q of [-0.7, 0.7]) kutu(b, q, 0, 0, 0.1, 0.42, 0.45, KOYU); s.ekle(b.bitir(), yerlestir(x, 0.1, z, 0, a)); }
  // sokak lambaları
  for (const [x, z] of [[-1, 16], [17, 9], [33, -8], [44, 6], [38, 28], [8, 24], [-21, -8], [-30, -40], [6, -37.8], [40, -31], [-9, -52], [36, -58], [58, -49], [-56, -20], [30, 39.6], [62, 38]]) { s.cubuk([x, 0, z], [x, 4, z], 0.07, 0x3a3f49, 6).cubuk([x, 4, z], [x + 0.7, 4.2, z], 0.05, 0x3a3f49, 5).kure(x + 0.75, 4.12, z, 0.24, 0.12, 0.18, [1, 0.93, 0.7, 0.8], 5, 8); }
  // zil direği: garajın önü
  const T = TOPLAN; s.torna([[0, 0], [0.7, 0], [0.7, 0.18], [0.45, 0.2], [0.35, 0.9], [0.55, 1], [0, 1]], [0x7a7f86, 0x9aa0a6, 0x9aa0a6, 0xb23a2e, 0xb23a2e, 0xe8e1d2], 16, T.x, 0.1, T.z).kure(T.x, 1.14, T.z, 0.26, 0.2, 0.26, 0xf4c52a, 8, 14);
  // şelale kayaları
  const q = SELALE.kaya; for (let i = 0; i < 26; i++) { const t = (i % 13) / 12; const ust = i > 12; s.kure(q.x - q.w / 2 + t * q.w, ust ? 2.6 + Math.sin(t * PI) * 1.4 : 0.9, q.z + (ust ? -0.4 : 0.5) + rast(i) * 0.9, 1.1 + rast(i + 3) * 0.6, (ust ? 1.5 : 1.5) + rast(i + 5) * 0.6, 1.2, [0x9b948a, 0x8b847a, 0xaaa399][i % 3], 6, 9); }
  duzlem(s, daire(q.x, q.z + 3.4, 5.4, 1.5), 0.17, 0x9b948a);
  // bodrum kapakları ve rögarlar, vanalar
  for (const g of GECITLER) s.torna([[0, 0], [0.75, 0], [0.75, 0.05], [0.6, 0.06], [0.58, 0.04], [0, 0.04]], [KOYU, 0x6b7078, 0x6b7078, KOYU, 0x50565e], 18, g.x, 0.13, g.z); for (const v of ARIZA.su) { s.cubuk([v.x, 0, v.z - 0.7], [v.x, 0.9, v.z - 0.7], 0.11, 0x2f7fd6).simit(v.x, 1.05, v.z - 0.6, 0.32, 0.055, 0xe5473a).cubuk([v.x - 0.3, 1.05, v.z - 0.6], [v.x + 0.3, 1.05, v.z - 0.6], 0.04, 0xe5473a); }
  // çöp kutuları
  for (const h of ['C', 'G']) { const b = BLOKLAR.find((x) => x.harf === h); [0x2f7fd6, 0x2f9e64, 0xf4b52a].forEach((r, i) => { const [x, z] = yerel(b, 3 + i * 1.1, b.d / 2 + 0.7); kutu(s, x, 0.05, z, 0.85, 1.1, 0.75, r, 0.1); kutu(s, x, 1.15, z, 0.95, 0.14, 0.85, KOYU, 0.05); }); }
  return s.bitir();
}
/** Üçgenleri bulunduğu kareye göre böler ki ekrana girmeyen parça çizilmesin. */
export function parcala(veri, boy = 26) { const h = new Map(); for (let i = 0; i < veri.length; i += 30) { const k = `${Math.floor(veri[i] / boy)},${Math.floor(veri[i + 2] / boy)}`; let l = h.get(k); if (!l) h.set(k, (l = [])); l.push(i); } return [...h].map(([k, l]) => { const v = new Float32Array(l.length * 30); l.forEach((i, j) => v.set(veri.subarray(i, i + 30), j * 30)); const [a, b] = k.split(',').map(Number); return { v, x: (a + 0.5) * boy, z: (b + 0.5) * boy, r: boy * 0.71 + 4 }; }); }

/** Bütün dünya: {zemin, sus: parçalar, blok: [], oda: {id: {duvar, on, cati}}, cami, minare, kamelya} */
export function dunyaKur() {
  const k = KAMELYA; const cati = sekil().torna([[3.3, 0], [3.3, 0.12], [0, 1.7]], [0x8f3f34, 0xb5503f], 6, k.x, 2.55, k.z).bitir();
  return { zemin: zemin(), sus: parcala(sus()), blok: BLOKLAR.map(blok), oda: Object.fromEntries(ODALAR.map((o) => [o.id, oda(o)])), cami: camiKur(), minare: minare(), kamelya: cati };
}
