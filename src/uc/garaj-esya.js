// Garaj 3B — buluşma mekânımızın eşyaları: koltuklar, çay, oyunlar, ışıklar. Bütün sahneler buradan alır.
import { sekil, cember } from './sekil.js';
import { yerlestir } from './matris.js';

const PI = Math.PI; const IKI = PI * 2; const TURKUAZ = 0x2f7f86; const KIREMIT = 0xd9643f; const HARDAL = 0xf4b52a; const KREM = 0xfff3d6; const AHSAP = 0x9a5a2a; const KOYU = 0x2a2f38; const CAY = 0xb8421c; const KOLLUK = 0x2f2622; const KADIFE = 0x9a5c32;
const yatir = yerlestir(0, 0, 0, PI / 2); // y eksenli tornayı +z'ye baktırır
/** Beş köşeli yıldız; levha yalnız dışbükey çizildiği için beş uçurtmadan kurulur. */
const yildiz = (s, x, y, z, r, kalin, c) => { const k = (a, q) => [x + Math.cos(a) * q, y + Math.sin(a) * q]; for (let i = 0; i < 5; i++) { const a = PI / 2 + (i / 5) * IKI; s.levha([[x, y], k(a - PI / 5, r * 0.42), k(a, r), k(a + PI / 5, r * 0.42)], z, kalin, c); } return s; };
const olcekli = (v, M) => sekil().ekle(v, M).bitir();

/** Kanepe ya da berjer: en oturma genişliği; yastıklar serbest durur. */
export function koltukAgi(en, govde, oturak, yastik) {
  const n = en > 3.2 ? Math.round(en / 1.16) : en > 2 ? 2 : 1; const s = sekil().kutu(0, 0.27, 0, en + 0.3, 0.28, 1, 0.07, govde).kutu(0, 0.74, -0.4, en + 0.3, 0.92, 0.26, 0.11, govde); for (const x of [-1, 1]) { s.kutu(x * (en / 2 + 0.17), 0.5, 0.02, 0.3, 0.6, 1.04, 0.12, govde); for (const y of [-0.38, 0.38]) s.kutu(x * (en / 2 + 0.1), 0.06, y, 0.1, 0.14, 0.1, 0.02, 0x6b3f20); }
  for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (en / n); s.kutu(x, 0.49, 0.1, en / n - 0.03, 0.2, 0.84, 0.08, oturak).kutu(x, 0.88, -0.24, en / n - 0.05, 0.6, 0.2, 0.09, oturak); }
  yastik.forEach((r, i) => s.ekle(sekil().kutu(0, 0, 0, 0.46, 0.46, 0.16, 0.08, r).bitir(), yerlestir(n > 1 ? (i ? 1 : -1) * (en / 2 - 0.3) : 0, 0.82, 0, -0.25, 0, i ? -0.2 : 0.2))); return s.bitir();
}
/** Çay köşesi: ahşap konsol, demlik, ince belli bardaklar, kutu oyunları ve hoparlör. */
export function cayKosesi() {
  const s = sekil().kutu(0, 0.78, 0, 1.5, 0.09, 0.66, 0.03, AHSAP).kutu(0, 0.3, 0, 1.34, 0.07, 0.56, 0.02, AHSAP); for (const x of [-0.66, 0.66]) for (const y of [-0.24, 0.24]) s.kutu(x, 0.38, y, 0.08, 0.76, 0.08, 0.02, 0x7a431f);
  s.torna([[0, 0], [0.2, 0], [0.23, 0.1], [0.2, 0.24], [0.13, 0.28], [0.15, 0.31], [0.16, 0.42], [0.1, 0.5], [0, 0.52]], 0xdde1e6, 24, -0.4, 0.825, 0).kure(-0.4, 1.37, 0, 0.035, 0.035, 0.035, 0x22252a, 8, 10).cubuk([-0.24, 1.18, 0], [-0.06, 1.3, 0], 0.03, 0xdde1e6, 8);
  for (const x of [0.02, 0.24]) s.torna([[0, 0], [0.12, 0], [0.12, 0.012], [0, 0.012]], 0xffffff, 20, x, 0.825, 0.16).torna([[0, 0], [0.05, 0], [0.055, 0.03], [0.038, 0.08], [0.06, 0.15], [0, 0.15]], CAY, 16, x, 0.838, 0.16);
  return s.kutu(0.52, 1.1, -0.06, 0.34, 0.55, 0.3, 0.04, KOYU).kure(0.52, 1.0, 0.09, 0.11, 0.11, 0.03, 0x8b95a1, 10, 18).kure(0.52, 1.24, 0.09, 0.06, 0.06, 0.03, 0x8b95a1, 8, 14).kutu(-0.3, 0.42, 0, 0.5, 0.16, 0.4, 0.02, 0xc9372c).kutu(-0.28, 0.55, 0, 0.44, 0.1, 0.36, 0.02, 0x2f7fd6).kutu(0.35, 0.42, 0, 0.4, 0.16, 0.36, 0.02, HARDAL).bitir();
}

