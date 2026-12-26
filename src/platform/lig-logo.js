// Garaj Ligi logosu — kendi çizimimiz: üstü gümüş, altı mor kabartma levha, tek çizgi harflerle GARAJ LİGİ ve altta top.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { topModeli } from './penalti-uc.js';

const PI = Math.PI; const KOSE = 0.44; const PAH = 0.09;
const rgb = (h) => [h >> 16 & 255, h >> 8 & 255, h & 255].map((x) => x / 255);
const gecis = (duraklar, u) => { const i = Math.min(duraklar.length - 2, Math.floor(u * (duraklar.length - 1))); const o = u * (duraklar.length - 1) - i; const [a, b] = [rgb(duraklar[i]), rgb(duraklar[i + 1])]; return [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * o).concat(0); };
/** Levhanın yükseklikle değişen rengi: üst yarı gümüş, alt yarı mor. */
const fon = (y) => (y >= 0 ? gecis([0xc3c5cc, 0xe9eaee, 0xffffff], Math.min(1, y)) : gecis([0x241a55, 0x4a2688, 0x7c4bb4], Math.max(0, 1 + y)));
const yarim = (y) => { const d = Math.abs(y) - (1 - KOSE); return d <= 0 ? 1 : 1 - KOSE + Math.sqrt(Math.max(0, KOSE * KOSE - d * d)); };
const CEVRE = (() => { const l = []; const ic = 1 - KOSE; [[ic, ic, 0], [-ic, ic, 1], [-ic, -ic, 2], [ic, -ic, 3]].forEach(([x, y, q]) => { for (let i = 0; i <= 10; i++) { const a = (q + i / 10) * PI / 2; l.push([x + KOSE * Math.cos(a), y + KOSE * Math.sin(a), Math.cos(a), Math.sin(a)]); } if (q === 1 || q === 3) l.push([q === 1 ? -1 : 1, 0, q === 1 ? -1 : 1, 0]); }); return l; })();

const yay = (x, y, rx, ry, a, b, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * (i / n)) * PI / 180; return [x + rx * Math.cos(t), y + ry * Math.sin(t)]; });
// Harfler 1 birim boyunda; [en, çizgiler]
const HARF = {
  G: [0.9, [[...yay(0.45, 0.5, 0.45, 0.5, 48, 360, 26), [0.52, 0.5]]]],
  A: [0.8, [[[0, 0], ...yay(0.4, 0.6, 0.4, 0.4, 180, 0), [0.8, 0]], [[0, 0.34], [0.8, 0.34]]]],
  R: [0.74, [[[0, 0], [0, 1], ...yay(0.42, 0.72, 0.3, 0.28, 90, -90), [0, 0.44]], [[0.38, 0.44], [0.74, 0]]]],
  J: [0.5, [[[0.5, 1], ...yay(0.25, 0.3, 0.25, 0.3, 0, -170)]]],
  L: [0.52, [[[0, 1], [0, 0], [0.52, 0]]]],
  İ: [0, [[[0, 0], [0, 0.68]], [[0, 1], [0, 1.001]]]],
};
function yazi(s, metin, orta, boy, ara, kalin, z, boya) {
  const l = [...metin].map((h) => HARF[h]); let x = -(l.reduce((t, [en]) => t + en, 0) + ara * (l.length - 1)) * boy / 2;
  for (const [en, cizgi] of l) { for (const c of cizgi) c.forEach(([a, b], i) => { const p = [x + a * boy, orta + (b - 0.5) * boy, z]; const r = boya(b); s.kure(...p, kalin, kalin, kalin, r, 7, 10); if (i) s.cubuk([x + c[i - 1][0] * boy, orta + (c[i - 1][1] - 0.5) * boy, z], p, kalin, r, 10); }); x += (en + ara) * boy; }
}
export function ligLogosu() {
  const s = sekil(); const on = 0.17;
  for (const [a, b] of [[0, 1], [-1, 0]]) s.yuzey(1, 22, (u, w) => { const y = a + (b - a) * w; return [(u * 2 - 1) * yarim(y), y, on]; }, (u, w) => fon(a === 0 ? w : w - 1.0001)).yuzey(1, 22, (u, w) => { const y = a + (b - a) * w; return [(1 - u * 2) * yarim(y), y, -on]; }, (u, w) => fon(a === 0 ? w : w - 1.0001));
  const n = CEVRE.length; const nokta = (u) => { const k = u * n; const i = Math.floor(k) % n; const o = k - Math.floor(k); const [p, q] = [CEVRE[i], CEVRE[(i + 1) % n]]; return p.map((v, j) => v + (q[j] - v) * o); };
  s.yuzey(n, 8, (u, w) => { const [x, y, a, b] = nokta(u); const t = PI * (1 - w); return [x + a * PAH * Math.sin(t), y + b * PAH * Math.sin(t), on * Math.cos(t)]; }, (u) => fon(nokta(u)[1]));
  yazi(s, 'GARAJ', 0.45, 0.36, 0.24, 0.043, on + 0.03, (b) => gecis([0x2a1a63, 0x5a2ea0, 0x7a3fc0], Math.min(1, Math.max(0, b))));
  yazi(s, 'LİGİ', -0.27, 0.32, 0.34, 0.038, on + 0.03, (b) => gecis([0xd4d6de, 0xffffff], Math.min(1, Math.max(0, b))));
  return s.ekle(topModeli(), yerlestir(0, -0.72, on + 0.06, 0.3, 0.4, 0, 0.17)).bitir();
}
