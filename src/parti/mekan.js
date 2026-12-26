// Garaj 3B parti — mekânlar: garaj, ajan üssü, köy meydanı (gündüz/gece). Her biri ışığını ve arka planını verir.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { koltukAgi, cayKosesi, puf } from '../uc/garaj-esya.js';
import { karis, birim } from './sahne.js';

const PI = Math.PI; const D = PI / 2;
const masaAgi = () => sekil().torna([[0, 0], [0.42, 0], [0.4, 0.05], [0.13, 0.1], [0.11, 0.36], [0.3, 0.42]], 0x5b3517, 30).torna([[0, 0.42], [0.98, 0.42], [1.02, 0.46], [1.02, 0.52], [0.98, 0.555], [0.9, 0.555]], 0x8a4f24, 60).bitir();
const cuhaAgi = () => sekil().torna([[0.91, 0], [0.91, 0.004], [0, 0.004]], 0xffffff, 60).bitir();
/** Yuvarlak masa; T yarıçap, y yüksekliği 0.56. */
export function masa(K, l, T, cuha, parlak = 0.06, boz = 1) { l.push({ a: K.ag('masa', masaAgi), m: yerlestir(0, 0, 0, 0, 0, 0, [T, 1, T * boz]), p: 0.55 }, { a: K.ag('cuha', cuhaAgi), m: yerlestir(0, 0.555, 0, 0, 0, 0, [T, 1, T * boz]), r: cuha, p: parlak }); }
const zemin = (K, l, renk, p = 0.12) => l.push({ a: K.ag('zemin', () => sekil().yuzey(1, 1, (u, w) => [(u - 0.5) * 60, 0, (0.5 - w) * 50], 0xffffff).bitir()), m: yerlestir(0, -0.01, -8), r: renk, p });
const hali = (K, l, [r, rz], a, b) => { const g = K.ag('hali', () => sekil().torna([[1, 0], [0.99, 0.02], [0, 0.02]], 0xffffff, 64).bitir()); l.push({ a: g, m: yerlestir(0, 0, 0, 0, 0, 0, [r, 1, rz]), r: a, p: 0.05 }, { a: g, m: yerlestir(0, 0.008, 0, 0, 0, 0, [r - 0.18, 1, rz - 0.18]), r: b, p: 0.05 }); };
const ampuller = (K, l, z, y, en) => { const n = 13; for (let i = 0; i < n; i++) { const u = i / (n - 1); l.push({ a: birim.kure(K), m: yerlestir((u - 0.5) * en, y - Math.sin(((u * 3) % 1) * PI) * 0.45, z, 0, 0, 0, 0.09), r: [0xffd98a, 0xff9d7a, 0xa9e0c0][i % 3], i: 0.75 + 0.25 * Math.sin(K.t * 2 + i), g: false }); } };