/** İnce belli çay bardağı, tabağı ve kaşığı; o: büyüklük. Taban y = 0. */
export function cayBardagi(o = 1) {
  const s = sekil().torna([[0, 0.02], [0.2, 0], [0.36, 0.05], [0.37, 0.07], [0.2, 0.035], [0, 0.035]], [0xffffff, 0xffffff, 0xd8302f, 0xffffff, 0xffffff], 32)
    .torna([[0, 0.04], [0.15, 0.04], [0.175, 0.1], [0.165, 0.18], [0.115, 0.3], [0.125, 0.4], [0.185, 0.56]], [CAY, 0xc9502a, CAY, 0xa83a18, CAY, 0xc9502a], 28).torna([[0.185, 0.56], [0.205, 0.64], [0.19, 0.64], [0.175, 0.56]], 0xf3e7dc, 28).torna([[0.18, 0.555], [0, 0.555]], 0xd8642c, 28);
  return olcekli(s.cubuk([0.24, 0.075, 0.18], [0.02, 0.085, 0.31], 0.014, 0xd7dde2, 6).kure(0.0, 0.085, 0.32, 0.045, 0.014, 0.03, 0xd7dde2, 6, 10).bitir(), yerlestir(0, 0, 0, 0, 0, 0, o));
}
const seker = () => sekil().kutu(-0.14, 0.16, 0.02, 0.32, 0.32, 0.32, 0.035, 0xffffff).ekle(sekil().kutu(0, 0, 0, 0.3, 0.3, 0.3, 0.035, 0xf6efe2).bitir(), yerlestir(0.22, 0.15, 0.12, 0, 0.6)).ekle(sekil().kutu(0, 0, 0, 0.3, 0.3, 0.3, 0.035, 0xfffaf0).bitir(), yerlestir(0.02, 0.47, 0.04, 0, 0.35)).bitir();
function cekirdek() {
  const s = sekil().torna([[0, 0], [0.18, 0], [0.2, 0.05], [0.38, 0.26], [0.42, 0.3], [0.38, 0.31], [0.32, 0.24], [0, 0.22]], [TURKUAZ, TURKUAZ, 0x3b969c, KREM, KREM, 0x246870, 0x246870], 32);
  for (let i = 0; i < 26; i++) { const a = i * 2.4; const r = 0.3 * Math.sqrt(i / 26); s.ekle(sekil().kure(0, 0, 0, 0.075, 0.03, 0.042, i % 3 ? 0x3a332e : 0xd8cdb8, 4, 7).bitir(), yerlestir(Math.cos(a) * r, 0.29 + 0.1 * (1 - r / 0.3), Math.sin(a) * r, 0.3 * Math.sin(i), a * 1.7, 0.4 * Math.cos(i * 2))); } return s.bitir();
}
const kalp = (s, x, y, z, o, c) => { for (const k of [-1, 1]) s.kure(x + k * 0.45 * o, y, z - 0.25 * o, 0.52 * o, 0.012, 0.52 * o, c, 5, 12); return s.ekle(sekil().levha([[-0.92 * o, 0.05 * o], [0, -1.1 * o], [0.92 * o, 0.05 * o], [0, 0.35 * o]], 0, 0.022, c).bitir(), yerlestir(x, y, z, -PI / 2)); };
function deste() {
  const s = sekil(); for (let i = 0; i < 7; i++) s.ekle(sekil().kutu(0, 0, 0, 0.46, 0.026, 0.64, 0.008, i % 2 ? 0xffffff : 0xe6dfd0).bitir(), yerlestir(-0.12 + 0.008 * Math.sin(i * 2), 0.015 + i * 0.027, 0, 0, 0.02 * Math.sin(i * 3))); s.kutu(-0.12, 0.2, 0, 0.42, 0.012, 0.6, 0, 0xc9372c).kutu(-0.12, 0.208, 0, 0.3, 0.01, 0.48, 0, HARDAL);
  const k = sekil().kutu(0, 0, 0, 0.46, 0.022, 0.64, 0.008, 0xfffdf7); kalp(k, 0, 0.016, 0.02, 0.15, 0xd8302f); return s.ekle(k.bitir(), yerlestir(0.2, 0.24, 0.1, 0.02, -0.45, 0.12)).bitir();
}
function tavlaKutusu() {
  const s = sekil().kutu(0, 0.05, 0.1, 0.92, 0.1, 0.62, 0.025, 0x7a431f).kutu(0, 0.103, 0.1, 0.82, 0.012, 0.52, 0, 0x1f7a5a).kutu(0, 0.108, 0.1, 0.04, 0.02, 0.52, 0, 0x7a431f); const ucgen = sekil().levha([[-0.03, 0], [0.03, 0], [0, 0.2]], 0, 0.008, 0xffffff).bitir();
  for (let i = 0; i < 12; i++) { const x = (i % 6) * 0.062 + (i < 6 ? -0.375 : 0.065); for (const y of [1, -1]) s.ekle(ucgen, yerlestir(x, 0.112, 0.1 + y * 0.255, -PI / 2, 0, 0, [1, y, 1]), (i + (y > 0 ? 1 : 0)) % 2 ? 0xf4ead2 : KIREMIT); }
  for (let i = 0; i < 4; i++) s.silindir(-0.375, 0.115, 0.32 - i * 0.056, 0.027, 0.022, 0xfffaf0, 14).silindir(0.375, 0.115, 0.32 - i * 0.056, 0.027, 0.022, 0x22252a, 14); for (const [x, z, a] of [[0.17, 0.12, 0.4], [0.27, 0.07, -0.3]]) s.ekle(sekil().kutu(0, 0, 0, 0.07, 0.07, 0.07, 0.014, 0xffffff).kure(0, 0.036, 0, 0.013, 0.004, 0.013, 0xd8302f, 4, 8).bitir(), yerlestir(x, 0.15, z, 0, a));
  return s.ekle(sekil().kutu(0, 0.24, 0, 0.92, 0.44, 0.07, 0.025, 0x8a4f24).kutu(0, 0.24, 0.036, 0.6, 0.26, 0.01, 0, HARDAL).kutu(0, 0.24, 0.04, 0.54, 0.2, 0.012, 0, 0x7a431f).bitir(), yerlestir(0, 0.1, -0.24, -0.25)).bitir();
}
function hoparlor() {
  const s = sekil().kutu(0, 0.4, 0, 0.5, 0.78, 0.4, 0.05, 0x7a431f).kutu(0, 0.4, 0.19, 0.44, 0.72, 0.04, 0.02, KOYU); for (const [y, r] of [[0.27, 0.17], [0.6, 0.1]]) s.ekle(sekil().torna([[r, 0], [r, 0.03], [r * 0.86, 0.045], [r * 0.3, 0.005], [0, 0.04]], [0x9fb0bb, 0x9fb0bb, 0x4a5563, HARDAL], 26).bitir(), yerlestir(0, y, 0.205, PI / 2));
  for (const [x, r] of [[-0.14, 0xff6a4a], [0.14, 0x6fe0a8]]) s.kure(x, 0.44, 0.215, 0.018, 0.018, 0.012, r, 5, 8); for (const x of [-0.2, 0.2]) for (const z of [-0.14, 0.14]) s.silindir(x, 0, z, 0.03, 0.03, 0x1b1e24, 10); return s.bitir();
}
const abajur = () => sekil().torna([[0, 0], [0.2, 0], [0.19, 0.03], [0.03, 0.06], [0.026, 0.52], [0, 0.52]], AHSAP, 24).torna([[0.3, 0.44], [0.17, 0.82], [0, 0.82]], [[1, 0.8, 0.48, 0.55], [1, 0.86, 0.6, 0.3]], 32).torna([[0.302, 0.435], [0.292, 0.47]], KIREMIT, 32).torna([[0.18, 0.795], [0.172, 0.83]], KIREMIT, 32).cubuk([0.12, 0.44, 0.1], [0.12, 0.3, 0.1], 0.006, 0xd7dde2, 5).kure(0.12, 0.29, 0.1, 0.016, 0.016, 0.016, HARDAL, 5, 8).bitir();
/** Dilimli yer pufu; taban y = 0, yarıçap 0,42. */
export function puf(a = KIREMIT, b = HARDAL) {
  const s = sekil().yuzey(14, 60, (u, w) => { const t = w * IKI; const f = u * PI; const d = 1 + 0.045 * Math.abs(Math.cos(t * 5)) - 0.03; const r = 0.42 * Math.sin(f) ** 0.55 * d; return [Math.cos(t) * r, 0.23 - 0.23 * Math.sign(Math.cos(f)) * Math.abs(Math.cos(f)) ** 0.8, Math.sin(t) * r]; }, (u, w) => { const c = Math.floor(w * 10) % 2 ? a : b; return [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255]; }); return s.kure(0, 0.455, 0, 0.05, 0.025, 0.05, KREM, 6, 12).bitir();
}
const berjer = () => olcekli(koltukAgi(1.15, 0xd98a2b, 0xe9a044, [KREM]), yerlestir(0, 0, 0.02, 0, 0, 0, 0.55));
const kanepe = () => olcekli(koltukAgi(2.4, KOLLUK, KADIFE, [0x7d4824]), yerlestir(0, 0, 0.02, 0, 0, 0, [0.34, 0.5, 0.5]));
/** Döşenmiş garajın maketi: açık ön cephe, içeride kanepe, halı, abajur ve ampuller. */
export function garajMaketi() {
  const s = sekil().kutu(0, 0.025, 0, 0.94, 0.05, 0.74, 0.012, 0xb9a184).kutu(0, 0.36, -0.34, 0.94, 0.64, 0.05, 0.01, 0xa85a3c); for (const x of [-1, 1]) s.kutu(x * 0.445, 0.36, -0.02, 0.05, 0.64, 0.66, 0.01, 0xb9684a);
  s.levha([[-0.5, 0.67], [0.5, 0.67], [0, 0.88]], 0, 0.72, 0x3a4048).levha([[-0.38, 0.69], [0.38, 0.69], [0, 0.845]], 0.365, 0.012, HARDAL); for (let i = 0; i < 3; i++) s.kutu(0, 0.6 - i * 0.035, 0.3 - i * 0.012, 0.84, 0.03, 0.03, 0.006, i % 2 ? 0xd9d2c2 : 0xf2eadb);
  s.ekle(sekil().torna([[1, 0], [0.98, 0.03], [0, 0.03]], [0xb5482f, KIREMIT], 32).bitir(), yerlestir(0, 0.05, 0.08, 0, 0, 0, [0.34, 0.5, 0.22])).ekle(koltukAgi(3, KOLLUK, KADIFE, [0x7d4824]), yerlestir(-0.04, 0.05, -0.19, 0, 0, 0, 0.19)).ekle(abajur(), yerlestir(0.34, 0.05, -0.2, 0, 0, 0, 0.5)).silindir(0, 0.06, 0.1, 0.09, 0.05, AHSAP, 20).kure(0, 0.13, 0.1, 0.02, 0.03, 0.02, CAY, 6, 8);
  for (let i = 0; i < 9; i++) s.kure(-0.36 + i * 0.09, 0.57 - Math.sin(((i / 8) * 2 % 1) * PI) * 0.05, -0.29, 0.014, 0.014, 0.014, [1, i % 2 ? 0.86 : 0.6, 0.45, 1], 5, 8); return s.bitir();
}
/** Garajı Döşe oyununun parçaları: küçükten büyüğe. */
export const DOSEME_MODEL = [seker, () => cayBardagi(1.22), cekirdek, deste, tavlaKutusu, hoparlor, abajur, puf, berjer, kanepe, garajMaketi];

