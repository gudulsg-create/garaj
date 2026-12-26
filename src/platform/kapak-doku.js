// Garaj — Kapak Maçı'nın boyaları: çuha saha, dökülmüş gazoz, sehpa ahşabı ve kapak yüzleri. Hepsi tuvale kodla çizilir.
import { EN, BOY, KALE, yaricap } from '../masa/kapak.js';
import { PAY } from './kapak-kamera.js';

const rast = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
export const TAKIM_RENK = [['#d8281d', '#ff6a55', '#8d120c'], ['#1c5fc0', '#5fa0ff', '#0d356f']];

/** Dökülmüş gazoz: kenarı dalgalı, kehribar renkli, köpüklü birikinti. Merkezi (x, y), yarıçapı r. */
function gazozCiz(c, x, y, r, r0) {
  c.save(); c.translate(x, y); const yol = (o) => { c.beginPath(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; const q = r * o * (0.965 + 0.035 * Math.sin(a * 5 + x) + 0.02 * Math.sin(a * 3 + y)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
  yol(1.02); c.fillStyle = '#04200f99'; c.fill(); yol(1); const g = c.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, '#e58a1c'); g.addColorStop(0.72, '#c96a0f'); g.addColorStop(0.93, '#a94f08'); g.addColorStop(1, '#ffc766'); c.fillStyle = g; c.fill();
  c.save(); yol(0.98); c.clip(); for (let i = 0; i < 26; i++) { const a = r0() * 6.28; const u = r * (0.62 + 0.36 * r0()); const b = 0.7 + r0() * 1.6; c.beginPath(); c.arc(Math.cos(a) * u, Math.sin(a) * u, b, 0, 7); c.fillStyle = '#fff3d680'; c.fill(); c.lineWidth = 0.4; c.strokeStyle = '#fffdf6'; c.stroke(); }
  c.beginPath(); c.arc(-r * 0.12, -r * 0.12, r * 0.68, 3.5, 4.7); c.lineWidth = r * 0.12; c.lineCap = 'round'; c.strokeStyle = '#ffffff70'; c.stroke(); c.restore();
  for (const [a, u, b] of [[0.6, 1.2, 3.4], [2.7, 1.16, 2.2], [4.4, 1.22, 2.8]]) { c.beginPath(); c.arc(Math.cos(a) * r * u, Math.sin(a) * r * u, b, 0, 7); c.fillStyle = '#d2760f'; c.fill(); }
  c.restore();
}
/** Çuha saha: biçilmiş şeritler, iplik dokusu, beyaz çizgiler ve kaygan gazoz. */
export function sahaCiz(c, yag) {
  const r = rast(4711); const H = BOY + 2 * PAY; c.fillStyle = '#17753c'; c.fillRect(0, -PAY, EN, H); for (let i = 0; i < 10; i++) { c.fillStyle = i % 2 ? '#1c8445' : '#136a35'; c.fillRect(0, (i * BOY) / 10, EN, BOY / 10 + 0.5); }
  for (let k = 0; k < 9000; k++) { const x = r() * EN; const y = -PAY + r() * H; c.fillStyle = k % 2 ? '#ffffff0d' : '#00000014'; c.fillRect(x, y, 0.6 + r() * 0.8, 1.4 + r() * 2.4); }
  const g = c.createRadialGradient(EN / 2, BOY / 2, 60, EN / 2, BOY / 2, 300); g.addColorStop(0, '#ffffff1a'); g.addColorStop(1, '#00140a4d'); c.fillStyle = g; c.fillRect(0, -PAY, EN, H);
  c.strokeStyle = '#f7fbf2'; c.fillStyle = '#f7fbf2'; c.lineCap = 'butt'; c.lineJoin = 'miter'; c.lineWidth = 2.6; c.globalAlpha = 0.93; const cizgi = (f) => { c.beginPath(); f(); c.stroke(); };
  cizgi(() => c.rect(9, 9, EN - 18, BOY - 18)); cizgi(() => { c.moveTo(9, BOY / 2); c.lineTo(EN - 9, BOY / 2); }); cizgi(() => c.arc(EN / 2, BOY / 2, 44, 0, 7)); c.beginPath(); c.arc(EN / 2, BOY / 2, 4, 0, 7); c.fill();
  for (const s of [1, -1]) { const y = s > 0 ? 9 : BOY - 9; cizgi(() => c.rect(64, Math.min(y, y + s * 66), 172, 66)); cizgi(() => c.rect(100, Math.min(y, y + s * 28), 100, 28)); c.beginPath(); c.arc(EN / 2, y + s * 48, 2.6, 0, 7); c.fill(); cizgi(() => c.arc(EN / 2, y + s * 48, 34, s > 0 ? 0.56 : Math.PI + 0.56, s > 0 ? Math.PI - 0.56 : 2 * Math.PI - 0.56)); for (const x of [9, EN - 9]) cizgi(() => c.arc(x, y, 9, x < 50 ? (s > 0 ? 0 : -Math.PI / 2) : s > 0 ? Math.PI / 2 : Math.PI, x < 50 ? (s > 0 ? Math.PI / 2 : 0) : s > 0 ? Math.PI : Math.PI * 1.5)); }
  c.globalAlpha = 1; for (const y of [-PAY, BOY]) { c.fillStyle = '#0c3f22'; c.fillRect(KALE[0], y, KALE[1] - KALE[0], PAY); }
  const golge = (x, y, w, h, a, b, e, f) => { const q = c.createLinearGradient(a, b, e, f); q.addColorStop(0, '#00150a80'); q.addColorStop(1, '#00150a00'); c.fillStyle = q; c.fillRect(x, y, w, h); }; golge(0, 0, 12, BOY, 0, 0, 12, 0); golge(EN - 12, 0, 12, BOY, EN, 0, EN - 12, 0);
  for (const [x, y, q] of yag) gazozCiz(c, x, y, q, r);
}
export function sahaDokusu(yag, K = 3) { const t = document.createElement('canvas'); t.width = EN * K; t.height = (BOY + 2 * PAY) * K; const z = t.getContext('2d'); z.scale(K, K); z.translate(0, PAY); sahaCiz(z, yag); return t; }
/** Sehpanın tahtaları. */
export function ahsapDokusu() {
  const t = document.createElement('canvas'); t.width = t.height = 1024; const c = t.getContext('2d'); const r = rast(99); const n = 7; const h = 1024 / n;
  for (let i = 0; i < n; i++) {
    c.save(); c.beginPath(); c.rect(0, i * h, 1024, h); c.clip(); c.fillStyle = ['#8a5230', '#7c4728', '#94593a', '#824b2a', '#8e5531', '#764223', '#895030'][i]; c.fillRect(0, i * h, 1024, h); const bx = r() * 1024; const by = (i + 0.3 + r() * 0.4) * h;
    for (let k = 0; k < 46; k++) { const y0 = i * h + r() * h; const a = 2 + r() * 7; const f = r() * 6; c.beginPath(); for (let x = 0; x <= 1024; x += 32) { const u = Math.exp(-(((x - bx) / 110) ** 2)); c.lineTo(x, y0 + Math.sin(x / 170 + f) * a + u * (y0 > by ? 1 : -1) * 13); } c.strokeStyle = k % 3 ? '#3a1c0c2e' : '#e0a4702b'; c.lineWidth = 0.8 + r() * 2.4; c.stroke(); }
    if (i % 2) { for (let q = 4; q > 0; q--) { c.beginPath(); c.ellipse(bx, by, q * 7, q * 4, 0, 0, 7); c.strokeStyle = '#33170a80'; c.lineWidth = 2; c.stroke(); } c.fillStyle = '#2b1207b0'; c.beginPath(); c.ellipse(bx, by, 7, 4, 0, 0, 7); c.fill(); }
    c.fillStyle = '#1e0d05c0'; c.fillRect(0, i * h, 1024, 3.5); c.fillStyle = '#ffd0a033'; c.fillRect(0, i * h + 3.5, 1024, 2); c.restore();
  }
  return t;
}
const yildiz = (c, r) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2; const q = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); };
const simsek = (c, r) => { c.beginPath(); for (const [x, y] of [[0.22, -1], [-0.62, 0.16], [-0.06, 0.16], [-0.24, 1], [0.62, -0.2], [0.06, -0.2]]) c.lineTo(x * r, y * r); c.closePath(); };
/** Kapağın yüzü, merkezi (0, 0), yarıçapı R. Kaleci: oyuncunun fotoğrafı; ötekiler takım amblemi (yıldız ya da şimşek). */
export function yuzCiz(c, R, tk, kaleci, kafa) {
  const [a, b, d] = TAKIM_RENK[tk]; const g = c.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R); g.addColorStop(0, b); g.addColorStop(0.55, a); g.addColorStop(1, d); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill();
  if (kaleci && kafa) { c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(0, 0, R * 0.86, 0, 7); c.fill(); kafa.ciz(c, R * 0.76); return; }
  c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(0, 0, R * 0.84, 0, 7); c.fill(); c.fillStyle = a; c.beginPath(); c.arc(0, 0, R * 0.74, 0, 7); c.fill(); (tk ? simsek : yildiz)(c, R * 0.6); c.fillStyle = '#fffaf0'; c.fill();
}
/** Düz (3B olmayan) çizim için kapak. */
export function kapakCiz(c, x, y, i, soluk, kafa) {
  const r = yaricap(i); const tk = i < 4 ? 0 : 1; c.save(); c.translate(x, y); c.fillStyle = '#0006'; c.beginPath(); c.arc(1.5, 3, r, 0, 7); c.fill(); if (soluk) c.globalAlpha = 0.8;
  c.beginPath(); for (let k = 0; k < 42; k++) { const q = (k * Math.PI) / 21; const u = k % 2 ? r : r - 2.4; c.lineTo(u * Math.cos(q), u * Math.sin(q)); } c.closePath(); c.fillStyle = TAKIM_RENK[tk][2]; c.fill(); yuzCiz(c, r - 3.6, tk, i % 4 === 0, kafa); c.restore();
}
