// Garaj — Kaçak Puf'un 3B sahnesi: garajdan kaçan puf, gün batımında taş dükkânlı çarşı sokağında. Gökyüzü tuvalin arkasındaki düz resimdir (gokyuzu), 3B onun üstüne saydam çizilir.
import { SERIT, ENGEL, DUSME } from './kacak.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, diskModeli, silindirModeli, levhaModeli } from '../../uc/sekil.js';
import { yerlestir, uygula, arasi } from '../../uc/matris.js';
import { gazozKapagi, pufTeker, koltukAgi, puf, minder } from '../../uc/garaj-esya.js';
import { yuzDokusu, yaziDokusu } from '../../uc/ortak.js';
import { carp4, perspektif, bakis } from '../gece/motor.js';

const PI = Math.PI; const UFUK = 0xf0a878; const TAS = [0xe2c9a0, 0xd6b88a, 0xe9d5b3]; const R = 0.62; const BLOK = 12; const YOL = 24;
const ISIK = { gun: [-0.62, 0.62, 0.36], gunR: [2.5, 1.85, 1.25], ust: [0.5, 0.52, 0.72], alt: [0.4, 0.27, 0.24] };
const TABELA = ['ÇAY OCAĞI', 'KİTAPÇI', 'FIRIN', 'PLAKÇI', 'OYUNCAKÇI', 'ÇİÇEKÇİ', 'MANAV', 'BERBER', 'TATLICI', 'HALICI'];
const TABELA_RENK = [0x1f5f63, 0xb23a2c, 0x27395c, 0x3c6b3f, 0x7a3b5e]; const KEPENK = [0x4d7f86, 0xb5533c, 0x5c6a7a, 0xc79a3c]; const ARAC = [0xd9583b, 0x2f7f86, 0xe9e2d0, 0x3f5f9a];
const J = [1, 0.86, 0.5]; const FAR = [1, 0.22, 0.16];

