// Garaj — Kapak Maçı'nın kamerası: masaya hafif eğik bakar; sahanın dört kenarı, çerçevesi ve kaleler hep ekrana sığar.
import { EN, BOY, KALE, DERIN } from '../masa/kapak.js';
import { carp4, bakis } from '../oyunlar/gece/motor.js';
import { ters4, uygula } from '../uc/matris.js';

export const PAY = DERIN; // kale arkası boşluğu
export const TAHTA = 17; // çerçevenin eni
export const YUK = 13; // çerçevenin yüksekliği
const EGIM = 0.4; const UZAK = 1250;
/** Ekrana sığması gereken köşeler (sahne: x sağa, −y aşağı, z yukarı). */
export const CERCEVE = [0, YUK].flatMap((z) => [[-TAHTA, TAHTA], [EN + TAHTA, TAHTA], [-TAHTA, -BOY - TAHTA], [EN + TAHTA, -BOY - TAHTA], ...KALE.flatMap((x) => [[x, PAY + 4], [x, -BOY - PAY - 4]])].map(([x, y]) => [x, y, z]));

/** en, boy: tuval; ust, alt: yazılara ayrılan boşluk (hepsi CSS pikseli). */
export function kapakKamera({ en, boy, ust = 0, alt = 0, yan = 3 }) {
  const orta = [EN / 2, -BOY / 2, 0]; const goz = [EN / 2, orta[1] - Math.sin(EGIM) * UZAK, Math.cos(EGIM) * UZAK]; const V = bakis(goz, orta);
  let [x0, x1, y0, y1] = [1e9, -1e9, 1e9, -1e9]; for (const [x, y, z] of CERCEVE) { const w = -(V[2] * x + V[6] * y + V[10] * z + V[14]); const a = (V[0] * x + V[4] * y + V[8] * z + V[12]) / w; const b = (V[1] * x + V[5] * y + V[9] * z + V[13]) / w; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
  const k = Math.min((en - 2 * yan) / (x1 - x0), Math.max(40, boy - ust - alt) / (y1 - y0)); // piksel / birim
  const fx = (2 * k) / en; const fy = (2 * k) / boy; const ox = -fx * (x0 + x1) / 2; const oy = 1 - (ust + boy - alt) / boy - fy * (y0 + y1) / 2; const [n, f] = [300, 4000];
  const pv = carp4(new Float32Array([fx, 0, 0, 0, 0, fy, 0, 0, -ox, -oy, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]), V); const T = ters4(pv);
  return {
    pv, goz,
    ekran: (p) => { const [x, y] = uygula(pv, p); return [((x + 1) * en) / 2, ((1 - y) * boy) / 2]; },
    /** Ekran pikselinden saha yerine: [x, y] (y aşağı büyür). */
    saha: (px, py) => { const ex = (2 * px) / en - 1; const ey = 1 - (2 * py) / boy; const a = uygula(T, [ex, ey, -1]); const b = uygula(T, [ex, ey, 1]); const t = a[2] / (a[2] - b[2]); return [a[0] + (b[0] - a[0]) * t, -(a[1] + (b[1] - a[1]) * t)]; },
  };
}
