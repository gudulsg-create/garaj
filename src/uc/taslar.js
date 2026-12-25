// Garaj 3B — satranç, dama ve tavla taşları, zar. Kare eni 1; taşlar y = 0'a oturur.
import { sekil } from './sekil.js';
import { yerlestir } from './matris.js';

const B = 0xffffff; const taban = (r = 0.34) => [[0, 0], [r, 0], [r, 0.05], [r - 0.02, 0.08], [r - 0.05, 0.1], [r - 0.05, 0.13], [r - 0.09, 0.16]];
export const SATRANC_BOY = { p: 0.78, r: 0.86, n: 1, b: 1.08, q: 1.26, k: 1.42 };
/** Beyaz modelleri verir; renk çizerken boyanır. */
export const SATRANC = {
  p: () => sekil().torna([...taban(0.3), [0.12, 0.26], [0.1, 0.42], [0.18, 0.46], [0.18, 0.49], [0.1, 0.52]], B, 26).kure(0, 0.63, 0, 0.155, 0.155, 0.155, B, 14, 22).bitir(),
  r: () => { const s = sekil().torna([...taban(), [0.2, 0.28], [0.18, 0.56], [0.27, 0.62], [0.27, 0.74], [0.19, 0.74], [0.19, 0.68], [0, 0.68]], B, 28); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s.ekle(sekil().kutu(0.23, 0.79, 0, 0.09, 0.13, 0.15, 0.015, B).bitir(), yerlestir(0, 0, 0, 0, a)); } return s.bitir(); },
  n: () => { const y = [[-0.24, 0], [0.24, 0], [0.23, 0.14], [0.15, 0.3], [0.13, 0.42], [0.3, 0.4], [0.37, 0.48], [0.35, 0.57], [0.2, 0.7], [0.12, 0.8], [0.06, 0.92], [0.0, 0.82], [-0.13, 0.76], [-0.24, 0.58], [-0.28, 0.34]].map(([a, b]) => [a, b + 0.1]); const s = sekil().torna([...taban(), [0, 0.17]], B, 28); s.levha(y, 0, 0.17, B).levha(y.map(([a, b]) => [a * 0.86 - 0.005, 0.5 + (b - 0.5) * 0.9]), 0, 0.25, B); for (const z of [-1, 1]) s.kure(0.17, 0.66, z * 0.125, 0.026, 0.026, 0.02, 0x222222, 6, 8).kutu(0.03, 0.95, z * 0.05, 0.05, 0.12, 0.04, 0.015, B); for (let i = 0; i < 5; i++) s.kutu(-0.2 - Math.sin(i * 0.8) * 0.06, 0.42 + i * 0.09, 0, 0.09, 0.06, 0.12, 0.02, B); return s.bitir(); },
  b: () => sekil().torna([...taban(), [0.13, 0.32], [0.11, 0.56], [0.2, 0.6], [0.2, 0.63], [0.12, 0.67], [0.17, 0.74], [0.18, 0.82], [0.13, 0.93], [0.05, 1.01], [0, 1.02]], B, 28).kure(0, 1.05, 0, 0.045, 0.045, 0.045, B, 8, 12).ekle(sekil().kutu(0, 0, 0, 0.03, 0.2, 0.4, 0, 0x555555).bitir(), yerlestir(0.1, 0.9, 0, 0, 0, -0.6)).bitir(),
  q: () => { const s = sekil().torna([...taban(0.36), [0.15, 0.36], [0.12, 0.74], [0.23, 0.8], [0.23, 0.83], [0.14, 0.87], [0.16, 0.96], [0.25, 1.12], [0.2, 1.12], [0.1, 1.08], [0, 1.12]], B, 30).kure(0, 1.17, 0, 0.065, 0.065, 0.065, B, 10, 14); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s.kure(Math.cos(a) * 0.225, 1.14, Math.sin(a) * 0.225, 0.045, 0.05, 0.045, B, 6, 10); } return s.bitir(); },
  k: () => sekil().torna([...taban(0.36), [0.16, 0.38], [0.13, 0.78], [0.24, 0.84], [0.24, 0.87], [0.15, 0.91], [0.17, 1.0], [0.24, 1.14], [0.21, 1.18], [0, 1.22]], B, 30).kutu(0, 1.32, 0, 0.07, 0.24, 0.07, 0.015, B).kutu(0, 1.33, 0, 0.2, 0.07, 0.07, 0.015, B).bitir(),
};
/** Kenarı tırtıklı, içi halkalı pul (yarıçap 0,4, boy 0,16) */
export const pul = () => sekil().torna([[0, 0], [0.37, 0], [0.4, 0.03], [0.4, 0.13], [0.37, 0.16], [0.31, 0.16], [0.285, 0.135], [0.25, 0.135], [0.225, 0.16], [0, 0.16]], B, 34).bitir();
export function tac() { const s = sekil().torna([[0.17, 0], [0.2, 0], [0.21, 0.05], [0.17, 0.05]], 0xffd23f, 24); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s.ekle(sekil().levha([[-0.09, 0], [0.09, 0], [0, 0.17]], 0, 0.03, 0xffd23f).bitir(), yerlestir(Math.sin(a) * 0.185, 0.04, Math.cos(a) * 0.185, 0.12, a)).kure(Math.sin(a) * 0.205, 0.22, Math.cos(a) * 0.205, 0.03, 0.03, 0.03, 0xe5352b, 6, 8); } return s.bitir(); }
const NOKTA = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
/** Eni 1 zar, merkezi 0. Üstte 1. */
export function zar(govde = 0xfffaf0, nokta = 0x1b1815) {
  const s = sekil().kutu(0, 0, 0, 1, 1, 1, 0.14, govde); const yuz = { 1: [0, 0], 6: [Math.PI, 0], 2: [Math.PI / 2, 0], 5: [-Math.PI / 2, 0], 3: [0, -Math.PI / 2], 4: [0, Math.PI / 2] };
  for (const [n, [rx, rz]] of Object.entries(yuz)) s.ekle(NOKTA[n].reduce((k, [a, b]) => k.kure(a * 0.25, 0.495, b * 0.25, 0.1, 0.022, 0.1, Number(n) === 1 ? 0xd8302a : nokta, 6, 14), sekil()).bitir(), yerlestir(0, 0, 0, rx, 0, rz)); return s.bitir();
}
/** n üstte kalacak dönüş: [rx, ry, rz] */
export const ZAR_DONUS = { 1: [0, 0, 0], 6: [Math.PI, 0, 0], 2: [-Math.PI / 2, 0, 0], 5: [Math.PI / 2, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2] };
