// Garaj — Gece Postası'nın sonsuz şehri. Her bölge (pist + şehir) kutulardan ve ışık noktalarından kurulur; x bölge başına göredir.
// Kutu: orta x, taban y, orta z, en, boy, derinlik, renk 3, tür, tohum. Nokta: x, y, z, çap, renk 3, yanıp sönme.
import { ARALIK, PIST, rastgele } from './gece.js';

export const KUTU = 11;
export const NOKTA = 8;
export const TUR = { bina: 0, duz: 1, isik: 2, yol: 3, pist: 4 };

const CEPHE = [[0.16, 0.2, 0.36], [0.22, 0.2, 0.38], [0.13, 0.24, 0.36], [0.27, 0.19, 0.31], [0.18, 0.18, 0.3], [0.12, 0.2, 0.3], [0.3, 0.22, 0.27]];
const SICAK = [1, 0.72, 0.36];
const NEON = [1, 0.34, 0.5];
// 5×5 tabela harfleri
const HARF = { G: '0111110000101111000101111', A: '0111010001111111000110001', R: '1111010001111101001010001', J: '0011100010000101001001100', P: '1111010001111101000010000', O: '0111010001100011000101110', S: '0111110000011100000111110', T: '1111100100001000010000100' };

export function sehirKur(bolge, n, tohum) {
  const r = rastgele(Math.imul(tohum + 77, n + 3) ^ 0x51ab); const k = []; const p = [];
  const kutu = (x, y, z, w, h, d, renk, tur = TUR.duz, t = r()) => k.push(x, y, z, w, h, d, renk[0], renk[1], renk[2], tur, t);
  const isik = (x, y, z, cap, renk, yanson = 0) => p.push(x, y, z, cap, renk[0], renk[1], renk[2], yanson);
  const sec = (l) => l[Math.floor(r() * l.length)]; const bas = n * ARALIK;
  const yazi = (s, x, y, z, b, renk) => [...s].forEach((h, i) => { const g = HARF[h]; for (let q = 0; q < 25; q++) if (g[q] === '1') kutu(x + (i * 6 + q % 5) * b, y + (4 - Math.floor(q / 5)) * b, z, b * 0.94, b * 0.94, b * 0.7, renk, TUR.isik); isik(x + (i * 6 + 2) * b, y + 2.5 * b, z + 1, b * 17, renk.map((v) => v * 0.3)); });
  const cati = (x, z, w, h, d, yuksek) => { if (r() < 0.55) kutu(x + (r() - 0.5) * w * 0.4, h, z, 2.4 + r() * 3, 1 + r() * 1.2, 3, [0.2, 0.22, 0.34]); if (yuksek && r() < 0.4) { const b = 5 + r() * 12; kutu(x, h, z, 0.45, b, 0.45, [0.3, 0.32, 0.42]); isik(x, h + b, z, 9, [1, 0.16, 0.13], 1 + r() * 5); } else if (yuksek && r() < 0.25) { kutu(x, h, z, w * 0.55, 4 + r() * 7, d * 0.55, sec(CEPHE), TUR.bina); } };

  kutu(ARALIK / 2, -1, -170, ARALIK, 1, 460, [0.09, 0.1, 0.17]); kutu(ARALIK / 2, -0.95, 18, ARALIK, 1, 15, [0.13, 0.14, 0.2], TUR.yol); // zemin ve cadde
  // uçulan sıra: çarpışılan binalar, gövdeleri mantıktakiyle bire bir; çatıları neonla işaretli
  for (const b of bolge.bina) { const x = b.x - bas + b.w / 2; kutu(x, 0, 0, b.w, b.h, 17, sec(CEPHE), TUR.bina); kutu(x, b.h - 0.5, 0, b.w + 0.5, 0.55, 17.5, [0.42, 0.42, 0.6]); kutu(x, b.h - 0.42, 8.85, b.w + 0.7, 0.42, 0.3, NEON, TUR.isik); kutu(x - b.w / 2 - 0.35, b.h - 0.42, 0, 0.3, 0.42, 17.9, NEON, TUR.isik); if (b.h > 34) { isik(x - b.w / 2, b.h + 0.4, 8, 7, [1, 0.18, 0.14], 1 + r() * 5); isik(x + b.w / 2, b.h + 0.4, 8, 7, [1, 0.18, 0.14], 1 + r() * 5); } }
  // arka sıralar: gittikçe yükselir, hiç kesilmez
  for (const [z, en, taban, artis, d] of [[-34, 20, 9, 26, 20], [-64, 23, 13, 44, 22], [-100, 26, 17, 62, 24], [-150, 32, 20, 88, 30], [-215, 40, 22, 118, 36], [-300, 55, 24, 150, 45]]) {
    let x = r() * 6; while (x < ARALIK) { const w = en * (0.65 + r() * 0.7); let h = taban + artis * r() ** 2.3; if (z === -34 && x < PIST + 20) h = Math.min(h, 24); kutu(x + w / 2, 0, z + (r() - 0.5) * 6, w, h, d, sec(CEPHE), TUR.bina); if (z > -160) cati(x + w / 2, z, w, h, d, h > taban + artis * 0.35); x += w + 1.5 + r() * 7; }
  }
  // öndeki alçak mahalle: dükkânlar, sokak lambaları
  for (let x = 4; x < ARALIK - 8;) { const w = 9 + r() * 9; if (r() < 0.8) { const h = 3.6 + r() * 3.6; kutu(x + w / 2, 0, 41 + r() * 5, w, h, 11, sec(CEPHE), TUR.bina); } x += w + 2 + r() * 6; }
  for (let x = 13; x < ARALIK; x += 26) for (const z of [11.2, 27]) { if (z < 20 && x < PIST + 6) continue; const y = 6.2; kutu(x, 0, z, 0.24, y, 0.24, [0.2, 0.22, 0.32]); kutu(x, y, z + (z < 20 ? 0.9 : -0.9), 0.4, 0.25, 2.2, [0.2, 0.22, 0.32]); kutu(x, y - 0.2, z + (z < 20 ? 1.6 : -1.6), 0.7, 0.2, 0.9, SICAK, TUR.isik); isik(x, y - 0.3, z + (z < 20 ? 1.6 : -1.6), 11, [0.95, 0.6, 0.27]); }

  // pist: kenar ışıkları, yaklaşma ışıkları, istasyon ve kule
  kutu(PIST / 2, -0.9, 0, PIST, 1, 22, [0.15, 0.16, 0.22], TUR.pist);
  for (let x = 0; x <= PIST; x += 16) for (const z of [-11, 11]) { const c = x < 1 ? [0.3, 1, 0.5] : x > PIST - 17 ? [1, 0.25, 0.2] : [1, 0.92, 0.7]; kutu(x, 0.1, z, 0.5, 0.45, 0.5, c, TUR.isik); isik(x, 0.6, z, 6, c); }
  if (n) for (let i = 1; i < 6; i++) isik(-i * 13, 6.2, 0, 7, [0.55, 0.8, 1], -1 - (6 - i) * 0.16); // piste doğru akan ışık
  if (n) { kutu(150, 0, -21, 46, 8, 13, [0.32, 0.24, 0.4], TUR.duz); kutu(150, 1.6, -14.4, 42, 3.4, 0.3, [1, 0.76, 0.42], TUR.isik); for (let i = 0; i < 9; i++) kutu(131 + i * 4.8, 1.4, -14.2, 0.5, 3.8, 0.4, [0.2, 0.17, 0.3]); kutu(150, 8, -21, 48, 0.7, 15, [0.95, 0.42, 0.32]); yazi('POSTA', 138.5, 9.4, -14.5, 0.8, [1, 0.74, 0.3]); } else garaj(kutu, isik, yazi);
  kutu(218, 0, -21, 5, 19, 5, [0.75, 0.72, 0.78]); kutu(218, 6, -21, 5.1, 2.4, 5.1, [0.95, 0.42, 0.32]); kutu(218, 12, -21, 5.1, 2.4, 5.1, [0.95, 0.42, 0.32]); kutu(218, 19, -21, 9, 3.6, 9, [0.5, 0.95, 0.95], TUR.isik); kutu(218, 22.6, -21, 10, 0.8, 10, [0.3, 0.3, 0.44]); isik(218, 25, -21, 12, [1, 0.2, 0.15], 2); isik(218, 21, -16, 20, [0.15, 0.4, 0.42]);
  return { kutu: new Float32Array(k), nokta: new Float32Array(p) };
}

