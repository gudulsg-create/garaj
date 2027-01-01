// Garaj — bilardonun boyaları: çuha, numaralı toplar, garajın zemini ve masanın altındaki kilim. Hepsi tuvale kodla çizilir.
import { EN, BOY, DELIK, MUTFAK, NOKTA } from '../masa/bilardo-fizik.js';

export const TOP_RENK = ['#f7f2e4', '#f2b81e', '#1d4fb8', '#d5281f', '#5d2c8c', '#ee7619', '#14834a', '#7f1d25', '#17181c'];
export const UC_RENK = ['#f7f2e4', '#f2b81e', '#cf241c'];
export const topRengi = (n, tur = 8) => (tur === 3 ? UC_RENK[n] : TOP_RENK[n > 8 ? n - 8 : n]);
export const CUHA_PAY = 7; // çuhanın bandın altına giren payı
const rast = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
const tuval = (w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; return [t, t.getContext('2d')]; };

/** Masa çuhası: iplik dokusu, lambanın ışığı, açılış çizgisi ve deliklerin karanlığı. */
export function cuhaDokusu(delikli) {
  const W = EN + 2 * CUHA_PAY; const H = BOY + 2 * CUHA_PAY; const K = 8; const [t, c] = tuval(W * K, H * K); const r = rast(2027); c.scale(K, K); c.translate(CUHA_PAY, CUHA_PAY); c.fillStyle = delikli ? '#137a49' : '#17658f'; c.fillRect(-CUHA_PAY, -CUHA_PAY, W, H);
  for (let k = 0; k < 26000; k++) { c.fillStyle = k % 2 ? '#ffffff10' : '#00000016'; c.fillRect(-CUHA_PAY + r() * W, -CUHA_PAY + r() * H, 0.15 + r() * 0.2, 0.4 + r() * 0.9); }
  const g = c.createRadialGradient(EN / 2, BOY / 2, 20, EN / 2, BOY / 2, 128); g.addColorStop(0, '#fff6d024'); g.addColorStop(0.55, '#fff6d00c'); g.addColorStop(1, '#00140a78'); c.fillStyle = g; c.fillRect(-CUHA_PAY, -CUHA_PAY, W, H);
  const nokta = (x, y) => { c.fillStyle = '#f4fff4c0'; c.beginPath(); c.arc(x, y, 0.8, 0, 7); c.fill(); }; c.strokeStyle = '#f4fff466'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(0, MUTFAK); c.lineTo(EN, MUTFAK); c.stroke(); nokta(...NOKTA); nokta(EN / 2, MUTFAK); if (!delikli) { nokta(EN / 2, BOY / 2); c.beginPath(); c.arc(EN / 2, MUTFAK, 16, 0, Math.PI); c.stroke(); }
  for (const [x, y, w, h, a, b, e, f] of [[0, 0, 5, BOY, 0, 0, 5, 0], [EN - 5, 0, 5, BOY, EN, 0, EN - 5, 0], [0, 0, EN, 5, 0, 0, 0, 5], [0, BOY - 5, EN, 5, 0, BOY, 0, BOY - 5]]) { const q = c.createLinearGradient(a, b, e, f); q.addColorStop(0, '#00150a8c'); q.addColorStop(1, '#00150a00'); c.fillStyle = q; c.fillRect(x, y, w, h); }
  if (delikli) for (const [x, y, q] of DELIK) { const d = c.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, '#000'); d.addColorStop(0.9, '#050806'); d.addColorStop(1, '#0a2a1a'); c.fillStyle = d; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); }
  return t;
}
/** 3B çuhanın yalnız çizgileri ve noktaları; kumaşı ve ışığı gölgelendirici verir. */
export function cizgiDokusu(delikli) {
  const K = 10; const [t, c] = tuval((EN + 2 * CUHA_PAY) * K, (BOY + 2 * CUHA_PAY) * K); c.scale(K, K); c.translate(CUHA_PAY, CUHA_PAY); const nokta = (x, y) => { c.fillStyle = '#f4f6e8b0'; c.beginPath(); c.arc(x, y, 0.75, 0, 7); c.fill(); }; c.strokeStyle = '#f4f6e852'; c.lineWidth = 0.35; c.beginPath(); c.moveTo(0, MUTFAK); c.lineTo(EN, MUTFAK); c.stroke(); nokta(...NOKTA); nokta(EN / 2, MUTFAK);
  if (!delikli) { nokta(EN / 2, BOY / 2); c.beginPath(); c.arc(EN / 2, MUTFAK, 16, 0, Math.PI); c.stroke(); } return t;
}
/** Yarım topun yüzü (arka yarısı aynı boyayla çizilir): düz, çizgili ya da numarasız. */
export function topDokusu(n, tur) {
  const [t, c] = tuval(256, 256); const renk = topRengi(n, tur); const cizgili = tur === 8 && n > 8; c.fillStyle = cizgili ? '#f9f5ea' : renk; c.fillRect(0, 0, 256, 256); if (cizgili) { c.fillStyle = renk; c.fillRect(0, 128 - 72, 256, 144); }
  if (tur === 8 && n) { c.fillStyle = '#fbf8ef'; c.beginPath(); c.arc(128, 128, 50, 0, 7); c.fill(); c.fillStyle = '#16171a'; c.font = `800 ${n > 9 ? 58 : 70}px Manrope, Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 128, 133); if (n === 6 || n === 9) c.fillRect(108, 164, 40, 6); }
  else for (const [x, y] of [[128, 128], [62, 70], [194, 70], [62, 186], [194, 186]]) { c.fillStyle = tur === 3 && n ? '#ffffffb0' : '#d5281f'; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); }
  return t;
}