// Yuvarlaklar: yüzü +z'ye bakar, yarıçap 1.
const doner = (profil, r, n = 44) => sekil().ekle(sekil().torna(profil, r, n).bitir(), yatir);
const ayYuzu = (s, n, r, z, f) => { for (let i = 0; i < n; i++) { const a = (i / n) * IKI; f(s, Math.cos(a) * r, Math.sin(a) * r, z, a, i); } return s; };
const misket = () => { const s = sekil().kure(0, 0, 0, 1, 1, 1, 0x7fd0dc, 20, 30); for (const [d, c] of [[0, 0xf4efe0], [2.1, KIREMIT], [4.2, 0x1f5f8c]]) s.yuzey(18, 5, (u, w) => { const a = d + (u - 0.5) * 3.4 + (w - 0.5) * 0.55; const h = (u - 0.5) * 1.7; const r = 1.012 * Math.sqrt(Math.max(0, 1 - h * h)); return [Math.cos(a) * r, h * 1.01, Math.sin(a) * r]; }, c); return s.bitir(); };
/** Tırtıklı gazoz kapağı; ön yüzünde yıldız. Hem yuvarlak hem toplanan ödül. */
export function gazozKapagi(c = 0xffc531, y = 0xd8302f) {
  const s = sekil().yuzey(12, 84, (u, w) => { const t = w * IKI; const d = Math.max(0, (u - 0.72) / 0.28); const r = Math.min(1, u * 1.08) * (0.95 + d * 0.05 * Math.cos(t * 21)); return [Math.cos(t) * r, Math.sin(t) * r, 0.3 - d * d * 0.5 - u * u * 0.04]; }, c).ekle(sekil().torna([[0.93, -0.2], [0, -0.2]], 0xb9c0c6, 30).bitir(), yatir);
  return yildiz(s.ekle(sekil().torna([[0.72, 0], [0.7, 0.03], [0.64, 0.03]], 0xfffaf0, 40).bitir(), yerlestir(0, 0, 0.255, PI / 2)), 0, 0, 0.3, 0.56, 0.06, y).bitir();
}
const kurabiye = () => { const s = sekil().yuzey(12, 40, (u, w) => { const t = w * IKI; const r = Math.sin(u * PI) ** 0.6 * (0.985 + 0.015 * Math.sin(t * 7)); return [Math.cos(t) * r, Math.sin(t) * r, 0.3 * Math.cos(u * PI) + (u < 0.5 ? 0.03 * Math.sin(t * 5 + u * 20) * Math.sin(u * PI) : 0)]; }, 0xd99a50); for (let i = 0; i < 13; i++) { const a = i * 2.4; const r = 0.8 * Math.sqrt((i + 0.5) / 13); s.kure(Math.cos(a) * r, Math.sin(a) * r, 0.28 - r * r * 0.12, 0.12, 0.1, 0.09, i % 4 ? 0x4a2a1a : 0x7a4526, 6, 9); } return s.bitir(); };
const tabak = () => { const s = doner([[0, -0.1], [0.5, -0.14], [0.98, 0.1], [1, 0.16], [0.95, 0.18], [0.84, 0.12], [0.74, 0.08], [0.56, 0], [0.5, 0.05], [0, 0.05]], [0xf4ead8, 0xf4ead8, 0xffffff, 0xd8302f, 0xffffff, 0xd8302f, 0xffffff, 0xf0e4d0, 0xffffff]); return ayYuzu(s, 12, 0.66, 0.07, (q, x, y, z, a, i) => q.kure(x, y, z, 0.05, 0.05, 0.03, i % 2 ? HARDAL : 0x2f7fb8, 6, 10)).bitir(); };
const saat = () => { const s = doner([[0, -0.2], [0.95, -0.2], [1, -0.12], [1, 0.16], [0.95, 0.24], [0.87, 0.22], [0.85, 0.12], [0, 0.12]], [AHSAP, AHSAP, 0xb87038, 0xc98048, AHSAP, 0x7a431f, KREM]); ayYuzu(s, 12, 0.72, 0.13, (q, x, y, z, a, i) => q.ekle(sekil().kutu(0, 0, 0, i % 3 ? 0.08 : 0.16, i % 3 ? 0.03 : 0.06, 0.03, 0, 0x2a2320).bitir(), yerlestir(x, y, z, 0, 0, a))); for (const [u, a, k] of [[0.42, 2.5, 0.075], [0.62, 0.5, 0.05]]) s.ekle(sekil().kutu(u / 2, 0, 0, u, k, 0.03, 0.01, 0x2a2320).bitir(), yerlestir(0, 0, 0.17, 0, 0, a)); return s.kure(0, 0, 0.18, 0.08, 0.08, 0.05, 0xd8302f, 6, 12).bitir(); };
const plak = () => { const p = [[0, -0.05], [0.985, -0.05], [1, 0], [0.985, 0.05]]; const r = [0x1b1c22, 0x1b1c22, 0x1b1c22]; for (let i = 0; i < 9; i++) { const q = 0.94 - i * 0.055; p.push([q, 0.06], [q - 0.028, 0.045]); r.push(0x3b3d48, 0x17181d); } p.push([0.38, 0.07], [0.09, 0.07], [0.08, 0.02], [0, 0.02]); r.push(KIREMIT, KIREMIT, 0x17181d, 0x17181d); const s = doner(p, r); s.halka(cember(30, 0.3), cember(30, 0.26), 0.075, 0.012, KREM).kutu(0, 0.17, 0.078, 0.26, 0.04, 0.012, 0, KREM); for (const a of [0.9, 4.0]) s.ekle(sekil().kutu(0.67, 0, 0, 0.5, 0.05, 0.004, 0, 0x5b5e6c).bitir(), yerlestir(0, 0, 0.062, 0, 0, a)); return s.bitir(); };
const basketTopu = () => { const s = sekil().kure(0, 0, 0, 0.99, 0.99, 0.99, 0xe07b2c, 22, 34); const C = 0x3a2016; for (const M of [yerlestir(0, 0, 0), yerlestir(0, 0, 0, PI / 2), yerlestir(0, 0, 0, 0, PI / 2)]) s.ekle(sekil().simit(0, 0, 0, 0.985, 0.022, C).bitir(), M); for (const y of [-1, 1]) s.ekle(sekil().simit(0, 0, 0, 0.8, 0.022, C).bitir(), yerlestir(y * 0.58, 0, 0, 0, PI / 2)); return s.bitir(); };
const dilimli = (a, b, dugme, kal, n) => { const s = sekil().yuzey(18, n * 8, (u, w) => { const t = w * IKI; const d = Math.abs(Math.sin((t * n) / 2)); const r = Math.sin(u * PI) ** 0.42 * (0.95 + 0.05 * d); const z = Math.cos(u * PI); const cukur = u < 0.5 ? 0.35 * Math.exp(-((r / 0.22) ** 2)) : 0; return [Math.cos(t) * r, Math.sin(t) * r, kal * (Math.sign(z) * Math.abs(z) ** 0.7 * (0.8 + 0.2 * d) - cukur)]; }, (u, w) => { const c = Math.floor(w * n) % 2 ? a : b; return [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255]; }); return s.kure(0, 0, kal * 0.62, 0.13, 0.13, 0.07, dugme, 8, 14).bitir(); };
const yuvarlakYastik = () => dilimli(0x7a4f9e, 0x8d62b0, HARDAL, 0.42, 16);
/** Puf: yüzü +z'ye bakar, yarıçap 1; kal yarı kalınlık. */
export const pufTeker = (kal = 0.5) => dilimli(KIREMIT, HARDAL, KREM, kal, 12);
const hali = () => { const s = doner([[0, -0.08], [0.94, -0.08], [0.95, 0.06], [0.82, 0.1], [0.68, 0.1], [0.5, 0.1], [0.32, 0.1], [0.14, 0.1], [0, 0.1]], [TURKUAZ, TURKUAZ, 0xb5482f, HARDAL, TURKUAZ, KREM, KIREMIT, HARDAL], 56); ayYuzu(s, 48, 0.965, 0, (q, x, y, z, a) => q.ekle(sekil().kutu(0, 0, 0, 0.07, 0.05, 0.08, 0, KREM).bitir(), yerlestir(x, y, z, 0, 0, a))); return ayYuzu(s, 14, 0.6, 0.105, (q, x, y, z, a, i) => q.ekle(sekil().levha([[-0.08, 0], [0, -0.06], [0.08, 0], [0, 0.06]], 0, 0.02, i % 2 ? KREM : 0xb5482f).bitir(), yerlestir(x, y, z, 0, 0, a))).bitir(); };
/** Koliye Düşür oyununun yuvarlakları: küçükten büyüğe. */
export const YUVARLAK_MODEL = [misket, gazozKapagi, kurabiye, tabak, saat, plak, basketTopu, yuvarlakYastik, () => pufTeker(0.5), hali];

