// Garaj Ligi 3B — stat: saha, kaleler, tribün, kareografi, reklam panoları, ışık direkleri. Uzunluk x (105 m), en z (68 m).
import { sekil } from './sekil.js';
import { yerlestir } from './matris.js';
import { ARMA } from '../arma.js';

const PI = Math.PI;
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const zarci = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };

function kaleler() {
  const s = sekil(); const Y = 2.44; const Z = 3.66; const B = 0xffffff; const N = 0xe9eef2;
  for (const d of [-1, 1]) { const x = d * 52.5; const X = d * 54.6; for (const z of [-Z, Z]) s.cubuk([x, 0, z], [x, Y, z], 0.07, B, 8).cubuk([x, Y, z], [d * 53.5, Y, z], 0.03, N, 4).cubuk([d * 53.5, Y, z], [X, 0, z], 0.03, N, 4); s.cubuk([x, Y, -Z - 0.07], [x, Y, Z + 0.07], 0.07, B, 8);
    for (let i = 0; i <= 18; i++) { const z = -Z + i * Z / 9; s.cubuk([x, Y, z], [d * 53.5, Y, z], 0.012, N, 3).cubuk([d * 53.5, Y, z], [X, 0, z], 0.012, N, 3); } for (let i = 0; i <= 6; i++) { const y = i * Y / 6; const q = X - (X - d * 53.5) * i / 6; s.cubuk([q, y, -Z], [q, y, Z], 0.012, N, 3); for (const z of [-Z, Z]) s.cubuk([x, y, z], [q, y, z], 0.012, N, 3); } }
  for (const x of [-52.5, 52.5]) for (const z of [-34, 34]) s.cubuk([x, 0, z], [x, 1.5, z], 0.025, 0xffd23f, 5).kutu(x + 0.2, 1.36, z, 0.4, 0.26, 0.02, 0, 0xc0261e);
  return s.bitir();
}
function catı() {
  const s = sekil(); const K = 0x2a1160; const D = 0x6a3fc4;
  s.kutu(0, 34, -70, 150, 0.8, 22, 0, K).kutu(0, 33.2, -59, 150, 1.6, 0.6, 0, D); for (const x of [-1, 1]) s.kutu(x * 88, 34, 0, 22, 0.8, 140, 0, K).kutu(x * 77, 33.2, 0, 0.6, 1.6, 118, 0, D);
  for (let i = -3; i <= 3; i++) s.cubuk([i * 22, 27, -76], [i * 22, 34, -61], 0.35, D, 6);
  s.kutu(0, 12.6, -58.5, 132, 2.6, 1, 0, 0x3a1496).kutu(0, 12.6, 58.5, 132, 2.6, 1, 0, 0x3a1496); for (const x of [-1, 1]) s.kutu(x * 77.5, 12.6, 0, 1, 2.6, 104, 0, 0x3a1496); return s.bitir();
}
function lambalar() { const s = sekil(); for (let i = -11; i <= 11; i++) s.kure(i * 5.6, 32.9, -58.6, 0.6, 0.45, 0.3, 0xfff8e2, 5, 8); for (const x of [-1, 1]) for (let i = -9; i <= 9; i++) s.kure(x * 76.6, 32.9, i * 5.6, 0.3, 0.45, 0.6, 0xfff8e2, 5, 8); return s.bitir(); }