function yolModeli() {
  const s = sekil().kutu(0, -0.1, 0, 7.1, 0.2, YOL, 0, 0x4a4650); for (const x of [-1, 1]) {
    for (let i = 0; i < 6; i++) s.kutu(x * SERIT / 2, 0.006, -YOL / 2 + 2 + i * 4, 0.12, 0.012, 1.7, 0, 0xe9d9b8);
    for (let i = 0; i < 12; i++) s.kutu(x * 3.62, 0.07, -YOL / 2 + 1 + i * 2, 0.24, 0.24, 1.94, 0, i % 2 ? 0xe8e0cd : 0xe0b23c);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) s.kutu(x * (4.28 + j * 1.06), 0.05, -YOL / 2 + 1 + i * 2, 1.02, 0.2, 1.95, 0, (i + j) % 2 ? 0xb9a184 : 0xad9375);
  }
  s.kutu(1.3, 0.004, 5, 0.7, 0.01, 0.7, 0, 0x34313a).kutu(1.3, 0.01, 5, 0.5, 0.01, 0.06, 0, 0x5b5762).kutu(1.3, 0.01, 5.14, 0.5, 0.01, 0.06, 0, 0x5b5762).kutu(-2.3, 0.004, -4, 1.5, 0.008, 2.2, 0, 0x413d47); return s.bitir();
}
/** Dükkân: önü +x'e bakar, eni z boyunca 11,4 m. t: çeşidi */
function dukkan(t) {
  const c = TAS[t % 3]; const s = sekil(); const kat = t % 2 ? 6.6 : 5; const E = 11.4; s.kutu(-2.5, kat / 2, 0, 5, kat, E, 0, c).kutu(-2.4, kat + 0.12, 0, 5.3, 0.26, E + 0.2, 0, 0xbf9d70);
  for (let y = 0.45; y < kat; y += 0.9) for (let i = 0; i < 6; i++) if ((i * 7 + Math.round(y * 10) + t * 3) % 4 === 0) s.kutu(0.01, y, -4.8 + i * 1.92, 0.05, 0.42, 0.95, 0, TAS[(t + 1 + (i % 2)) % 3]);
  for (const [k, z] of [-2.85, 2.85].entries()) {
    const acik = (t + k) % 3 === 0; const kr = KEPENK[(t * 2 + k) % 4]; s.kutu(0.04, 1.5, z, 0.1, 3, 4.5, 0, acik ? 0x2a2026 : 0x3a2f33);
    if (acik) { s.kutu(0.08, 1.35, z, 0.04, 2.6, 4.1, 0, [0.96, 0.66, 0.32, 0.55]).kutu(0.13, 0.42, z - 1, 0.1, 0.8, 1.5, 0, 0x4a2f28).kutu(0.13, 1.5, z + 1.1, 0.1, 0.1, 1.5, 0, 0x5a3a2c).kutu(0.13, 1.68, z + 0.8, 0.1, 0.26, 0.3, 0, 0x8a3a2c).kutu(0.13, 1.65, z + 1.35, 0.1, 0.2, 0.34, 0, 0x2f6f72).kutu(0.2, 2.85, z, 0.24, 0.34, 4.3, 0.06, kr); } else for (let i = 0; i < 9; i++) s.kutu(0.12, 0.2 + i * 0.32, z, 0.1, 0.27, 4.2, 0, kr);
    s.ekle(sekil().kutu(0, 0, 0, 1.35, 0.07, 4.7, 0, kr).bitir(), yerlestir(0.62, 3.12, z, 0, 0, -0.32)); for (let i = 0; i < 6; i++) if (i % 2) s.ekle(sekil().kutu(0, 0.03, 0, 1.36, 0.05, 0.78, 0, 0xf1e6cf).bitir(), yerlestir(0.62, 3.12, z - 1.96 + i * 0.784, 0, 0, -0.32));
  }
  if (t % 2) for (let i = 0; i < 4; i++) { const z = -4.2 + i * 2.8; s.kutu(0.04, 5.35, z, 0.1, 1.3, 1.1, 0, 0x5a4436).kutu(0.09, 5.35, z, 0.06, 1.1, 0.9, 0, (i + t) % 3 ? [0.3, 0.33, 0.45, 0] : J.concat(0.75)).kutu(0.12, 5.35, z, 0.06, 1.1, 0.06, 0, 0x5a4436).kutu(0.12, 4.66, z, 0.2, 0.1, 1.4, 0, 0xbf9d70); }
  else s.silindir(-1.6, kat + 0.2, 2.5, 0.7, 1.3, 0x8c99a3, 14).kutu(-1.4, kat + 0.6, -2.6, 1.4, 0.7, 1, 0.05, 0xc7c9c8).cubuk([-0.8, kat, -4.6], [-0.8, kat + 2.1, -4.6], 0.04, 0x5b5762, 5).cubuk([-0.8, kat + 1.9, -5.2], [-0.8, kat + 1.9, -4], 0.03, 0x5b5762, 5);
  return s.bitir();
}
const direk = () => { const s = sekil().cubuk([0, 0, 0], [0, 5.2, 0], 0.075, 0x37333e, 8).silindir(0, 0, 0, 0.17, 0.5, 0x37333e, 10).cubuk([0, 5.1, 0], [1.5, 5.45, 0], 0.05, 0x37333e, 6).kutu(1.6, 5.42, 0, 0.6, 0.12, 0.28, 0.04, 0x37333e).kutu(1.6, 5.34, 0, 0.5, 0.05, 0.22, 0, J.concat(1)); return s.bitir(); };
function kemer() { // sokağın üstünden geçen taş kemer
  const s = sekil(); for (const x of [-1, 1]) { s.kutu(x * 4.75, 2.1, 0, 1.6, 4.2, 1.5, 0.06, TAS[0]); for (let i = 0; i < 5; i++) s.kutu(x * 4.75, 0.45 + i * 0.84, 0, 1.68, 0.1, 1.58, 0, 0xc2a176); }
  for (let i = 0; i < 13; i++) { const a = ((i + 0.5) / 13) * PI; s.ekle(sekil().kutu(0, 0, 0, 1.06, 1.05, 1.5, 0.05, i === 6 ? 0xe0b23c : TAS[i % 3]).bitir(), yerlestir(Math.cos(a) * 4.45, 4.1 + Math.sin(a) * 2.35, 0, 0, 0, a - PI / 2)); }
  s.kutu(0, 7.35, 0, 11, 0.5, 1.5, 0.05, TAS[1]); for (let i = 0; i < 8; i++) s.kutu(-4.9 + i * 1.4, 7.85, 0, 0.7, 0.55, 1.4, 0.05, TAS[2]); return s.bitir();
}
/** Taşıt tekeri için hafif model; ekseni y, yarıçapı 1. */
const hafif = (r = 0x2b2e35) => { const s = sekil().torna([[0.56, -0.24], [0.9, -0.33], [1, -0.24], [1, 0.24], [0.9, 0.33], [0.56, 0.24], [0.56, -0.24]], r, 16); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; s.ekle(sekil().kutu(1, 0, 0, 0.09, 0.5, 0.3, 0, 0x1f2228).bitir(), yerlestir(0, 0, 0, 0, a)); } return s.bitir(); };
/** Kaldırımda üst üste minderler ve bir puf. */
function yigin() { const s = sekil(); [0xd9643f, 0x2f8f96, 0xf4b52a].forEach((r, i) => s.ekle(minder(r), yerlestir(Math.sin(i * 2.4) * 0.05, 0.16 + i * 0.31, 0, 0, i * 0.5, 0, [0.46, 0.31, 0.46]))); return s.ekle(puf(0x7a4f9e, 0xfff3d6), yerlestir(0, 0.93, 0, 0, 0, 0, 1.1)).bitir(); }
const teker = () => sekil().ekle(sekil().ekle(hafif(0x24262c), yerlestir(0, 0, 0)).torna([[0, 0.2], [0.24, 0.24], [0.5, 0.14], [0.57, 0.2]], 0xb9c0c6, 16).torna([[0, -0.2], [0.57, -0.2]], 0x3a3d44, 10).bitir(), yerlestir(0, 0, 0, PI / 2)).bitir();
const tekerler = (s, x, l, r) => { const t = teker(); for (const z of l) for (const y of [-1, 1]) s.ekle(t, yerlestir(y * x, r, z, 0, y * PI / 2, 0, r)); return s; };
/** Engeller: ön yüzleri (oyuncuya bakan) z = 0'da, gövde -z'ye uzanır. Boyanan gövde beyazdır. */
const MODEL = {
  koni: () => { const s = sekil(); for (const x of [-0.62, 0, 0.62]) s.kutu(x, 0.04, -0.35, 0.5, 0.08, 0.5, 0.02, 0xe2562b).torna([[0.19, 0], [0.145, 0.2]], 0xf0652f, 18, x, 0.07, -0.35).torna([[0.145, 0], [0.095, 0.2]], [1, 0.97, 0.9, 0.12], 18, x, 0.27, -0.35).torna([[0.095, 0], [0.045, 0.2], [0, 0.21]], 0xf0652f, 18, x, 0.47, -0.35); return s.bitir(); },
  varil: () => { // rulo halı
    const s = sekil(); const v = sekil().torna([[0, -0.93], [0.37, -0.93], [0.4, -0.9], [0.4, -0.62], [0.41, -0.6], [0.41, -0.42], [0.4, -0.4], [0.4, 0.4], [0.41, 0.42], [0.41, 0.6], [0.4, 0.62], [0.4, 0.9], [0.37, 0.93], [0, 0.93]], [0xfff3d6, 0xfff3d6, 0xb5482f, 0xf4b52a, 0xf4b52a, 0x2f7f86, 0xb5482f, 0x2f7f86, 0xf4b52a, 0xf4b52a, 0xb5482f, 0xfff3d6, 0xfff3d6], 24);
    for (const y of [-1, 1]) for (let i = 0; i < 22; i++) { const o = i / 22; const r = 0.05 + o * 0.31; const a = o * PI * 6; v.kutu(Math.cos(a) * r, y * 0.935, Math.sin(a) * r, 0.035, 0.012, 0.035, 0, 0xb5482f); }
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI; v.ekle(sekil().levha([[-0.09, 0], [0, -0.16], [0.09, 0], [0, 0.16]], 0, 0.02, i % 2 ? 0xfff3d6 : 0xf4b52a).bitir(), yerlestir(Math.sin(a) * 0.4, 0, Math.cos(a) * 0.4, 0, a)); }
    return s.ekle(v.bitir(), yerlestir(0, 0.41, -0.45, 0, 0, PI / 2)).kutu(0.32, 0.015, -0.08, 1.2, 0.03, 0.5, 0, 0xb5482f).bitir();
  },
  bariyer: () => { const s = sekil(); for (const x of [-0.98, 0.98]) s.kutu(x, 0.9, -0.2, 0.12, 1.8, 0.12, 0.02, 0x37333e).kutu(x, 0.06, -0.2, 0.3, 0.12, 0.7, 0.03, 0x37333e); for (let i = 0; i < 7; i++) s.kutu(-0.84 + i * 0.28, 1.22, -0.2, 0.28, 0.5, 0.14, 0, i % 2 ? 0xf4ead2 : 0xd43d2a); return s.kutu(0, 1.74, -0.2, 2.1, 0.1, 0.16, 0.02, 0x37333e).kure(-0.98, 1.9, -0.2, 0.11, 0.11, 0.11, [1, 0.62, 0.16, 0.9], 8, 12).kure(0.98, 1.9, -0.2, 0.11, 0.11, 0.11, [1, 0.62, 0.16, 0.9], 8, 12).bitir(); },
  lastikler: () => sekil().ekle(koltukAgi(1.15, 0x2f7f86, 0x3b969c, []), yerlestir(0, 0, -0.75, 0, 0.08, 0, 1.12)).ekle(koltukAgi(1.15, 0xd98a2b, 0xe9a044, [0xfff3d6]), yerlestir(0.04, 1.02, -0.78, 0.04, PI + 0.3, 0.06, 0.98)).bitir(), // üst üste berjerler
};
const GOVDE = {
  kamyonet: () => { const s = sekil().kutu(0, 0.72, -1.35, 1.72, 0.18, 2.6, 0.04, 0xffffff).kutu(0, 1.42, -3.35, 1.66, 1.25, 1.5, 0.22, 0xffffff).kutu(0, 0.95, -4.25, 1.6, 0.55, 0.7, 0.14, 0xffffff); for (const x of [-0.83, 0.83]) s.kutu(x, 0.98, -1.35, 0.08, 0.42, 2.6, 0.02, 0xffffff); return s.kutu(0, 0.98, -0.06, 1.72, 0.42, 0.08, 0.02, 0xffffff).bitir(); },
  minibus: () => sekil().kutu(0, 1.28, -2.35, 1.78, 1.62, 4.7, 0.24, 0xffffff).kutu(0, 0.85, -4.75, 1.7, 0.6, 0.45, 0.14, 0xffffff).bitir(),
};
const AYRINTI = {
  kamyonet: () => { const s = sekil().kutu(0, 1.62, -2.585, 1.3, 0.5, 0.06, 0, 0x2a2f40).kutu(0, 0.5, -2.3, 1.5, 0.22, 4.4, 0, 0x2a262e).kutu(0, 0.6, 0.02, 1.76, 0.12, 0.1, 0.02, 0x3c3842); for (const x of [-0.72, 0.72]) s.kutu(x, 0.86, 0, 0.16, 0.26, 0.06, 0.02, FAR.concat(0.7)); s.ekle(koltukAgi(1.15, 0xc9372c, 0xe05a4c, [0xfff3d6]), yerlestir(0, 0.82, -0.75, 0, 0, 0, 1.0)).kutu(-0.4, 1.15, -1.95, 0.72, 0.66, 0.8, 0.02, 0xc9955c).kutu(-0.4, 1.49, -1.95, 0.16, 0.02, 0.82, 0, 0xe8cf9f).kutu(0.42, 1.05, -2.0, 0.66, 0.48, 0.7, 0.02, 0xb9854e).ekle(puf(), yerlestir(0.42, 1.28, -2.0)); return tekerler(s, 0.8, [-0.85, -3.75], 0.4).bitir(); },
  minibus: () => { const s = sekil().kutu(0, 1.68, 0.005, 1.36, 0.56, 0.06, 0.06, 0x2a2f40).kutu(0, 0.5, -2.35, 1.6, 0.2, 4.4, 0, 0x2a262e).kutu(0, 0.56, 0.03, 1.72, 0.14, 0.12, 0.03, 0x3c3842).kutu(0, 1.2, 0.01, 0.03, 1.3, 0.05, 0, 0x6b6470); for (const x of [-0.76, 0.76]) s.kutu(x, 1.05, 0, 0.14, 0.42, 0.06, 0.02, FAR.concat(0.7)); for (const x of [-0.893, 0.893]) for (const z of [-0.95, -2.2, -3.45]) s.kutu(x, 1.62, z, 0.03, 0.5, 1.05, 0, 0x2a2f40); for (const x of [-0.6, 0.6]) s.cubuk([x, 2.2, -0.6], [x, 2.2, -4], 0.03, 0x37333e, 5); s.kutu(0, 2.3, -1.6, 1.25, 0.24, 1.3, 0.05, 0x8a5a34).kutu(0.1, 2.34, -3.1, 1, 0.3, 1.1, 0.08, 0x3c6b3f); return tekerler(s, 0.84, [-0.95, -3.8], 0.4).bitir(); },
};
const GUC_MODEL = {
  miknatis: () => { const s = sekil(); s.yuzey(16, 12, (u, w) => { const a = PI + u * PI; const b = w * 2 * PI; const k = 0.3 + 0.12 * Math.cos(b); return [k * Math.cos(a), k * Math.sin(a), 0.12 * Math.sin(b)]; }, 0xd43d2a); for (const x of [-0.3, 0.3]) s.cubuk([x, 0, 0], [x, 0.2, 0], 0.12, 0xd43d2a, 12).cubuk([x, 0.2, 0], [x, 0.36, 0], 0.122, 0xe9eef2, 12).kure(x, 0.36, 0, 0.12, 0.03, 0.12, 0xe9eef2, 4, 12); return s.bitir(); },
  kalkan: () => { const n = [[0, -0.44], [0.27, -0.2], [0.36, 0.08], [0.36, 0.34], [0, 0.44], [-0.36, 0.34], [-0.36, 0.08], [-0.27, -0.2]]; return sekil().levha(n, 0, 0.12, 0xe9eef2).levha(n.map(([x, y]) => [x * 0.8, y * 0.8]), 0, 0.17, 0x2f9aa0).kutu(0, 0, 0, 0.12, 0.42, 0.22, 0.02, 0xffd23f).kutu(0, 0.02, 0, 0.4, 0.12, 0.22, 0.02, 0xffd23f).bitir(); },
};

