// Garaj 3B — önemli günlerin eşyaları: yılbaşı ağacı, kardan adam, hediye kutusu; düğün pastası, yüzükler, kalp, papyon. Tabanları y = 0'dadır.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';

const PI = Math.PI; const KAR = 0xf6fbff; const KIRMIZI = 0xd8302f; const ALTIN = 0xf6c433;
const KAT = [[0.24, 0.8, 0.66], [0.64, 0.66, 0.6], [1.02, 0.5, 0.56], [1.38, 0.33, 0.52]]; // [yükseklik, yarıçap, boy]
/** Karlı çam: dört kat, top süsler, saksı. Boyu 2 birim; yıldızı ve ışıkları ayrı çizilir. */
export function agac() {
  const s = sekil().torna([[0, 0], [0.24, 0], [0.3, 0.24], [0.26, 0.26], [0, 0.26]], [KIRMIZI, KIRMIZI, ALTIN, 0x4a2f20], 24).silindir(0, 0.2, 0, 0.08, 0.2, 0x6b4226, 12);
  for (const [k, [y, r, h]] of KAT.entries()) {
    s.torna([[0, 0.03], [r, 0], [r * 0.97, 0.045], [r * 0.62, h * 0.42], [r * 0.3, h * 0.78], [0, h]], [0x174f2c, KAR, 0x2c8a4a, 0x237a40, 0x1d6c38], 30, 0, y, 0);
    const n = 9 - k * 2; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + k; s.kure(Math.cos(a) * r * 0.99, y - 0.02, Math.sin(a) * r * 0.99, 0.052, 0.058, 0.052, [KIRMIZI, ALTIN, 0x3f8fe0][(i + k) % 3], 8, 12); }
  }
  return s.bitir();
}
/** Ağaçtaki ışıkların yeri, aşağıdan yukarı sarmal: [x, y, z] */
export const AGAC_ISIK = Array.from({ length: 22 }, (_, i) => { const u = i / 21; const a = u * PI * 7; const [y, r, h] = KAT[Math.min(3, Math.floor(u * 4))]; const v = (u * 4) % 1; const q = u === 1 ? 0.8 : v * 0.75; return [Math.cos(a) * r * (1.02 - q * 0.9), y + 0.07 + q * h * 0.72, Math.sin(a) * r * (1.02 - q * 0.9)]; });
export const AGAC_BOY = 1.94;
export const yildiz = () => sekil().levha(Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + (i / 10) * PI * 2; const r = i % 2 ? 0.075 : 0.18; return [Math.cos(a) * r, Math.sin(a) * r]; }), -0.03, 0.06, 0xffe27a).bitir();
/** Silindir şapkalı, atkılı kardan adam. Boyu 1,7 birim. */
export function kardanAdam() {
  const K = 0x22252a; const s = sekil().kure(0, 0.36, 0, 0.44, 0.38, 0.42, KAR, 18, 28).kure(0, 0.9, 0, 0.32, 0.29, 0.31, KAR, 16, 26).kure(0, 1.29, 0, 0.23, 0.22, 0.22, KAR, 14, 24);
  s.torna([[0, 0], [0.27, 0], [0.27, 0.035], [0.175, 0.04], [0.19, 0.28], [0, 0.28]], K, 26, 0, 1.44, 0).torna([[0.18, 0], [0.188, 0.07]], KIRMIZI, 26, 0, 1.485, 0).ekle(sekil().simit(0, 0, 0, 0.215, 0.062, KIRMIZI).bitir(), yerlestir(0, 1.11, 0, PI / 2)).kutu(0.17, 0.92, 0.26, 0.12, 0.36, 0.06, 0.03, KIRMIZI);
  s.cubuk([0, 1.29, 0.2], [0.03, 1.27, 0.4], 0.028, 0xf07b2c, 10); for (const x of [-0.08, 0.08]) s.kure(x, 1.36, 0.19, 0.026, 0.032, 0.02, K, 8, 10); for (let i = 0; i < 5; i++) { const a = PI * (1.22 + i * 0.14); s.kure(Math.cos(a) * 0.1, 1.265 + Math.sin(a) * 0.06, 0.208, 0.014, 0.014, 0.012, K, 5, 8); }
  for (const y of [0.8, 0.95]) s.kure(-0.02, y, 0.305, 0.03, 0.03, 0.02, K, 6, 10); for (const x of [-1, 1]) s.cubuk([x * 0.27, 0.95, 0], [x * 0.6, 1.2, 0.06], 0.02, 0x6b4226, 6).cubuk([x * 0.5, 1.12, 0.05], [x * 0.53, 1.3, 0.06], 0.014, 0x6b4226, 6); return s.bitir();
}
/** Kurdeleli hediye kutusu, kenarı 1 birim. */
export function hediye(r = KIRMIZI, k = ALTIN) {
  const s = sekil().kutu(0, 0.38, 0, 0.94, 0.76, 0.94, 0.03, r).kutu(0, 0.8, 0, 1.02, 0.18, 1.02, 0.03, r).kutu(0, 0.45, 0, 0.17, 0.9, 1.04, 0.01, k).kutu(0, 0.45, 0, 1.04, 0.9, 0.17, 0.01, k).kure(0, 0.96, 0, 0.09, 0.08, 0.09, k, 8, 12);
  for (const x of [-1, 1]) s.ekle(sekil().simit(0, 0, 0, 0.16, 0.05, k).bitir(), yerlestir(x * 0.19, 1.02, 0, 0, 0, x * 0.35, [1, 0.72, 1])); return s.bitir();
}
/** Üç katlı düğün pastası; tepesinde kalp. Boyu 1,5 birim. */
export function pasta() {
  const s = sekil().torna([[0, 0], [0.62, 0], [0.66, 0.05], [0, 0.06]], 0xe8c56b, 40); const kat = [[0.06, 0.54, 0.36], [0.42, 0.4, 0.32], [0.74, 0.26, 0.28]];
  for (const [i, [y, r, h]] of kat.entries()) { s.torna([[0, 0], [r, 0], [r, h - 0.04], [r - 0.04, h], [0, h]], i === 1 ? 0xf7c3d2 : 0xfffaf2, 40, 0, y, 0); const n = 16 - i * 4; for (let j = 0; j < n; j++) { const a = (j / n) * PI * 2; s.kure(Math.cos(a) * r, y + 0.035, Math.sin(a) * r, 0.05, 0.045, 0.05, i === 1 ? 0xfffaf2 : 0xf08fae, 6, 10); if (j % 2) s.kure(Math.cos(a) * (r - 0.05), y + h, Math.sin(a) * (r - 0.05), 0.035, 0.03, 0.035, 0xd9436b, 6, 8); } }
  return s.ekle(kalp(), yerlestir(0, 1.2, 0, 0, 0, 0, 0.17)).bitir();
}
/** Yarı boyu 1 birim olan kabartma kalp, önü +z'ye bakar. */
export function kalp() { const l = Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * PI * 2; return [-(Math.sin(a) ** 3), (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15]; }); return sekil().levha(l, -0.16, 0.32, 0xe0476f).bitir(); }
/** İç içe geçmiş iki alyans; birinin taşı var. Yarı eni 1 birim. */
export function alyans() {
  const s = sekil().ekle(sekil().simit(0, 0, 0, 0.52, 0.075, ALTIN).bitir(), yerlestir(-0.32, 0, 0, 0, 0.5)).ekle(sekil().simit(0, 0, 0, 0.52, 0.075, ALTIN).bitir(), yerlestir(0.32, 0, 0, 0, -0.5));
  return s.ekle(sekil().torna([[0, -0.16], [0.17, 0.04], [0.1, 0.12], [0, 0.12]], [0xbfe6ff, 0xffffff, 0xe6f6ff], 8).bitir(), yerlestir(0.32, 0.66, 0)).bitir();
}
export function papyon() { const s = sekil().kure(0, 0, 0.02, 0.045, 0.05, 0.04, 0x15171c, 8, 10); for (const x of [-1, 1]) s.levha(x > 0 ? [[0.02, -0.03], [0.2, -0.1], [0.2, 0.1], [0.02, 0.03]] : [[-0.02, 0.03], [-0.2, 0.1], [-0.2, -0.1], [-0.02, -0.03]], -0.02, 0.05, 0x22252a); return s.bitir(); }
/** Uçan balon ve ipi; boyanabilir. */
export const balon = () => sekil().kure(0, 0, 0, 0.3, 0.36, 0.3, 0xffffff, 14, 22).torna([[0.05, -0.42], [0.015, -0.35]], 0xffffff, 10).bitir();