// Arkadaş grubunun buluştuğu garaj: kapının önünde kanepe, berjer, abajur ve çay köşesi
function garaj(K, l, R, Rx) {
  const z = -(R + 2.3); zemin(K, l, 0x8d8377); hali(K, l, [Rx + 0.75, R + 0.75], 0xb5482f, 0xd9643f);
  l.push({ a: K.ag('kapi', () => { const s = sekil(); for (let i = 0; i < 9; i++) s.kutu(0, 0.33 + i * 0.66, 0, 9.4, 0.6, 0.16, 0.06, i % 2 ? 0xd9d2c2 : 0xe6dfcf); s.kutu(0, 1, 0.12, 0.7, 0.1, 0.08, 0.03, 0x4a4f57); for (const x of [-1, 1]) s.kutu(x * 5, 3, 0.1, 0.5, 6.4, 0.4, 0.05, 0x3f454e).kutu(x * 12.3, 3, -0.05, 14.1, 6.6, 0.2, 0, 0xa85a3c); return s.bitir(); }), m: yerlestir(0, 0, z), p: 0.3 });
  const yan = Math.max(2.6, Rx + 0.7); l.push({ a: K.ag('kanepe', () => koltukAgi(3, 0x2f7f86, 0x3b969c, [0xf4b52a, 0xe8694a])), m: yerlestir(0, 0, z + 0.72), p: 0.08 }, { a: K.ag('berjer', () => koltukAgi(1.15, 0xd98a2b, 0xe9a044, [0xfff3d6])), m: yerlestir(-yan, 0, z + 1, 0, 0.45), p: 0.08 });
  l.push({ a: K.ag('abajur', () => sekil().torna([[0, 0], [0.3, 0], [0.28, 0.05], [0.04, 0.09], [0.035, 2.05], [0, 2.05]], 0x3a3f47, 24).bitir()), m: yerlestir(-yan + 0.95, 0, z + 0.45), p: 0.5, k: 0.4 }, { a: K.ag('sapka', () => sekil().torna([[0.4, 1.85], [0.24, 2.4], [0, 2.4]], 0xffffff, 28).bitir()), m: yerlestir(-yan + 0.95, 0, z + 0.45), r: 0xffdf9a, i: 0.75, g: false });
  l.push({ a: K.ag('caykose', cayKosesi), m: yerlestir(yan + 0.1, 0, z + 0.85, 0, -0.25), p: 0.45 }); ampuller(K, l, z + 0.5, 4.3, 11);
  return { gun: [-0.55, 1, 0.55], gunR: [1.5, 1.36, 1.14], ust: [0.5, 0.52, 0.58], alt: [0.36, 0.28, 0.22], zemin: 0x5b4a40, cuha: 0x1c7a52, tabelaR: 0x7a431f };
}
function us(K, l, R, Rx) {
  const z = -(R + 2.3); zemin(K, l, 0x1b2436, 0.55); hali(K, l, [Rx + 0.75, R + 0.75], 0x2f6f8f, 0x16283c);
  l.push({ a: K.ag('usduvar', () => { const s = sekil().kutu(0, 3, -0.2, 34, 6.6, 0.3, 0, 0x1a2233); for (let i = -5; i <= 5; i++) s.kutu(i * 2.6 + 1.3, 3, 0, 0.14, 6.6, 0.16, 0.03, 0x2b3a55); return s.bitir(); }), m: yerlestir(0, 0, z), p: 0.4 });
  const e = K.ag('ekran', () => sekil().kutu(0, 0, 0, 2.1, 1.25, 0.12, 0.05, 0x0c1119).bitir()); const R2 = [0x37c6b0, 0xe0503f, 0xf2b63a]; for (let i = -1; i <= 1; i++) { l.push({ a: e, m: yerlestir(i * 2.5, 2.35, z + 0.2), p: 0.5 }, { a: birim.levha(K), m: yerlestir(i * 2.5, 2.35, z + 0.27, 0, 0, 0, [0.96, 0.54, 1]), r: karis(0x0e2030, R2[i + 1], 0.24), i: 0.7, g: false }); for (let j = 0; j < 7; j++) { const h = 0.12 + 0.32 * Math.abs(Math.sin(K.t * (0.7 + j * 0.13) + i * 2 + j)); l.push({ a: birim.kutu(K), m: yerlestir(i * 2.5 - 0.75 + j * 0.25, 1.92 + h / 2, z + 0.3, 0, 0, 0, [0.14, h, 0.03]), r: R2[i + 1], i: 0.8, g: false }); } }
  return { gun: [-0.4, 1, 0.6], gunR: [1.15, 1.22, 1.4], ust: [0.36, 0.44, 0.6], alt: [0.16, 0.2, 0.28], zemin: 0x131a28, cuha: 0x123b47, cuhaP: 0.7, tabelaR: 0x2f6f8f, radar: true };
}
const evAgi = () => { const s = sekil().kutu(0, 0.9, 0, 1.9, 1.8, 1.4, 0.03, 0xf0dcb6).levha([[-1.15, 1.75], [1.15, 1.75], [0, 2.75]], -0.85, 1.7, 0xb14a32).kutu(0, 0.5, 0.72, 0.46, 0.98, 0.06, 0.02, 0x6b3f20).kutu(0.62, 2.35, -0.2, 0.26, 0.8, 0.26, 0.02, 0x8a5a44); return s.bitir(); };
const camAgi = () => sekil().kutu(-0.6, 1.05, 0.72, 0.38, 0.46, 0.05, 0.02, 0xffffff).kutu(0.6, 1.05, 0.72, 0.38, 0.46, 0.05, 0.02, 0xffffff).bitir();
const agacAgi = () => sekil().cubuk([0, 0, 0], [0, 0.9, 0], 0.12, 0x5b4335, 8).kure(0, 1.45, 0, 0.62, 0.7, 0.62, 0x3f8a4a, 10, 14).kure(0.35, 1.15, 0.2, 0.42, 0.42, 0.42, 0x4c9a55, 8, 12).kure(-0.36, 1.2, 0.1, 0.4, 0.4, 0.4, 0x377d42, 8, 12).bitir();
function koy(K, l, R, gece, Rx) {
  const g = K.y('gece', gece ? 1 : 0, 2.2); const z = -(R + 2.4); zemin(K, l, karis(0x7fae58, 0x26395a, g), 0.05); hali(K, l, [Rx + 0.85, R + 0.85], karis(0x9a8f7e, 0x3c4562, g), karis(0xc9bda6, 0x55608a, g));
  const ev = K.ag('ev', evAgi); const cam = K.ag('cam', camAgi); const y = Math.max(1, (Rx + 1) / 3); for (const [x, dz, ry, o] of [[-4.6, 0.7, 0.5, 1.05], [-1.9, -0.6, 0.16, 1.2], [1.2, -0.8, -0.1, 1.1], [4, 0.5, -0.45, 1.15], [7, -0.4, -0.6, 1.2], [-7.6, -0.3, 0.6, 1.2]]) { const M = yerlestir(x * y, 0, z + dz, 0, ry, 0, o); l.push({ a: ev, m: M, r: karis(0xffffff, 0x5f6fa8, g), p: 0.1 }, { a: cam, m: M, r: karis(0x7fb4d6, 0xffc861, g), i: g * 0.9, p: 0.6 }); }
  const ag = K.ag('agac', agacAgi); for (const [x, dz, o] of [[-3.2, 0.9, 1], [2.65, 0.6, 0.9], [5.4, 1.5, 1.1], [-6, 1.6, 1.15]]) l.push({ a: ag, m: yerlestir(x * y, 0, z + dz, 0, x, 0, o), r: karis(0xffffff, 0x5a6ca0, g), p: 0.08 });
  const gok = -(R + 9); l.push({ a: K.ag('ay', () => sekil().kure(0, 0, 0, 1, 1, 1, 0xf8e9b4, 18, 26).kure(0.35, 0.3, 0.86, 0.22, 0.22, 0.1, 0xdcc27a, 8, 12).kure(-0.4, -0.1, 0.88, 0.16, 0.16, 0.08, 0xdcc27a, 8, 12).kure(0.1, -0.45, 0.86, 0.13, 0.13, 0.08, 0xdcc27a, 8, 12).bitir()), m: yerlestir(1.9 * y, 3.5 - (1 - g) * 9, gok, 0, 0, 0, 1.15), i: 0.6, g: false });
  if (g > 0.05) for (let i = 0; i < 40; i++) l.push({ a: birim.kure(K), m: yerlestir((((i * 137) % 100) / 50 - 1) * 14, 2.6 + ((i * 61) % 50) / 9, gok - 1, 0, 0, 0, (0.03 + 0.025 * Math.abs(Math.sin(K.t * 1.4 + i))) * g), r: 0xfff6d0, i: 1, g: false });
  return { gun: [-0.55 + g * 0.9, 1, 0.5], gunR: [1.7 - g * 1.2, 1.56 - g * 0.98, 1.3 - g * 0.45], ust: [0.55 - g * 0.3, 0.6 - g * 0.29, 0.7 - g * 0.2], alt: [0.34 - g * 0.2, 0.32 - g * 0.15, 0.24 + g * 0.02], zemin: karis(0x8ccbe8, 0x141c3a, g), cuha: karis(0x8a5a2c, 0x4a4a6a, g), tabelaR: 0x6b3f20, gece: g };
}
/** Mekânı l'ye ekler, ışık ve renklerini döner. */
export function mekan(K, l, ad, R, gece, Rx = R) { return ad === 'koy' ? koy(K, l, R, gece, Rx) : ad === 'ajan' ? us(K, l, R, Rx) : garaj(K, l, R, Rx); }
/** Garajın beton zemini ve üstünde halı; rx, rz halının yarı ölçüleri. */
export function garajZemini(K, l, rx, rz) { zemin(K, l, 0x8d8377); hali(K, l, [rx, rz], 0xb5482f, 0xd9643f); }
/** Parti sahnelerinin arkası: tuğla duvarda kepenk, ampuller, iki yanda kanepe ve berjer. z: duvarın yeri, yan: oyun alanının yarı eni, y: eşyaların bastığı yükseklik. */
export function garajDuvari(K, l, z, yan, y = 0) {
  l.push({ a: K.ag('gduvar', () => {
    const s = sekil().kutu(0, 6, -0.25, 40, 16, 0.3, 0, 0x9c5038); for (let i = 0; i < 11; i++) s.kutu(0, 0.38 + i * 0.76, 0, 8.6, 0.7, 0.16, 0.06, i % 2 ? 0xd2c8b4 : 0xe3dac8); for (const x of [-1, 1]) s.kutu(x * 4.55, 4.2, 0.05, 0.4, 8.6, 0.34, 0.05, 0x3f4a56); s.kutu(0, 8.55, 0.08, 9.6, 0.46, 0.4, 0.06, 0x3f4a56);
    for (let r = 0; r < 26; r++) for (const x of [-1, 1]) for (let i = 0; i < 7; i++) if ((r * 7 + i * 5 + (x > 0 ? 3 : 0)) % 6 === 0) s.kutu(x * (5.3 + i * 1.1 + (r % 2) * 0.5), 0.3 + r * 0.42, -0.08, 0.92, 0.32, 0.05, 0, r % 3 ? 0xb4634a : 0x86402c);
    for (const [x, h, w, c] of [[-5.9, 4.6, 1.1, 0x245366], [5.9, 4.9, 1.2, 0x6b3f7a], [-6.1, 6.6, 0.9, 0x95463a], [6.2, 6.8, 0.9, 0x2f7f5a]]) s.kutu(x, h, -0.02, w + 0.2, w * 1.3 + 0.2, 0.1, 0.03, 0x472816).kutu(x, h, 0.05, w, w * 1.3, 0.03, 0, 0xfff3d6).kutu(x, h, 0.07, w * 0.8, w * 1.08, 0.03, 0, c).kure(x + 0.1, h + 0.14, 0.09, 0.2, 0.2, 0.03, 0xffab46, 6, 12); return s.bitir();
  }), m: yerlestir(0, 0, z), p: 0.25 });
  l.push({ a: K.ag('gkanepe', () => koltukAgi(2.2, 0x2f7f86, 0x3b969c, [0xf4b52a, 0xe8694a])), m: yerlestir(-yan - 0.6, y, z + 1.5, 0, 0.5, 0, 1.25), p: 0.08 }, { a: K.ag('gberjer', () => koltukAgi(1.15, 0xd98a2b, 0xe9a044, [0xfff3d6])), m: yerlestir(yan + 0.5, y, z + 1.5, 0, -0.5, 0, 1.3), p: 0.08 }, { a: K.ag('gpuf', () => puf()), m: yerlestir(yan + 0.2, y, z + 2.8, 0, 0, 0, 1.3), p: 0.15 });
  const n = 21; for (const [Y, d] of [[6.1, 0.55], [7.9, 0.4]]) for (let i = 0; i < n; i++) { const u = i / (n - 1); l.push({ a: birim.kure(K), m: yerlestir((u - 0.5) * 15, Y - Math.sin(((u * 4) % 1) * PI) * d, z + 0.5, 0, 0, 0, 0.11), r: [0xffd98a, 0xff9d7a, 0xa9e0c0][i % 3], i: 0.75 + 0.25 * Math.sin(K.t * 2 + i), g: false }); }
}
/** Dalgalı kadife perde; tepede kıvrımlı saçak. */
export function perde(K, l, z, renk, en = 16, boy = 8) {
  l.push({ a: K.ag('perde', () => sekil().yuzey(120, 1, (u, w) => [(u - 0.5) * 16, w * 8, 0.2 * Math.sin(u * 95) + 0.06 * Math.sin(u * 41)], 0xffffff).bitir()), m: yerlestir(0, 0, z, 0, 0, 0, [en / 16, boy / 8, 1]), r: renk, p: 0.35 });
}
/** Tahta sahne zemini ve ön kenarındaki ışıklar. */
export function sahneZemini(K, l, onZ, renk = 0xb67a44) {
  l.push({ a: K.ag('tahta', () => { const s = sekil(); for (let i = -11; i <= 11; i++) s.kutu(i * 0.8, -0.25, -5, 0.785, 0.5, 12, 0.02, i % 2 ? 0xffffff : 0xeadbc8); return s.bitir(); }), m: yerlestir(0, 0, onZ - 1), r: renk, p: 0.45 });
  for (let i = -4; i <= 4; i++) l.push({ a: birim.kure(K), m: yerlestir(i * 0.72, 0.02, onZ - 0.12, 0, 0, 0, 0.09), r: 0xffe2a0, i: 0.8 + 0.2 * Math.sin(K.t * 3 + i), g: false });
}
export const SALON_ISIK = { gun: [-0.35, 0.8, 1], gunR: [1.55, 1.42, 1.22], ust: [0.5, 0.48, 0.5], alt: [0.34, 0.24, 0.22] };
