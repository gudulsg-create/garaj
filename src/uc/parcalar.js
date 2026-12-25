// Garaj 3B — garaj parçaları. Her parça y = 0 tabanına oturur, yaklaşık 0,8 genişliktedir.
import { sekil, lastikModeli, cember } from './sekil.js';
import { yerlestir } from './matris.js';

const CELIK = 0xc3ccd4; const KOYU = 0x3a4048; const PIRINC = 0xe0b04a; const KIRMIZI = 0xd8432f; const SARI = 0xffd23f; const PI = Math.PI;
const yan = (rz) => yerlestir(0, 0, 0, 0, 0, rz);

export function vida() {
  const p = [[0, 0]]; for (let i = 0; i < 9; i++) p.push([0.075 + (i ? 0 : -0.03), 0.02 + i * 0.055], [0.11, 0.047 + i * 0.055]); p.push([0.08, 0.52], [0.08, 0.56]);
  const s = sekil().torna(p, CELIK, 20).torna([[0.08, 0.56], [0.2, 0.56], [0.23, 0.6], [0.22, 0.66], [0.13, 0.71], [0, 0.72]], CELIK, 24).kutu(0, 0.715, 0, 0.26, 0.03, 0.05, 0, 0x4a5058).kutu(0, 0.715, 0, 0.05, 0.03, 0.26, 0, 0x4a5058).bitir();
  return sekil().ekle(s, yerlestir(0.25, 0.24, 0.12, 0.25, 0.35, 1.02)).bitir();
}
export function somun(dik = false) {
  const s = sekil().halka(cember(24, 1, 0, (i) => Math.cos(PI / 6) / Math.cos(((i % 4) / 4) * (PI / 3) - PI / 6)), cember(24, 0.5), 0, 0.62, PIRINC).halka(cember(24, 0.86), cember(24, 0.5), 0, 0.7, PIRINC).bitir();
  return dik ? s : sekil().ekle(s, yerlestir(0, 0.13, 0, PI / 2, 0, 0, 0.38)).bitir();
}
export function yay() { const T = 5; return sekil().yuzey(120, 8, (u, w) => { const a = u * T * 2 * PI; const b = w * 2 * PI; const r = 0.25 + 0.045 * Math.cos(b); return [r * Math.cos(a), 0.05 + u * 0.56 + 0.045 * Math.sin(b), r * Math.sin(a)]; }, 0x2f9e8f).bitir(); }
export function buji() {
  const s = sekil().torna([[0, 0], [0.03, 0], [0.03, 0.06], [0.07, 0.06], [0.07, 0.08], [0.1, 0.1], [0.08, 0.12], [0.1, 0.14], [0.08, 0.16], [0.1, 0.18], [0.08, 0.2], [0.1, 0.22], [0.1, 0.24]], CELIK, 18).ekle(sekil().levha(cember(6, 0.17), 0, 0.12, CELIK).bitir(), yerlestir(0, 0.3, 0, PI / 2))
    .torna([[0.12, 0.36], [0.12, 0.42], [0.085, 0.46], [0.1, 0.49], [0.075, 0.52], [0.09, 0.55], [0.065, 0.58], [0.075, 0.68], [0.05, 0.72]], 0xfbf8f0, 20).torna([[0.05, 0.72], [0.055, 0.74], [0.055, 0.81], [0.03, 0.84], [0, 0.84]], PIRINC, 14).cubuk([0.07, 0.06, 0], [0.07, -0.04, 0], 0.016, CELIK).cubuk([0.075, -0.04, 0], [-0.03, -0.04, 0], 0.016, CELIK).bitir();
  return sekil().ekle(s, yerlestir(0.3, 0.2, 0.1, 0.2, 0.3, 1.0)).bitir();
}
export function disli() {
  const dis = cember(48, 0.4, 0, (i) => [1, 1, 0.8, 0.8][i % 4]); const g = sekil().halka(dis, cember(48, 0.24), 0, 0.16, 0xaeb9c2).halka(cember(48, 0.15), cember(48, 0.07), 0, 0.24, 0xaeb9c2); for (let i = 0; i < 5; i++) g.ekle(sekil().kutu(0.19, 0, 0, 0.14, 0.09, 0.1, 0.02, 0xaeb9c2).bitir(), yan((i / 5) * 2 * PI));
  return sekil().ekle(g.bitir(), yerlestir(0, 0.1, 0, PI / 2)).bitir();
}
export function piston() {
  const s = sekil().torna([[0, 0.42], [0.25, 0.42], [0.27, 0.45], [0.27, 0.52], [0.245, 0.52], [0.245, 0.55], [0.27, 0.55], [0.27, 0.6], [0.245, 0.6], [0.245, 0.63], [0.27, 0.63], [0.27, 0.7], [0.25, 0.73], [0, 0.73]], CELIK, 28).kutu(0, 0.28, 0, 0.12, 0.34, 0.09, 0.02, 0x8f9aa3);
  s.ekle(sekil().halka(cember(24, 0.13), cember(24, 0.075), 0, 0.12, 0x8f9aa3).bitir(), yerlestir(0, 0.1, 0)); return sekil().ekle(s.bitir(), yerlestir(0, 0.04, 0, 0, 0.5, 0.12)).bitir();
}
export function fren() {
  const s = sekil().torna([[0.12, -0.03], [0.38, -0.03], [0.38, 0.03], [0.12, 0.03]], 0xaab4bc, 36).torna([[0, 0.09], [0.15, 0.09], [0.17, 0.07], [0.17, 0]], KOYU, 24); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; const r = i % 2 ? 0.24 : 0.31; s.silindir(Math.cos(a) * r, 0.029, Math.sin(a) * r, 0.022, 0.004, 0x30353b, 10); } for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI; s.silindir(Math.cos(a) * 0.09, 0.09, Math.sin(a) * 0.09, 0.02, 0.03, CELIK, 6); }
  s.kutu(0.3, 0.02, 0, 0.2, 0.17, 0.36, 0.05, KIRMIZI); return sekil().ekle(s.bitir(), yerlestir(-0.02, 0.36, 0, 1.12, 0, 0.15)).bitir();
}
export function direksiyon() {
  const s = sekil().simit(0, 0, 0, 0.35, 0.05, 0x24272c).silindir(0, 0, 0, 0.1, 0.05, KOYU); for (const a of [PI, 0, -PI / 2]) s.ekle(sekil().kutu(0.2, 0, 0, 0.28, 0.08, 0.04, 0.02, CELIK).bitir(), yan(a)); s.ekle(sekil().torna([[0.13, -0.03], [0.13, 0.03], [0.1, 0.05], [0, 0.06]], KIRMIZI, 24).bitir(), yerlestir(0, 0, 0, PI / 2)).cubuk([0, 0, -0.02], [0, 0, -0.3], 0.04, KOYU);
  return sekil().ekle(s.bitir(), yerlestir(0, 0.4, 0.08, -0.75)).bitir();
}
export function motor() {
  const s = sekil().kutu(0, 0.2, 0, 0.5, 0.3, 0.36, 0.04, 0x87939d).kutu(0, 0.05, 0, 0.42, 0.1, 0.3, 0.03, KOYU).kutu(0, 0.4, 0, 0.46, 0.14, 0.26, 0.04, KIRMIZI); for (let i = 0; i < 4; i++) { const x = -0.165 + i * 0.11; s.silindir(x, 0.47, 0, 0.032, 0.07, PIRINC, 12).cubuk([x, 0.25, 0.18], [x, 0.17, 0.27], 0.03, CELIK); }
  s.cubuk([-0.2, 0.17, 0.27], [0.24, 0.17, 0.27], 0.035, CELIK); s.ekle(sekil().torna([[0, 0], [0.12, 0], [0.12, 0.04], [0.05, 0.05], [0.05, 0.08], [0, 0.08]], KOYU, 20).bitir(), yerlestir(0.25, 0.2, 0, 0, 0, -PI / 2)); for (let i = 0; i < 4; i++) s.ekle(sekil().kutu(0, 0.1, 0, 0.02, 0.16, 0.06, 0.01, SARI).bitir(), yerlestir(0.34, 0.2, 0, (i / 4) * 2 * PI + 0.4)); return s.bitir();
}
const TEKER = () => { const l = lastikModeli(5, 0.6, 14); return sekil().ekle(l.kaucuk, yan(0)).ekle(l.jant, yan(0), 0xdfe5ea).bitir(); };
/** Burnu +x yönünde küçük araba. */
export function araba(renk = SARI) {
  const s = sekil().kutu(0, 0.2, 0, 0.78, 0.16, 0.38, 0.06, renk).kutu(-0.04, 0.31, 0, 0.46, 0.18, 0.33, 0.07, renk).kutu(-0.04, 0.325, 0, 0.475, 0.105, 0.3, 0.04, 0x20303a).kutu(-0.04, 0.325, 0, 0.4, 0.105, 0.345, 0.04, 0x20303a).kutu(-0.04, 0.32, 0, 0.05, 0.13, 0.35, 0.01, renk).kutu(0, 0.13, 0, 0.8, 0.05, 0.36, 0.02, 0x2a2e33); const t = TEKER();
  for (const x of [-0.24, 0.25]) for (const z of [-1, 1]) s.ekle(t, yerlestir(x, 0.11, z * 0.175, 0, z < 0 ? PI : 0, 0, 0.11)); for (const z of [-0.13, 0.13]) s.kutu(0.385, 0.215, z, 0.03, 0.05, 0.07, 0.012, [1, 0.95, 0.75, 0.6]).kutu(-0.385, 0.215, z, 0.03, 0.045, 0.07, 0.012, [0.9, 0.15, 0.1, 0.4]); return s.bitir();
}
export function garaj() {
  const D = 0xf2eee4; const s = sekil().kutu(0, 0.24, -0.02, 0.74, 0.48, 0.5, 0.02, D).levha([[-0.43, 0.46], [0.43, 0.46], [0, 0.72]], -0.02, 0.6, 0x2b3036).levha([[-0.33, 0.47], [0.33, 0.47], [0, 0.665]], 0.29, 0.02, SARI).kutu(0, 0.02, 0.27, 0.6, 0.02, 0.1, 0, 0x8b8f94).kutu(0, 0.185, 0.235, 0.5, 0.35, 0.02, 0, 0x565e66);
  for (let i = 0; i < 6; i++) s.kutu(0, 0.045 + i * 0.056, 0.245, 0.48, 0.046, 0.025, 0.008, SARI); s.kutu(0, 0.555, 0.305, 0.2, 0.07, 0.01, 0, 0x191919).kutu(-0.372, 0.3, 0, 0.01, 0.14, 0.18, 0, [1, 0.85, 0.5, 0.5]).kutu(0.372, 0.3, 0, 0.01, 0.14, 0.18, 0, [1, 0.85, 0.5, 0.5]); return s.bitir();
}
export const PARCA_MODEL = [vida, somun, yay, buji, disli, piston, fren, direksiyon, motor, araba, garaj];