/** Tribün dokusu: üst yarı ev sahibi, alt yarı deplasman seyircisi. */
function seyirci(ev, dep) {
  const [c, g] = tuval(1024, 1024); const r = zarci(977); const NOTR = ['#e8e6df', '#2b2f3a', '#59606e'];
  [ev, dep].forEach((rk, y0) => { g.fillStyle = '#170a36'; g.fillRect(0, y0 * 512, 1024, 512); for (let s = 0; s < 20; s++) { const y = y0 * 512 + s * 25.6; g.fillStyle = s % 2 ? '#23124c' : '#2b1760'; g.fillRect(0, y + 18, 1024, 8); for (let i = 0; i < 48; i++) { if (r() < 0.07) continue; const x = i * 21.3 + (s % 2) * 9 + r() * 4; const h = r() * 4; g.fillStyle = r() < 0.86 ? rk[r() < 0.58 ? 0 : 1] : NOTR[Math.floor(r() * 3)]; g.fillRect(x, y + 9 - h, 14, 15 + h); g.fillStyle = ['#efc7a0', '#c98f63', '#8a5a3a'][Math.floor(r() * 3)]; g.beginPath(); g.arc(x + 7, y + 6 - h, 4.6, 0, 7); g.fill(); if (r() < 0.16) { g.fillStyle = rk[1]; g.fillRect(x - 3, y - 3 - h, 20, 4); } } } });
  return c;
}
function pankart(ev, logo) {
  const [c, g] = tuval(1024, 512); const [a, b] = ev.renk; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 128, 0, 128, 512); } g.fillStyle = '#2f1080'; g.fillRect(0, 130, 1024, 252); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let p = 190; do { g.font = `800 ${p}px Manrope,sans-serif`; p -= 8; } while (g.measureText(ev.ad.toLocaleUpperCase('tr')).width > (logo ? 650 : 960)); g.fillText(ev.ad.toLocaleUpperCase('tr'), logo ? 660 : 512, 262); if (logo) { g.fillStyle = '#fff'; g.beginPath(); g.arc(150, 256, 150, 0, 7); g.fill(); g.drawImage(logo, 45, 151, 210, 210); } return c;
}
function panolar(ev, dep, lig) {
  const l = [[lig, '#5a2bc2', '#fff'], [ev.ad.toLocaleUpperCase('tr'), ev.renk[0], '#fff'], ['GARAJ LİGİ', '#ffffff', '#3a1496'], [dep.ad.toLocaleUpperCase('tr'), '#2a1160', '#fff']]; const [c, g] = tuval(1024, 256);
  l.forEach(([y, z, r], i) => { g.fillStyle = z; g.fillRect(0, i * 64, 1024, 64); g.fillStyle = r; g.font = '800 46px Manrope,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(y, 256, i * 64 + 34); g.fillText(y, 768, i * 64 + 34); }); return c;
}
function parilti() { const [c, g] = tuval(128, 128); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, a] of [[0, 0.8], [0.15, 0.4], [0.45, 0.1], [1, 0]]) r.addColorStop(t, `rgba(232,214,255,${a})`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; }

export function statKur(m, hazir = () => {}) {
  const I = yerlestir(0, 0, 0); const pano = m.ag(sekil().yuzey(1, 1, (u, w) => [w * 2 - 1, u * 2 - 1, 0], 0xffffff).bitir());
  const A = { cim: m.ag(sekil().yuzey(1, 1, (u, w) => [w * 150 - 75, 0, 58 - u * 116], 0xffffff).bitir()), kale: m.ag(kaleler()), cati: m.ag(catı()), lamba: m.ag(lambalar()), pano };
  const isik = m.doku(parilti()); const D = {}; let anahtar = '';
  // [x, y, z, rx, ry, yarı en, yarı eğim, deplasman mı]
  const T = []; const EG = -0.98; const kat = (n, en, f) => { for (let i = 0; i < n; i++) T.push(f((i - (n - 1) / 2) * en, en / 2, i)); };
  for (const [y, z] of [[6.4, -49.5], [20.4, -67]]) { kat(5, 27, (x, e) => [x, y, z, EG, 0, e, 10, 0, 'arka']); kat(5, 27, (x, e) => [x, y, -z, EG, PI, e, 10, 0, 'on']); for (const s of [-1, 1]) kat(4, 26, (q, e, i) => [s * (18.8 - z), y, q, EG, -s * PI / 2, e, 10, s > 0 && i === 0 && y < 10 ? 1 : 0, s > 0 ? 'sag' : 'sol']); }
  return {
    A,
    takimlar(ev, dep, lig = 'TRENDYOL SÜPER LİG') { const k = `${ev.id}|${dep.id}|${lig}`; if (k === anahtar) return; anahtar = k; D.sey = m.doku(seyirci(ev.renk, dep.renk), D.sey); D.pan = m.doku(pankart(ev), D.pan); if (ARMA[ev.id]) { const r = new Image(); r.onload = () => { if (anahtar === k) { D.pan = m.doku(pankart(ev, r), D.pan); hazir(); } }; r.src = ARMA[ev.id]; } D.rek = m.doku(panolar(ev, dep, lig), D.rek); },
    /** o: {z: saniye, cos: coşku 0–1, goz, pankart: 0–1, pe: pankartın [x, yarı eni]} */
    ciz(l, { z, cos = 0, goz, pankart: pk = 0, pe = [0, 24] }) {
      l.push({ a: A.cim, m: I, p: 0, c: true, g: false }, { a: A.kale, m: I, p: 0.3 }, { a: A.cati, m: I, p: 0.1, g: false }, { a: A.lamba, m: I, i: 1, g: false });
      T.forEach(([x, y, q, rx, ry, e, h, d, yer], i) => { if ((yer === 'on' && goz[2] > 30) || (yer === 'sag' && goz[0] > 58) || (yer === 'sol' && goz[0] < -58)) return; const zip = cos * Math.abs(Math.sin(z * 7 + i * 1.7)) * 0.45; l.push({ a: pano, m: yerlestir(x, y + zip, q, rx, ry, 0, [e, h, 1]), d: D.sey, dk: [0, d ? 0.502 : 0.002, 1, 0.496], p: 0, i: 0.1 + cos * 0.08, g: false }); });
      if (pk > 0) l.push({ a: pano, m: yerlestir(pe[0], 6.9, -48.9, EG, 0, 0, [pe[1], pe[1] < 20 ? 5.5 : 9.4 * pk, 1]), d: D.pan, p: 0, i: 0.25, g: false });
      const kay = Math.floor(z / 5) % 4; const rek = (x, q, ry, n) => l.push({ a: pano, m: yerlestir(x, 0.55, q, 0, ry, 0, [8.6, 0.55, 1]), d: D.rek, dk: [0, ((n + kay) % 4) / 4 + 0.002, 1, 0.246], i: 0.4, p: 0, g: false });
      for (let i = -3; i <= 3; i++) rek(i * 17.4, -38.5, 0, i + 4); for (const s of [-1, 1]) for (const i of [-1.5, -0.5, 0.5, 1.5]) if ((s > 0 && goz[0] < 57) || (s < 0 && goz[0] > -57)) rek(s * 58.5, i * 17.4, -s * PI / 2, i + 3.5);
      for (let i = -2; i <= 2; i++) l.push({ a: pano, m: yerlestir(i * 25, 32.9, -58, 0, 0, 0, [13, 7, 1]), d: isik, dm: 2, i: 1, g: false });
    },
  };
}
export const ISIK = { gun: [-0.35, 1, 0.45], gunR: [2.1, 2.1, 2.0], ust: [0.46, 0.53, 0.66], alt: [0.2, 0.24, 0.2], zemin: 0x1a0840, sis: [0x0a1020, 0, 0, 1] };