/** Yarışın bitişi: damalı bant ve yerde damalı çizgi. */
function kapi() {
  const s = sekil(); for (const x of [-3.7, 3.7]) s.cubuk([x, 0, 0], [x, 4.7, 0], 0.11, 0x37333e, 10).silindir(x, 0, 0, 0.3, 0.2, 0x37333e, 12).kure(x, 4.85, 0, 0.2, 0.2, 0.2, [1, 0.82, 0.25, 0.5], 8, 12);
  for (let i = 0; i < 20; i++) for (let j = 0; j < 4; j++) if (j === 0 || j === 3) s.kutu(-3.515 + i * 0.37, 3.05 + j * 0.37, 0, 0.37, 0.37, 0.12, 0, (i + j) % 2 ? 0xfaf6ea : 0x23212b); s.kutu(0, 3.605, 0, 7.4, 0.74, 0.1, 0, 0xffd23f);
  for (let i = 0; i < 19; i++) for (let j = 0; j < 3; j++) s.kutu(-3.33 + i * 0.37, 0.012, -0.37 + j * 0.37, 0.37, 0.012, 0.37, 0, (i + j) % 2 ? 0xfaf6ea : 0x23212b); return s.bitir();
}

/** Gökyüzü resmi: gün batımı, tepede kale, şehir çizgisi. ufuk: ufkun yukarıdan oranı. */
export function gokyuzu(W, H, ufuk) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); const u = H * ufuk; const r = g.createLinearGradient(0, 0, 0, u); for (const [o, k] of [[0, '#3a3560'], [0.42, '#8d5a7d'], [0.74, '#dd8467'], [1, '#f6bd84']]) r.addColorStop(o, k); g.fillStyle = r; g.fillRect(0, 0, W, H);
  const gx = W * 0.3; const gy = u - H * 0.075; const h = g.createRadialGradient(gx, gy, 0, gx, gy, W * 0.62); h.addColorStop(0, 'rgba(255,226,160,.95)'); h.addColorStop(0.16, 'rgba(255,205,130,.5)'); h.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = h; g.fillRect(0, 0, W, H); g.fillStyle = '#fff0c4'; g.beginPath(); g.arc(gx, gy, W * 0.066, 0, PI * 2); g.fill();
  g.fillStyle = 'rgba(255,214,170,.34)'; for (const [x, y, w] of [[0.62, 0.3, 0.3], [0.12, 0.42, 0.26], [0.72, 0.56, 0.22], [0.36, 0.18, 0.2]]) { g.beginPath(); g.ellipse(W * x, u * y, W * w, H * 0.006, 0, 0, PI * 2); g.ellipse(W * (x + 0.06), u * y - H * 0.008, W * w * 0.55, H * 0.006, 0, 0, PI * 2); g.fill(); }
  const cizgi = (renk, l) => { g.fillStyle = renk; g.beginPath(); g.moveTo(0, u + 4); for (const [x, y] of l) g.lineTo(W * x, u - H * y); g.lineTo(W, u + 4); g.closePath(); g.fill(); };
  cizgi('#c27a6e', [[0, 0.03], [0.16, 0.052], [0.34, 0.032], [0.48, 0.05], [0.56, 0.088], [0.8, 0.09], [0.9, 0.052], [1, 0.044]]); const kule = (x, y, w, b) => { g.fillRect(W * x, u - H * y, W * w, H * b); for (let i = 0; i < 3; i++) g.fillRect(W * (x + (i * w) / 2.5), u - H * (y + 0.007), (W * w) / 5, H * 0.008); };
  g.fillStyle = '#a9635f'; g.fillRect(W * 0.565, u - H * 0.108, W * 0.225, H * 0.04); for (const [x, y] of [[0.55, 0.125], [0.615, 0.12], [0.68, 0.132], [0.745, 0.12], [0.79, 0.126]]) kule(x, y, 0.03, 0.055);
  cizgi('#b56f62', [[0, 0.022], [0.07, 0.022], [0.07, 0.034], [0.15, 0.034], [0.15, 0.018], [0.26, 0.018], [0.26, 0.03], [0.33, 0.03], [0.33, 0.014], [0.72, 0.014], [0.72, 0.028], [0.82, 0.028], [0.82, 0.018], [0.92, 0.018], [0.92, 0.036], [1, 0.036]]); g.fillRect(W * 0.41, u - H * 0.075, W * 0.012, H * 0.07); g.beginPath(); g.moveTo(W * 0.405, u - H * 0.072); g.lineTo(W * 0.416, u - H * 0.096); g.lineTo(W * 0.427, u - H * 0.072); g.fill(); return c;
}