/** Üst üste konan minder; eni 2, boyu 1 (y −0,5…0,5). */
export const minder = (r) => sekil().kutu(0, 0, 0, 2, 0.98, 2, 0.42, r).ekle(sekil().kutu(0, 0, 0, 2.02, 0.1, 2.02, 0.05, KREM).bitir(), yerlestir(0, 0, 0)).kure(0, 0.48, 0, 0.12, 0.06, 0.12, KREM, 6, 10).bitir();
/** Tavandan sarkan hasır lamba; ağzı y = 0'da, tepesi 1,1'de, yarıçap 1. */
export function sarkit() {
  const p = [[1, 0], [0.98, 0.14], [0.86, 0.42], [0.6, 0.7], [0.3, 0.88], [0.14, 0.94], [0.14, 1.1], [0, 1.1]]; const s = sekil().torna(p, [[1, 0.72, 0.36, 0.5], [0.96, 0.62, 0.3, 0.32], [0.9, 0.55, 0.26, 0.22], 0xb87038, 0x9a5a2a, KOYU, KOYU], 36).torna([[0, 0.02], [0.94, 0.02]], [1, 0.86, 0.55, 0.9], 30).kure(0, 0.02, 0, 0.32, 0.26, 0.32, [1, 0.95, 0.75, 1], 10, 16);
  for (const [r, y] of [[0.995, 0.08], [0.89, 0.38], [0.64, 0.67]]) s.ekle(sekil().simit(0, 0, 0, r, 0.03, 0x7a431f).bitir(), yerlestir(0, y, 0, PI / 2)); return s.bitir();
}
/** Yan yana dizilen salon duvarı: 12 birim en; duvar z = 0, eşyalar önünde, zemin y = 0. Uçan Kafa ve Yastık Sapanı kullanır. */
export function salonParcasi({ zemin = true } = {}) {
  const s = sekil().kutu(6, 3.4, -0.1, 12, 6.8, 0.2, 0, 0x5d8b88).kutu(6, 0.62, 0.02, 12, 1.24, 0.06, 0, 0xb87a48).kutu(6, 1.27, 0.05, 12, 0.08, 0.12, 0.02, 0x8a5230).kutu(6, 0.08, 0.06, 12, 0.16, 0.1, 0.02, 0x7a431f); for (let i = 0; i < 20; i++) s.kutu(0.3 + i * 0.6, 0.66, 0.055, 0.035, 1.08, 0.02, 0, 0x99603a);
  if (zemin) s.kutu(6, -0.1, 1.4, 12, 0.2, 5, 0, 0x9a8a78).ekle(sekil().torna([[1, 0], [0.98, 0.02], [0.86, 0.02], [0.8, 0.021], [0, 0.021]], [0xb5482f, KREM, 0xb5482f, KIREMIT], 48).bitir(), yerlestir(2.7, 0, 1.7, 0, 0, 0, [2.5, 1, 1.5]));
  // garaj kapısı: seksiyonlar, kulp ve üst ray
  for (let i = 0; i < 6; i++) s.kutu(9.1, 0.36 + i * 0.7, 0.1, 4.4, 0.64, 0.1, 0.05, i % 2 ? 0xd9d2c2 : 0xe9e2d3); s.kutu(9.1, 1.0, 0.18, 0.6, 0.09, 0.07, 0.03, 0x4a4f57).kutu(9.1, 4.36, 0.12, 4.9, 0.24, 0.2, 0.04, 0x4a5563); for (const x of [6.78, 11.42]) s.kutu(x, 2.2, 0.12, 0.22, 4.4, 0.2, 0.04, 0x4a5563);
  s.ekle(koltukAgi(3, KOLLUK, KADIFE, [0x7d4824]), yerlestir(2.7, 0, 0.72)).ekle(koltukAgi(1.15, 0xd98a2b, 0xe9a044, [KREM]), yerlestir(7.4, 0, 0.95, 0, -0.35)).ekle(cayKosesi(), yerlestir(10.6, 0, 0.7)).ekle(abajur(), yerlestir(5.4, 0, 0.6, 0, 0, 0, [1.5, 2.9, 1.5])).ekle(puf(), yerlestir(9.0, 0, 1.1, 0, 0, 0, 1.25));
  // duvardaki televizyon, raf ve çerçeveler
  s.kutu(2.7, 2.78, 0.08, 2.5, 1.44, 0.14, 0.04, 0x17161c).kutu(2.7, 2.78, 0.155, 2.34, 1.28, 0.02, 0, [0.16, 0.55, 0.34, 0.45]).kutu(2.7, 2.78, 0.17, 0.02, 1.28, 0.01, 0, [1, 1, 1, 0.5]).simit(2.7, 2.78, 0.17, 0.24, 0.012, [1, 1, 1, 0.5]); for (const [x, y, c] of [[-0.6, 0.3, HARDAL], [-0.3, -0.25, HARDAL], [0.45, 0.2, 0xd8302f], [0.8, -0.3, 0xd8302f], [0.1, 0.05, 0xffffff]]) s.kure(2.7 + x, 2.78 + y, 0.18, 0.045, 0.06, 0.02, c, 5, 8);
  s.kutu(5.35, 3.5, 0.22, 1.7, 0.08, 0.4, 0.02, 0x7a431f); [[4.75, 0.5, 0xd8432f], [4.93, 0.42, HARDAL], [5.11, 0.54, 0x2f7fb8], [5.29, 0.46, KREM]].forEach(([x, h, c]) => s.kutu(x, 3.54 + h / 2, 0.24, 0.15, h, 0.3, 0.02, c)); s.torna([[0, 0], [0.16, 0], [0.2, 0.26], [0, 0.26]], 0xcc5e41, 16, 5.85, 3.54, 0.24); for (let i = 0; i < 7; i++) s.kure(5.85 + 0.17 * Math.sin(i * 2.4), 3.95 + 0.05 * (i % 3), 0.24 + 0.12 * Math.cos(i * 2.4), 0.12, 0.2, 0.08, i % 2 ? 0x4f9a55 : 0x3c7f49, 6, 8);
  for (const [x, y, w, h, c] of [[0.55, 2.9, 0.62, 0.86, 0x245366], [0.55, 3.95, 0.5, 0.5, 0x95463a], [5.35, 2.55, 0.8, 0.6, 0x6b3f7a]]) s.kutu(x, y, 0.05, w + 0.12, h + 0.12, 0.08, 0.02, 0x472816).kutu(x, y, 0.1, w, h, 0.02, 0, KREM).kutu(x, y, 0.115, w * 0.8, h * 0.8, 0.02, 0, c).kure(x + w * 0.1, y + h * 0.08, 0.125, 0.13, 0.13, 0.02, 0xffab46, 6, 12);
  let once = null; for (let i = 0; i <= 36; i++) { const p = [(i / 36) * 12, 5.15 - 0.42 * Math.sin(((i % 9) / 9) * PI), 0.42]; if (once) s.cubuk(once, p, 0.014, 0x352117, 4); if (i % 3 === 1) s.kure(p[0], p[1] - 0.08, p[2], 0.075, 0.095, 0.075, [1, i % 2 ? 0.86 : 0.62, 0.45, 1], 6, 9); once = p; } return s.bitir();
}
/** Sehpa ve halı: masa oyunlarının altına serilir. en, boy: sehpa ölçüsü; üst yüzü y = 0. */
export function sehpaAgi(en, boy) {
  const s = sekil(); const n = Math.max(4, Math.round(boy / 0.9)); for (let i = 0; i < n; i++) s.kutu(0, -0.11, -boy / 2 + (boy / n) * (i + 0.5), en, 0.22, boy / n - 0.025, 0.03, [0xa8683a, 0x9a5c30, 0xb0713f][i % 3]); return s.kutu(0, -0.3, 0, en - 0.3, 0.2, boy - 0.3, 0.02, 0x6b3f20).bitir();
}
