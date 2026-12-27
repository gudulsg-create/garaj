// Garaj 3B parti — oyuncu figürleri: modeller, renkler ve oturma düzenleri. Boy yaklaşık 1,5 birim, ayak y = 0, yüz +z'ye bakar.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';

const KOYU = 0x20232b; const AGIZ = 0x7c3226; const PI = Math.PI;
/** Gövde renkleri: yan yana gelenler birbirinden ayrılsın diye karışık sırada. */
export const GOVDE = [0xe5473a, 0x2f7fd6, 0xf4b52a, 0x2f9e64, 0x8a4fc4, 0xf07b2c, 0x21a3a8, 0xd9508c, 0x6f8f2f, 0x4a5bd0, 0xb8623a, 0x5fb4e8, 0xc23a5e, 0x3c7a72, 0x9a7be0, 0xd8a24a, 0x68707e];
const TEN = [0xf3c39a, 0xe2a878, 0xf7d2b0, 0xc98d5f]; const SAC = [0x2b2320, 0x4a2f20, 0x17191d, 0x7a5230];
export const tenRengi = (i) => TEN[(i * 3 + 1) % TEN.length];
export const sacRengi = (i) => SAC[(i * 5 + 2) % SAC.length];
export const sacTuru = (i) => ['kisa', 'sapka', 'dalga', 'bere'][(i * 7 + (i >> 2)) % 4];

/** Kafanın (merkez 0, yarıçap 0.37) üstünü saran kabuk: on, yan ve arka ne kadar aşağı ineceği (radyan). */
const kabuk = (s, r, on, arka, renk) => s.yuzey(9, 30, (u, w) => { const b = w * PI * 2; const z = Math.sin(b); const f = u * (on + (arka - on) * (0.5 - z * 0.5) ** 0.8); return [Math.sin(f) * Math.cos(b) * r, Math.cos(f) * r * 1.02, Math.sin(f) * z * r]; }, renk);