/** Sahneyi kurar; 3B yoksa null. */
export function kacakSahne(tuval, yuz) {
  const m = motorKur(tuval, null, true); if (!m) return null; const cagir = (o) => Object.fromEntries(Object.entries(o).map(([k, f]) => [k, m.ag(f())]));
  const A = { yol: m.ag(yolModeli()), dukkan: [0, 1, 2, 3].map((t) => m.ag(dukkan(t))), direk: m.ag(direk()), kemer: m.ag(kemer()), kapi: m.ag(kapi()), yigin: m.ag(yigin()), puf: m.ag(pufTeker(0.36)), disk: m.ag(diskModeli(0.12)), kusak: m.ag(sekil().torna([[0.96, -0.1], [1.03, -0.075], [1.03, 0.075], [0.96, 0.1]], 0xffffff, 48).bitir()), somun: m.ag(gazozKapagi()), kure: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 7, 10).bitir()), balon: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 18, 26).bitir()), ip: m.ag(silindirModeli()), levha: m.ag(levhaModeli()), tahta: m.ag(sekil().kutu(0, 0, 0, 0.14, 0.86, 3.9, 0.03, 0xffffff).bitir()), ...cagir(MODEL), govde: cagir(GOVDE), ayrinti: cagir(AYRINTI), guc: cagir(GUC_MODEL) };
  const foto = yuzDokusu(m, yuz); const yazi = yaziDokusu(m, TABELA, { en: 512, boy: 112, renk: '#fff3d6', punto: 76 }); const plaka = yaziDokusu(m, ['27 KAÇAK 01'], { en: 256, boy: 64, renk: '#23212b', punto: 40 });
  const bitis = yaziDokusu(m, ['BİTİŞ'], { en: 512, boy: 96, renk: '#23212b', punto: 84 }); const rakip = new Map();
  const s0 = { kx: 0, aci: 0, yatis: 0, gor: 0, son: performance.now(), saril: 0, ez: 0 }; const kivilcim = []; const RAD = 0.96;
  /** Bir pufu çizer. T: dönüş, yatış ve ezilme durumu; dt0: çarpmadan beri geçen saniye (yoksa null). */
  function teker3(l, T, o, dt) {
    const yerde = o.dt0 !== null && o.dt0 !== undefined; T.aci = o.donme ?? T.aci - (o.hiz / R) * dt; T.yatis += ((o.yat ? 1.32 : 0) - T.yatis) * Math.min(1, dt * 17); const dusus = yerde ? Math.min(1, o.dt0 * 1.7) : 0; const zp = yerde ? Math.abs(Math.sin(dusus * PI)) * 1.1 : 0; const eg = o.yan + T.yatis + dusus * 1.5; T.ez += (o.ez - T.ez) * Math.min(1, dt * 22); const ky = R * Math.abs(Math.cos(eg)) + 0.23 * Math.abs(Math.sin(eg)); if (!o.goster) return;
    const duz = carp4(yerlestir(o.x, o.y + ky * (1 - T.ez) + zp + o.hop, o.z + dusus * 1.5, 0, dusus * 2.2, eg), yerlestir(0, 0, 0, 0, PI / 2, 0, [R * RAD * (1 + T.ez * 0.5), R * RAD * (1 - T.ez), R * RAD * 1.05])); const govde = carp4(duz, yerlestir(0, 0, 0, 0, 0, T.aci)); const e = o.s ? { s: o.s, g: false } : {};
    l.push({ a: A.puf, m: govde, r: 0xffffff, p: 0.12, ...e }, { a: A.kusak, m: carp4(govde, yerlestir(0, 0, 0, PI / 2)), r: o.renk, p: 0.4, i: 0.08, ...e }); const f = o.foto(); for (const y of [0, PI]) l.push({ a: A.disk, m: carp4(duz, carp4(yerlestir(0, 0, 0, 0, y), yerlestir(0, 0, 0.35, 0, 0, Math.sin(T.aci) * 0.16, [0.52, 0.52, 0.5]))), d: f, p: 0.35, g: false });
  }
  /** dur: oyun başlamadıysa true. */
  function ciz(s, dur, { rakipler = [], renk = 0xffd23f } = {}) {
    const n = performance.now(); const dt = Math.min(0.05, (n - s0.son) / 1000); s0.son = n; const en = tuval.clientWidth / Math.max(1, tuval.clientHeight); s0.gor += ((dur ? 0 : 1) - s0.gor) * Math.min(1, dt * (dur ? 9 : 4.2)); const gk = s0.gor * s0.gor * (3 - 2 * s0.gor); const l = []; const yol = dur ? s.yol + (n / 1000) * 2.2 : s.yol; const Z = (d) => -(d - s.yol);
    s0.kx += (s.x - s0.kx) * Math.min(1, dt * 9); const dt0 = s.bitti ? s.sonra ?? 0 : s.dustu > 0 ? DUSME - s.dustu : null; const yerde = dt0 !== null; const sars = yerde ? Math.max(0, 0.5 - dt0) * 0.7 : 0; const ti = Math.sin(n / 23) * sars;
    const kar = (a, b) => a.map((x, i) => x + (b[i] - x) * gk); const goz = kar([2.75 + Math.sin(n / 2600) * 0.2, 1.3, 2.55], [s0.kx * 0.72 + ti, 3.75 + s.y * 0.16 + ti * 0.6, 5.7]); const hedef = kar([0.2, 0.12, 0], [s0.kx * 0.62, 1.15 + s.y * 0.12, -5.4]); const aci = (en < 1 ? 1.12 : 0.86) - (1 - gk) * 0.22 + Math.max(0, s.hiz - 14) * 0.006 * gk; const pv = carp4(perspektif(aci, en, 0.2, 150), bakis(goz, hedef));

    // Sokak: yol karoları, iki yanda dükkânlar, direkler, aradaki kemerler
    const kaydir = yol % YOL; for (let i = -1; i < 5; i++) l.push({ a: A.yol, m: yerlestir(0, 0, kaydir - i * YOL - YOL / 2 + 6), p: 0.22 });
    const ilk = Math.floor(yol / BLOK) - 1; for (let b = ilk; b < ilk + 10; b++) {
      const z = -(b * BLOK - yol) - BLOK / 2 + 4; for (const y of [-1, 1]) {
        const h = ((b * 7 + (y > 0 ? 3 : 0)) % 97 + 97) % 97; const q = yerlestir(y * 6.75, 0, z, 0, y > 0 ? PI : 0); l.push({ a: A.dukkan[h % 4], m: q, p: 0.1 }); const tr = TABELA_RENK[h % 5]; const ty = h % 4 % 2 ? 3.95 : 3.98; const tz = (h % 2 ? 2.85 : -2.85) * y; l.push({ a: A.tahta, m: yerlestir(y * 6.58, ty, z + tz, 0, 0, 0), r: tr, p: 0.4 });
        if (z > -70) l.push({ a: A.levha, m: yerlestir(y * 6.5, ty, z + tz, 0, -y * PI / 2, 0, [1.8, 0.38, 1]), d: yazi.doku, dk: yazi.bolge(h % TABELA.length), dm: 2, g: false, i: 0.25 });
        if ((b + (y > 0 ? 1 : 0)) % 2 === 0) l.push({ a: A.direk, m: yerlestir(y * 4.1, 0, z + 5.6, 0, y > 0 ? PI : 0), p: 0.5, k: 0.3 }); if (h % 3 === 0) l.push({ a: A.yigin, m: yerlestir(y * 5.75, 0.15, z + 4.9) });
      }
      if (((b % 12) + 12) % 12 === 5) l.push({ a: A.kemer, m: yerlestir(0, 0, z + 6), p: 0.1 });
      else if (((b % 3) + 3) % 3 === 0 && z > -62) { let o = null; for (let i = 0; i <= 10; i++) { const x = -6.4 + i * 1.28; const p = [x, 5.9 - 1.1 * (1 - ((i - 5) / 5) ** 2), z]; if (o) l.push({ a: A.ip, m: arasi(o, p, 0.018), r: 0x37333e, g: false }); if (i && i < 10) l.push({ a: A.kure, m: yerlestir(p[0], p[1] - 0.12, p[2], 0, 0, 0, 0.1), r: i % 3 === 0 ? 0xffb14a : i % 3 === 1 ? 0xffe3a0 : 0xf07a55, i: 0.95, g: false }); o = p; } }
    }
    // Engeller
    for (const e of s.engel) { const q = yerlestir((e.serit - 1) * SERIT, 0, Z(e.d)); if (GOVDE[e.t]) { l.push({ a: A.govde[e.t], m: q, r: ARAC[e.renk], p: 0.75 }, { a: A.ayrinti[e.t], m: q, p: 0.35 }); if (e.d - s.yol < 40) l.push({ a: A.levha, m: yerlestir((e.serit - 1) * SERIT, 0.72, Z(e.d) + 0.1, 0, 0, 0, [0.36, 0.09, 1]), r: 0xfff6e0, g: false }, { a: A.levha, m: yerlestir((e.serit - 1) * SERIT, 0.72, Z(e.d) + 0.11, 0, 0, 0, [0.36, 0.09, 1]), d: plaka.doku, dm: 2, g: false }); } else l.push({ a: A[e.t], m: q, p: 0.35 }); }
    for (const e of s.esya) { const x = e.x ?? (e.serit - 1) * SERIT; if (e.t === 'somun') l.push({ a: A.somun, m: yerlestir(x, e.y, Z(e.d), 0, n / 420 + e.d * 0.3, 0, 0.3), p: 0.8, k: 0.35, i: 0.16 }); else { l.push({ a: A.guc[e.t], m: yerlestir(x, e.y + 0.1 + Math.sin(n / 260) * 0.09, Z(e.d), 0, n / 520, 0, 1.25), p: 0.8, k: 0.2, i: 0.1 }, { a: A.balon, m: yerlestir(x, e.y + 0.1, Z(e.d), 0, 0, 0, 0.72), r: 0xfff0c0, s: 0.2, i: 0.4 }); } }

    if (s.hedef && s.hedef - s.yol < 100 && s.hedef - s.yol > -9) l.push({ a: A.kapi, m: yerlestir(0, 0, Z(s.hedef)), p: 0.3 }, { a: A.levha, m: yerlestir(0, 3.6, Z(s.hedef) + 0.07, 0, 0, 0, [1.9, 0.36, 1]), d: bitis.doku, dm: 2, g: false });

    // Turboda kırılan engeller momentumla savrulur
    for (const e of s.ucan ?? []) { const q = yerlestir(e.x, e.y, Z(e.d), e.ax, 0, e.az, Math.max(0.01, Math.min(1, (2.5 - s.sure + e.t0) / 0.4))); if (GOVDE[e.t]) l.push({ a: A.govde[e.t], m: q, r: ARAC[e.renk], p: 0.75 }, { a: A.ayrinti[e.t], m: q, p: 0.35 }); else l.push({ a: A[e.t], m: q, p: 0.35 }); }

    // Kahraman: yanağında oyuncunun yüzü olan puf
    const yat = s.yat > 0 && !yerde; if (s.turbo > 0 && !dur) for (let i = 0; i < 2; i++) kivilcim.push({ x: s.x + (Math.random() - 0.5) * 0.5, y: 0.25 + Math.random() * 0.5, z: 0.6, vx: 0, vy: 0.6, vz: 7 + Math.random() * 6, t: 0 });
    teker3(l, s0, { x: s.x, y: s.y, z: 0, hiz: yerde ? 0 : dur ? 3.4 : s.hiz, yan: (s.x - (s.serit - 1) * SERIT) * 0.42, yat, donme: dur || yerde || s.donme === undefined ? undefined : -s.donme, ez: s.ez !== undefined && !dur ? Math.max(-0.14, Math.min(0.24, s.ez * 0.24)) - (s.vy > 4 ? 0.08 : 0) : 0, dt0, hop: dur ? Math.abs(Math.sin(n / 170)) * 0.05 : 0, goster: !s.dokunmaz || Math.floor(n / 80) % 2, renk, foto }, dt);
    // Rakipler: kendi yüzleri ve adlarıyla; üst üste gelince saydamlaşır
    for (const r of rakipler) {
      const u = r.d - s.yol; if (u < -5 || u > 88) continue; let R0 = rakip.get(r.id); if (!R0) { R0 = { x: r.x, aci: 0, yatis: 0, ez: 0, foto: yuzDokusu(m, r.yuz), ad: yaziDokusu(m, [r.ad], { en: 320, boy: 64, punto: 46 }) }; rakip.set(r.id, R0); }
      const once = R0.x; R0.x += (r.x - R0.x) * Math.min(1, dt * 13); if (r.e === 2) R0.dus = (R0.dus ?? 0) + dt; else R0.dus = null; const ic = Math.abs(u) < 1.5 && Math.abs(R0.x - s.x) < 0.9;
      teker3(l, R0, { x: R0.x, y: r.y, z: -u, hiz: r.e === 2 ? 0 : r.h ?? 0, yan: (once - r.x) * 0.42, yat: r.e === 1, ez: 0, dt0: R0.dus, hop: 0, goster: true, renk: r.renk, foto: R0.foto, s: ic ? 0.42 : undefined }, dt);
      const b = 0.62 + Math.max(0, u) * 0.022; const yy = r.y + 1.62 + b * 0.25; l.push({ a: A.levha, m: yerlestir(R0.x, yy, -u, 0, 0, 0, [b * 1.05, b * 0.23, 1]), r: 0x1b1826, s: 0.72, g: false }, { a: A.levha, m: yerlestir(R0.x, yy, -u + 0.03, 0, 0, 0, [b, b * 0.2, 1]), d: R0.ad.doku, dm: 2, i: 0.9, g: false });
    }
    if (s.kalkan) l.push({ a: A.balon, m: yerlestir(s.x, s.y + 0.64, 0, 0, 0, 0, 0.98 + Math.sin(n / 180) * 0.03), r: 0x7fe6e6, s: 0.26, i: 0.3 }); if (s.miknatis > 0) for (let i = 0; i < 6; i++) { const a = n / 240 + (i / 6) * 2 * PI; l.push({ a: A.kure, m: yerlestir(s.x + Math.cos(a) * 0.95, s.y + 0.62 + Math.sin(n / 200 + i) * 0.16, Math.sin(a) * 0.95, 0, 0, 0, 0.07), r: i % 2 ? 0xd43d2a : 0xf4f6f8, i: 0.5, g: false }); }
    // Yan yatınca yoldan toz ve kıvılcım kaldırır
    if (s0.yatis > 0.9 && s.y < 0.05 && !yerde && !dur) for (let i = 0; i < 2; i++) kivilcim.push({ x: s.x - 0.5 + Math.random() * 0.3, y: 0.08, z: 0.3, vx: -1 + Math.random() * 2, vy: 1 + Math.random() * 2.4, vz: 4 + Math.random() * 5, t: 0 });
    for (const k of kivilcim) { k.t += dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.vy -= 9 * dt; l.push({ a: A.kure, m: yerlestir(k.x, Math.max(0.03, k.y), k.z, 0, 0, 0, 0.05 * Math.max(0.01, 1 - k.t / 0.4)), r: 0xffc34a, i: 1, g: false }); } for (let i = kivilcim.length - 1; i >= 0; i--) if (kivilcim[i].t > 0.4) kivilcim.splice(i, 1);
    for (const p of s.pat) { const o = p.t / 0.45; const say = p.tur === 'carp' ? 16 : p.tur === 'toz' ? 8 : 7; const cr = p.tur === 'toz' ? 0xe3c7a4 : p.tur === 'carp' ? 0xff9a3c : p.tur === 'somun' ? 0xffd23f : 0x7fe6e6; for (let i = 0; i < say; i++) { const a = (i / say) * 2 * PI + p.d; const r = (p.tur === 'carp' ? 2.4 : 0.95) * Math.sqrt(o) + 0.1; l.push({ a: A.kure, m: yerlestir(p.x + Math.cos(a) * r, p.y + (p.tur === 'toz' ? 0.12 : Math.sin(a) * r), Z(p.d) + (p.tur === 'toz' ? Math.sin(a) * r : 0.3), 0, 0, 0, (p.tur === 'carp' ? 0.17 : 0.085) * (1 - o)), r: cr, i: p.tur === 'toz' ? 0.1 : 0.9, g: false }); } }
    if (s.turbo > 0 && !dur) for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI; const u = ((n / 260 + i * 0.37) % 1); l.push({ a: A.kure, m: yerlestir(s0.kx * 0.7 + Math.cos(a) * 3.1, 2.1 + Math.sin(a) * 2, 2 - (1 - u) * 24, 0, 0, 0, [0.025, 0.025, 0.9]), r: 0xfff0c0, i: 1, g: false }); }
    m.ciz({ ...ISIK, pv, goz, golge: { m: [s0.kx * 0.4, 0, -9 * gk], r: 7 + 7 * gk }, zemin: UFUK, sis: [UFUK, 0.97, 34, 96], l });
  }
  return { ciz, kapat: m.kapat };
}
/** Oyun kamerasında ufuk çizgisinin ekranda yukarıdan oranı (gökyüzü resmini hizalamak için). */
export function ufukOrani(en) { const pv = carp4(perspektif(en < 1 ? 1.12 : 0.86, en, 0.2, 150), bakis([0, 3.75, 5.7], [0, 1.15, -5.4])); return (1 - uygula(pv, [0, 3.75, -1e5])[1]) / 2; }
export const KACAK_MODEL = { ...MODEL, ...GOVDE, ...AYRINTI, ...GUC_MODEL, yolModeli, direk, kemer, kapi, yigin, dukkan0: () => dukkan(0), dukkan1: () => dukkan(1), dukkan2: () => dukkan(2) };