/** Kalkış garajı: ön duvarı yok, yandan içi görünür. */
function garaj(kutu, isik, yazi) {
  const D = [0.36, 0.28, 0.42]; const AC = [0.62, 0.48, 0.5];
  kutu(58, 0.02, -2, 46, 0.12, 22, [0.42, 0.38, 0.46]); kutu(58, 0, -12.6, 46, 12, 0.8, AC); kutu(35, 0, -2.5, 0.8, 12, 20, D); kutu(58, 12, -2.5, 48, 0.9, 21, D); kutu(58, 12.9, -2.5, 44, 0.8, 17, [0.95, 0.42, 0.32]);
  for (let i = 0; i < 6; i++) kutu(35.5 + i * 9, 12.1, 8.1, 0.7, 0.7, 0.7, [1, 0.8, 0.45], 2); for (const x of [46, 58, 70]) { kutu(x, 10.6, -4, 5, 0.3, 1.2, [1, 0.88, 0.62], 2); isik(x, 9.6, -3, 24, [0.42, 0.28, 0.13]); }
  kutu(43, 0, -10.6, 12, 2.6, 2.6, [0.5, 0.33, 0.24]); kutu(43, 2.6, -10.6, 12.6, 0.35, 3, [0.7, 0.5, 0.34]); for (const [x, c] of [[39, [0.9, 0.35, 0.28]], [41.4, [0.25, 0.62, 0.62]], [44, [1, 0.72, 0.25]], [46.6, [0.8, 0.82, 0.9]]]) kutu(x, 2.95, -10.6, 1.4, 1.3, 1.3, c);
  for (const y of [5.4, 7.6]) { kutu(45, y, -11.4, 15, 0.25, 1.6, [0.7, 0.5, 0.34]); for (let i = 0; i < 6; i++) kutu(39 + i * 2.4, y + 0.25, -11.4, 1.1, 0.8 + (i * 7 % 4) * 0.25, 1.1, [[0.9, 0.35, 0.28], [0.25, 0.62, 0.62], [1, 0.72, 0.25]][i % 3]); }
  for (let i = 0; i < 4; i++) kutu(75.5, i * 0.95, -9.4, 3.6, 0.8, 3.6, [0.12, 0.13, 0.18]); for (const [x, y, z, b] of [[66, 0, -10, 2.4], [68.8, 0, -10, 2], [66.6, 2.4, -10, 1.8]]) { kutu(x, y, z, b, b, b, [0.84, 0.6, 0.36]); kutu(x, y, z, b * 0.18, b + 0.03, b + 0.05, [0.95, 0.38, 0.29]); }
  yazi('GARAJ', 52.6, 14.1, 4, 0.62, [0.4, 0.95, 0.95]);
}
