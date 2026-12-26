// Garaj 3B — grubun gerçek garajı: krem sıvalı duvar, koyu parke taşı, kahverengi kadife kanepe, yeşil ve mor plastik koltuklar, katlanır masa, ısıtıcı, motor, koliler.
import { sekil } from './sekil.js';
import { yerlestir } from './matris.js';
import { koltukAgi } from './garaj-esya.js';

const PI = Math.PI; const KREM = 0xe9dfc6; const KOYU = 0x24262b; const MAVI = 0x4f86a6;
export const DUVAR = 0xd8d0ba;
export const YESIL = 0x7ddc6a;
export const MOR = 0x6b4a94;

/** Kahverengi, yer yer koyulaşan kadife kanepe; kolları siyah, bir ucunda aynı kumaştan yastık. */
export function bizimKanepe(en = 3) {
  const s = sekil().ekle(koltukAgi(en, 0x2f2622, 0x9a5c32, []), yerlestir(0, 0, 0)); const n = Math.round(en * 7);
  for (let i = 0; i < n; i++) { const x = (((i * 0.618) % 1) - 0.5) * (en - 0.35); const h = ((i * 37) % 17) / 17; const r = i % 3 ? 0x70401f : 0xb87443; s.kure(x, 0.7 + h * 0.38, -0.142, 0.1 + 0.07 * h, 0.06 + 0.05 * (1 - h), 0.012, r, 4, 9); if (i % 2) s.kure(x, 0.588, -0.05 + h * 0.42, 0.13 + 0.06 * h, 0.01, 0.07 + 0.04 * h, r, 4, 9); }
  return s.ekle(sekil().kutu(0, 0, 0, 0.5, 0.46, 0.18, 0.09, 0x7d4824).kure(0.06, 0.05, 0.088, 0.13, 0.09, 0.012, 0x5e3519, 4, 9).bitir(), yerlestir(en / 2 - 0.32, 0.82, 0.02, -0.25, 0, -0.3)).bitir();
}
/** Tek parça plastik bahçe koltuğu; önü +z'ye bakar. */
export function plastikKoltuk(r = YESIL) {
  const s = sekil().kutu(0, 0.5, 0.04, 0.74, 0.07, 0.68, 0.03, r); for (let i = 0; i < 5; i++) s.kutu(0, 0.538, -0.16 + i * 0.1, 0.5, 0.012, 0.045, 0, r); // oturaktaki ızgara
  for (const x of [-1, 1]) {
    s.cubuk([x * 0.34, 0.5, 0.33], [x * 0.43, 0.03, 0.42], 0.045, r, 8).cubuk([x * 0.32, 0.5, -0.27], [x * 0.41, 0.03, -0.42], 0.045, r, 8).kutu(x * 0.43, 0.015, 0.42, 0.11, 0.03, 0.11, 0.012, r).kutu(x * 0.41, 0.015, -0.42, 0.11, 0.03, 0.11, 0.012, r);
    s.cubuk([x * 0.35, 0.5, 0.34], [x * 0.44, 0.83, 0.33], 0.04, r, 8).kutu(x * 0.44, 0.85, 0.02, 0.12, 0.05, 0.74, 0.025, r).cubuk([x * 0.33, 0.5, -0.27], [x * 0.38, 1.12, -0.43], 0.045, r, 8);
  }
  let once = null; for (let i = 0; i <= 10; i++) { const a = (i / 10) * PI; const p = [-Math.cos(a) * 0.38, 1.12 + Math.sin(a) * 0.17, -0.43 - Math.sin(a) * 0.035]; if (once) s.cubuk(once, p, 0.047, r, 8); once = p; }
  for (let i = -2; i <= 2; i++) s.cubuk([i * 0.12, 0.52, -0.29], [i * 0.135, 1.27 - Math.abs(i) * 0.035, -0.455], 0.032, r, 6); return s.bitir();
}
/** Desenli karton bardak: altı kahverengi, üstü benekli. */
const karton = () => { const s = sekil().torna([[0, 0], [0.056, 0], [0.062, 0.06], [0.076, 0.17], [0.08, 0.175], [0.074, 0.178], [0.066, 0.13], [0, 0.13]], [0x7a4a33, 0x7a4a33, 0xfaf5ec, 0xffffff, 0xffffff, 0xf2ebdf, 0xa8431f], 18); for (let i = 0; i < 12; i++) { const a = i * 2.4; const y = 0.075 + (i % 3) * 0.03; const r = 0.0635 + (y - 0.06) * 0.127; s.kure(Math.sin(a) * r, y, Math.cos(a) * r, 0.009, 0.009, 0.009, i % 2 ? 0x7a4a33 : 0x3f2a20, 3, 5); } return s.bitir(); };
/** Küçük yeşil cam soda şişesi. */
const soda = () => sekil().torna([[0, 0], [0.05, 0], [0.057, 0.02], [0.057, 0.07], [0.0585, 0.072], [0.0585, 0.15], [0.055, 0.155], [0.022, 0.25], [0.022, 0.29], [0.028, 0.292], [0.028, 0.315], [0, 0.315]], [0x1f8a46, 0x1f8a46, 0x2a9d54, 0xf4f1e6, 0xf4f1e6, 0x2a9d54, 0x2a9d54, 0x2a9d54, 0xd9dde0, 0xd9dde0, 0xd9dde0], 16).bitir();
/** Açık dizüstü; ekranı +z'ye bakar ve ışır. */
const dizustu = () => { const s = sekil().kutu(0, 0.012, 0, 0.52, 0.024, 0.36, 0.01, 0x3a3f48).kutu(0, 0.026, -0.04, 0.45, 0.006, 0.18, 0, 0x1a1c21).kutu(0, 0.026, 0.12, 0.15, 0.005, 0.08, 0, 0x565d68); return s.ekle(sekil().kutu(0, 0.17, 0, 0.52, 0.34, 0.02, 0.01, 0x3a3f48).kutu(0, 0.175, 0.012, 0.475, 0.285, 0.004, 0, [0.62, 0.84, 1, 0.8]).kutu(0, 0.2, 0.016, 0.12, 0.16, 0.003, 0, [0.16, 0.32, 0.86, 0.8]).kure(0, 0.215, 0.018, 0.03, 0.03, 0.003, [1, 0.82, 0.25, 0.9], 5, 10).bitir(), yerlestir(0, 0.02, -0.175, -0.24)).bitir(); };
/** Çevresinde toplandığımız yuvarlak katlanır masa: ortada dizüstü, çevresinde karton bardaklar, sodalar, gazoz ve çekirdek. */
const masa = () => {
  const s = sekil().torna([[0, 0.8], [0.68, 0.8], [0.72, 0.82], [0.72, 0.85], [0.69, 0.865], [0, 0.865]], KREM, 40); for (const z of [-0.26, 0.26]) s.cubuk([-0.46, 0.03, z], [0.38, 0.8, z], 0.026, 0xd9ceb2, 8).cubuk([0.46, 0.03, z * 0.8], [-0.38, 0.8, z * 0.8], 0.026, 0xd9ceb2, 8); for (const [x, z] of [[-0.46, 0.26], [0.46, 0.21]]) s.cubuk([x, 0.03, -z], [x, 0.03, z], 0.026, 0xd9ceb2, 8);
  s.ekle(dizustu(), yerlestir(0.1, 0.865, -0.12, 0, -0.18)).ekle(gazoz(), yerlestir(-0.36, 0.865, -0.3)); for (const [x, z] of [[-0.42, 0.02], [-0.3, 0.42], [-0.08, 0.5], [0.3, 0.44], [0.56, 0.16], [0.5, -0.32]]) s.ekle(karton(), yerlestir(x, 0.865, z, 0, x * 5)); for (const [x, z] of [[-0.52, 0.22], [-0.4, 0.24]]) s.ekle(soda(), yerlestir(x, 0.865, z));
  for (let i = 0; i < 12; i++) s.kure(0.12 + 0.09 * Math.cos(i * 2.4), 0.872, 0.32 + 0.08 * Math.sin(i * 2.4), 0.022, 0.009, 0.012, i % 3 ? 0x3a332e : 0xe0d6c2, 4, 6); return s.bitir();
};
/** Büyük gazoz şişesi; etiketi bizim. */
const gazoz = () => sekil().torna([[0, 0], [0.09, 0], [0.105, 0.03], [0.105, 0.13], [0.108, 0.135], [0.108, 0.27], [0.105, 0.275], [0.1, 0.33], [0.035, 0.44], [0.035, 0.47]], [0xb9d6d2, 0xb9d6d2, 0xc6dfdb, 0xd8302f, 0xd8302f, 0xd8302f, 0xc6dfdb, 0xc6dfdb, 0xc6dfdb], 22).torna([[0, 0.465], [0.045, 0.465], [0.045, 0.52], [0, 0.52]], 0xd8302f, 16).torna([[0.1095, 0.18], [0.1095, 0.215]], 0xfffaf0, 22).bitir();
/** Bej üflemeli ısıtıcı; ızgarasının arkası kor gibi yanar. */
const isitici = () => {
  const B = 0xb7a695; const s = sekil().kutu(0, 0.31, 0, 0.56, 0.52, 0.3, 0.12, B).ekle(sekil().torna([[0.28, -0.15], [0.28, 0.15]], B, 30).torna([[0, -0.15], [0.28, -0.15]], B, 30).torna([[0.28, 0.15], [0, 0.15]], B, 30).bitir(), yerlestir(0, 0.46, 0, PI / 2)).ekle(sekil().torna([[0.21, 0], [0, 0.004]], [1, 0.42, 0.14, 0.85], 28).bitir(), yerlestir(0, 0.42, 0.152, PI / 2));
  for (const r of [0.215, 0.15, 0.085]) s.simit(0, 0.42, 0.162, r, 0.011, 0x6f6358); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI; s.cubuk([-Math.cos(a) * 0.21, 0.42 - Math.sin(a) * 0.21, 0.162], [Math.cos(a) * 0.21, 0.42 + Math.sin(a) * 0.21, 0.162], 0.008, 0x6f6358, 5); }
  for (const x of [-0.13, 0.13]) s.kure(x, 0.12, 0.155, 0.045, 0.045, 0.035, 0xe9dccb, 8, 12); for (const x of [-0.2, 0.2]) s.kutu(x, 0.03, 0, 0.09, 0.06, 0.3, 0.02, 0x6f6358); return s.bitir();
};
/** Beyaz motor: siyah sele, ayna, gidon; yandan durur, önü +x'e bakar. */
const motor = () => {
  const B = 0xf3f2ee; const s = sekil(); for (const x of [-0.72, 0.78]) s.simit(x, 0.33, 0, 0.27, 0.075, KOYU).ekle(sekil().torna([[0, -0.04], [0.19, -0.04], [0.19, 0.04], [0, 0.04]], 0xb9bec4, 20).bitir(), yerlestir(x, 0.33, 0, PI / 2));
  s.cubuk([0.78, 0.33, 0.1], [0.55, 1.08, 0.06], 0.035, 0x9aa1a8, 8).cubuk([0.78, 0.33, -0.1], [0.55, 1.08, -0.06], 0.035, 0x9aa1a8, 8).ekle(sekil().kutu(0, 0, 0, 0.2, 0.78, 0.4, 0.09, B).bitir(), yerlestir(0.52, 0.72, 0, 0, 0, 0.28)).kutu(0.78, 0.62, 0, 0.5, 0.06, 0.2, 0.03, B);
  s.kutu(0.05, 0.42, 0, 0.8, 0.16, 0.34, 0.06, KOYU).kutu(-0.5, 0.66, 0, 0.88, 0.36, 0.36, 0.13, B).kutu(-0.42, 0.52, 0, 0.6, 0.2, 0.38, 0.05, 0x3a3d44).ekle(sekil().kutu(0, 0, 0, 1.02, 0.15, 0.36, 0.07, 0x1d1f24).bitir(), yerlestir(-0.42, 0.9, 0, 0, 0, 0.05)).kutu(-0.98, 0.76, 0, 0.09, 0.12, 0.22, 0.03, 0xd8302f);
  s.kutu(0.42, 1.12, 0, 0.26, 0.2, 0.42, 0.08, KOYU).kure(0.6, 1.02, 0, 0.09, 0.12, 0.14, [1, 0.96, 0.8, 0.5], 10, 16).cubuk([0.36, 1.2, -0.4], [0.36, 1.2, 0.4], 0.024, 0x2b2e34, 8); for (const z of [-1, 1]) s.cubuk([0.36, 1.2, z * 0.28], [0.36, 1.2, z * 0.44], 0.038, 0x16181c, 10).cubuk([0.38, 1.2, z * 0.24], [0.34, 1.46, z * 0.34], 0.014, 0x2b2e34, 6).ekle(sekil().kure(0, 0, 0, 0.035, 0.085, 0.11, KOYU, 8, 14).kure(-0.022, 0, 0, 0.022, 0.07, 0.093, 0xb9d0da, 8, 14).bitir(), yerlestir(0.34, 1.5, z * 0.37));
  return s.cubuk([-0.95, 0.42, -0.24], [0.02, 0.36, -0.24], 0.055, 0xaeb4ba, 10).cubuk([-0.1, 0.36, 0.14], [-0.02, 0.02, 0.34], 0.022, 0x3a3d44, 6).bitir();
};
/** Kanepenin arkasındaki koliler ve beyaz boru kangalı. */
const koliler = () => {
  const K = 0xb58a5c; const s = sekil(); for (let i = 0; i < 4; i++) s.simit(0.5, 1.5, -0.24 + (i % 2) * 0.07, 0.62 - i * 0.07, 0.035, 0xf1eee4); s.cubuk([0.5, 0, -0.22], [0.5, 0.9, -0.22], 0.03, 0xd9d4c4, 6);
  const koli = (w, h, d) => sekil().kutu(0, 0, 0, w, h, d, 0.015, K).kutu(-w / 2 + 0.05, 0, 0, 0.11, h + 0.006, d + 0.006, 0.01, MAVI).kutu(w / 2 - 0.05, 0, 0, 0.11, h + 0.006, d + 0.006, 0.01, MAVI).kutu(0, h * 0.24, d / 2 + 0.003, w * 0.3, h * 0.16, 0.004, 0, 0xf4efe4).kutu(0, -h * 0.12, d / 2 + 0.003, w * 0.44, h * 0.05, 0.004, 0, 0x7d5a38).kutu(0, -h * 0.24, d / 2 + 0.003, w * 0.3, h * 0.05, 0.004, 0, 0x7d5a38).bitir();
  return s.kutu(0, 0.45, 0.02, 1.3, 0.9, 0.44, 0.015, 0xa87d50).ekle(koli(1.3, 0.74, 0.44), yerlestir(0, 1.27, 0.02)).ekle(koli(1.14, 0.62, 0.36), yerlestir(-0.12, 1.98, 0.02, 0, 0, -0.52)).bitir();
};
/** Kış için mavi poşete sarılmış iki ayaklı vantilatör. */
const vantilatorler = () => {
  const s = sekil(); for (const [x, h, r, c] of [[-0.28, 2.05, 0.36, KOYU], [0.3, 1.66, 0.3, 0xf1eee4]]) { s.cubuk([x, 0.05, 0], [x, h - r, 0], 0.034, c, 8); for (const a of [0.6, 2.2]) s.cubuk([x - Math.cos(a) * 0.3, 0.035, -Math.sin(a) * 0.22], [x + Math.cos(a) * 0.3, 0.035, Math.sin(a) * 0.22], 0.034, c, 6); s.yuzey(14, 22, (u, w) => { const f = u * PI; const t = w * 2 * PI; const k = 1 + 0.045 * Math.sin(t * 7) * Math.sin(f); return [x + r * k * Math.sin(f) * Math.cos(t), h + r * 1.12 * Math.cos(f), r * 0.6 * k * Math.sin(f) * Math.sin(t)]; }, MAVI).torna([[0.05, 0], [0.1, -0.1], [0, -0.1]], 0x3f7391, 12, x, h - r * 1.1, 0); } return s.bitir();
};
export const ESYALAR = { masa, isitici, motor, koliler, vantilatorler, gazoz };
/** Koyu parke taşı zemin; üstü y = 0, en x boy, ortası (0, 0, 0). */
export function parkeZemin(en, boy) {
  const s = sekil().kutu(0, -0.03, 0, en, 0.04, boy, 0, 0x2f2c2a); const R = [0x4b4744, 0x545049, 0x45413f, 0x4f4a4a]; const nz = Math.round(boy / 0.36); const nx = Math.round(en / 0.66); const w = en / nx; const d = boy / nz;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const kay = j % 2 ? w / 2 : 0; const x = -en / 2 + w * (i + 0.5) + kay; const g = Math.min(w, en / 2 - (x - w / 2)) - 0.03; if (g < 0.08) continue; s.kutu(x - w / 2 + (g + 0.03) / 2, -0.012, -boy / 2 + d * (j + 0.5), g, 0.024, d - 0.03, 0, R[(i * 7 + j * 5) % 4]); } return s.bitir();
}