/** Bütün figür parçaları. Renklenecekler beyazdır; kafa parçalarının başlangıcı kafanın ortasıdır. */
export function figurParcalari() {
  const B = 0xffffff; const simitYatik = (R, r, c, y) => (s) => s.ekle(sekil().simit(0, 0, 0, R, r, c).bitir(), yerlestir(0, y, 0, PI / 2));
  const taki = (...f) => { const s = sekil(); for (const x of f) x(s); return s; };
  return {
    govde: sekil().torna([[0, 0], [0.4, 0], [0.43, 0.05], [0.41, 0.2], [0.33, 0.48], [0.24, 0.68], [0.12, 0.78], [0, 0.8]], B, 26).bitir(),
    dugme: sekil().kure(0, 0.24, 0.4, 0.032, 0.032, 0.02, B, 6, 8).kure(0, 0.4, 0.355, 0.032, 0.032, 0.02, B, 6, 8).ekle(sekil().simit(0, 0, 0, 0.215, 0.045, B).bitir(), yerlestir(0, 0.72, 0, PI / 2)).bitir(),
    kafa: sekil().kure(0, 0, 0, 0.37, 0.38, 0.36, B, 22, 30).kure(-0.37, -0.02, 0, 0.06, 0.09, 0.05, B, 8, 10).kure(0.37, -0.02, 0, 0.06, 0.09, 0.05, B, 8, 10).kure(0, -0.05, 0.36, 0.045, 0.045, 0.045, B, 8, 10).bitir(),
    goz: sekil().kure(-0.13, 0, 0.32, 0.045, 0.062, 0.03, KOYU, 8, 10).kure(0.13, 0, 0.32, 0.045, 0.062, 0.03, KOYU, 8, 10).kure(-0.115, 0.022, 0.347, 0.014, 0.018, 0.008, 0xffffff, 5, 6).kure(0.145, 0.022, 0.347, 0.014, 0.018, 0.008, 0xffffff, 5, 6).bitir(),
    gulus: (() => { const s = sekil(); let o = null; for (let i = 0; i <= 8; i++) { const a = PI * (1.2 + 0.6 * (i / 8)); const p = [Math.cos(a) * 0.14, -0.07 + Math.sin(a) * 0.1, 0.33 - Math.abs(i - 4) * 0.004]; if (o) s.cubuk(o, p, 0.014, AGIZ, 6); o = p; } return s.bitir(); })(),
    saskin: sekil().kure(0, -0.17, 0.315, 0.05, 0.062, 0.03, AGIZ, 8, 12).bitir(),
    el: sekil().kure(0, 0, 0, 0.095, 0.095, 0.095, B, 8, 12).bitir(),
    kisa: kabuk(sekil(), 0.4, 0.98, 1.95, B).bitir(),
    dalga: (() => { const s = kabuk(sekil(), 0.395, 0.8, 1.9, B); for (let i = 0; i < 7; i++) { const a = PI * (0.08 + (i / 6) * 0.84); s.kure(Math.cos(a) * 0.27, 0.25 + Math.sin(i * 2.1) * 0.02, Math.sin(a) * 0.19 + 0.04, 0.11, 0.1, 0.11, B, 8, 10); } return s.bitir(); })(),
    sapka: kabuk(sekil(), 0.41, 1.12, 1.45, B).yuzey(2, 16, (u, w) => { const a = PI * (0.12 + w * 0.76); const r = 0.36 + u * 0.27; return [Math.cos(a) * r * 0.86, 0.17 - u * 0.05, Math.sin(a) * r]; }, B).kure(0, 0.415, 0, 0.04, 0.03, 0.04, B, 6, 8).bitir(),
    bere: taki((s) => kabuk(s, 0.415, 1.12, 1.5, B), simitYatik(0.385, 0.055, B, 0.13), (s) => s.kure(0, 0.47, 0, 0.1, 0.1, 0.1, 0xf5efe0, 8, 12)).bitir(),
    fotr: taki((s) => s.torna([[0, 0], [0.6, 0], [0.62, 0.03], [0.4, 0.05], [0.37, 0.07], [0.33, 0.33], [0.24, 0.37], [0, 0.32]], 0x343b4a, 30, 0, 0.17, 0), (s) => s.torna([[0.385, 0], [0.39, 0.08], [0.36, 0.085]], 0xd8402f, 30, 0, 0.235, 0), (s) => s.kutu(-0.14, 0, 0.335, 0.22, 0.13, 0.06, 0.04, KOYU).kutu(0.14, 0, 0.335, 0.22, 0.13, 0.06, 0.04, KOYU)).bitir(),
    maske: taki((s) => kabuk(s, 0.415, 1.05, 1.6, 0x262b3c), (s) => s.yuzey(24, 4, (u, w) => { const a = (u - 0.5) * 4.2; const y = -0.075 + w * 0.17; return [Math.sin(a) * 0.392, y, Math.cos(a) * 0.38]; }, 0x15171f), (s) => s.kure(-0.13, 0.005, 0.375, 0.05, 0.042, 0.02, 0xffffff, 6, 10).kure(0.13, 0.005, 0.375, 0.05, 0.042, 0.02, 0xffffff, 6, 10).kure(-0.12, 0.005, 0.39, 0.02, 0.026, 0.012, KOYU, 6, 8).kure(0.14, 0.005, 0.39, 0.02, 0.026, 0.012, KOYU, 6, 8)).bitir(),
    tac: (() => { const s = sekil().torna([[0.25, 0], [0.27, 0], [0.28, 0.1], [0.25, 0.1]], 0xf6c433, 24, 0, 0.31, 0); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2 + 0.52; s.cubuk([Math.cos(a) * 0.265, 0.4, Math.sin(a) * 0.265], [Math.cos(a) * 0.29, 0.52, Math.sin(a) * 0.29], 0.035, 0xf6c433, 6).kure(Math.cos(a) * 0.292, 0.54, Math.sin(a) * 0.292, 0.042, 0.042, 0.042, i % 2 ? 0xd8402f : 0xffe27a, 6, 8); } return s.bitir(); })(),
    silindir: sekil().torna([[0, 0], [0.5, 0], [0.52, 0.03], [0.36, 0.05], [0.33, 0.07], [0.35, 0.46], [0.33, 0.49], [0, 0.49]], 0x1c1e24, 34, 0, 0.19, 0).torna([[0.34, 0], [0.352, 0.09]], 0xe9c46a, 34, 0, 0.25, 0).bitir(),
    noel: taki((s) => s.torna([[0.36, 0], [0.31, 0.16], [0.22, 0.34], [0.11, 0.5], [0, 0.56]], 0xd8302f, 28, 0, 0.17, 0), simitYatik(0.355, 0.075, 0xfbf7ee, 0.185), (s) => s.cubuk([0, 0.68, 0], [0.13, 0.7, 0.04], 0.05, 0xd8302f, 10).kure(0.19, 0.67, 0.05, 0.085, 0.085, 0.085, 0xfbf7ee, 10, 14)).bitir(),
    mezar: sekil().levha([[-0.32, 0], [0.32, 0], [0.32, 0.55], ...Array.from({ length: 11 }, (_, i) => [0.32 * Math.cos(((i + 1) / 12) * PI), 0.55 + 0.3 * Math.sin(((i + 1) / 12) * PI)]), [-0.32, 0.55]], -0.08, 0.16, 0xb4bcc4).kutu(0, 0.56, 0.09, 0.32, 0.05, 0.03, 0.01, 0x747e88).kutu(0, 0.44, 0.09, 0.22, 0.05, 0.03, 0.01, 0x747e88).kure(0, 0, 0.12, 0.48, 0.09, 0.32, 0x55703a, 8, 20).bitir(),
    tabure: sekil().torna([[0, 0], [0.42, 0], [0.42, 0.06], [0, 0.06]], B, 26).bitir(),
  };
}

/** Yuvarlak masa çevresi: 0. kişi önde ortada, sıra saat yönünde. → [{x, z, a}] */
export function halkaDuzeni(n, enAz = 2) {
  const r = Math.max(enAz, (n * 1.06) / (PI * 2)); return Array.from({ length: n }, (_, i) => { const a = PI / 2 + (i / n) * PI * 2; return { x: Math.cos(a) * r, z: Math.sin(a) * r, a, r }; });
}
/** Seyirciye dönük sıralar: en çok enCok kişi yan yana; arka sıra yükselir ve aralıklara denk gelir. */
export function siraDuzeni(n, enCok = 5, ara = 1.12) {
  const s = Math.max(1, Math.ceil(n / enCok)); const l = []; let i = 0;
  for (let k = 0; k < s; k++) { const adet = Math.ceil((n - i) / (s - k)); for (let j = 0; j < adet; j++, i++) l.push({ x: (j - (adet - 1) / 2) * ara, y: k * 0.62, z: -k * 0.95, sira: k }); }
  return l;
}
/** Verilen yarı genişlik ve yarı yüksekliğin sığdığı kamera uzaklığı. */
export function sigdir(yariEn, yariBoy, aci, oran) { const t = Math.tan(aci / 2); return Math.max(yariBoy / t, yariEn / (t * oran)); }
