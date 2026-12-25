// Garaj — Penaltı'nın gece stadı: vurucunun arkasından bakılan dikey 3B sahne. Birim metre; kale çizgisi z = 0, top +z tarafında.
import { motorKur } from '../uc/motor.js';
import { sekil, silindirModeli, diskModeli } from '../uc/sekil.js';
import { yerlestir, arasi, uygula } from '../uc/matris.js';
import { carp4, perspektif, bakis } from '../oyunlar/gece/motor.js';
import { yaziDokusu } from '../uc/ortak.js';
import { uyanik } from '../uc/sahne.js';
import { topModeli } from './penalti-uc.js';

const PI = Math.PI; const YARIK = 2.7; const YUK = 2.35; const TOPZ = 7.6; const R = 0.17; const TEMAS = 620;
const GOZ = [0.5, 2.5, 13.8]; const PV = carp4(perspektif(0.64, 0.8, 0.3, 80), bakis(GOZ, [-0.08, 0.72, 0]));
/** Kale düzlemindeki nokta, 400 × 500'lük kaplamada nereye düşer. */
export function kaleNokta(x, y) { const [a, b] = uygula(PV, [x, y, 0]); return [(a + 1) * 200, (1 - b) * 250]; }
/** Nişan: x 0–8 soldan sağa, y 0–8 yerden üst direğe. */
export const nisanYeri = (x, y) => [((x - 4) / 4) * (YARIK - 0.32), 0.25 + (y / 8) * (YUK - 0.5)];
export const ucusSuresi = (guc) => 700 - guc * 3.6;
export const vurusAni = (g) => TEMAS + ucusSuresi(g.guc);

// ---------- Saha ----------
function saha() {
  const s = sekil(); const B = 0xdfe6dc; s.kutu(0, 0.004, 0, 40, 0.012, 0.1, 0, B).kutu(0, 0.004, 3.6, 9.4, 0.012, 0.09, 0, B).kutu(-4.7, 0.004, 1.8, 0.09, 0.012, 3.6, 0, B).kutu(4.7, 0.004, 1.8, 0.09, 0.012, 3.6, 0, B).silindir(0, 0, TOPZ, 0.13, 0.012, B, 18);
  for (const x of [-YARIK, YARIK]) s.cubuk([x, 0, 0], [x, YUK, 0], 0.065, 0xffffff, 12); s.cubuk([-YARIK - 0.06, YUK, 0], [YARIK + 0.06, YUK, 0], 0.065, 0xffffff, 12); for (const x of [-YARIK, YARIK]) s.cubuk([x, YUK, 0], [x, YUK - 0.25, -1], 0.03, 0xdfe6ea, 6).cubuk([x, YUK - 0.25, -1], [x, 0, -1.5], 0.03, 0xdfe6ea, 6);
  const N = 0xdfe8ee; const ar = (h) => -1 - (1 - h / (YUK - 0.25)) * 0.5; for (let i = 0; i <= 22; i++) { const x = -YARIK + (i * YARIK * 2) / 22; s.cubuk([x, YUK, 0], [x, YUK - 0.25, -1], 0.009, N, 3).cubuk([x, YUK - 0.25, -1], [x, 0, -1.5], 0.009, N, 3); }
  for (let i = 0; i <= 9; i++) { const y = (i * (YUK - 0.25)) / 9; s.cubuk([-YARIK, y, ar(y)], [YARIK, y, ar(y)], 0.009, N, 3); for (const x of [-YARIK, YARIK]) s.cubuk([x, y, 0], [x, y, ar(y)], 0.009, N, 3); } for (let i = 1; i < 5; i++) { s.cubuk([-YARIK, YUK - i * 0.05, -i / 5], [YARIK, YUK - i * 0.05, -i / 5], 0.009, N, 3); for (const x of [-YARIK, YARIK]) s.cubuk([x, 0, -i * 0.28], [x, YUK - i * 0.05, -i * 0.2], 0.009, N, 3); }
  return s.bitir();
}
function cimen() { return sekil().yuzey(1, 1, (u, w) => [w * 60 - 30, 0, 16.5 - u * 21.5], 0xffffff).bitir(); }
function tribun() {
  const s = sekil(); let t = 7; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; const F = [0x8e3a36, 0x34507c, 0xa88a45, 0xa9adb3, 0x3c5a48, 0x5b606b, 0x232a38, 0x2c2f38, 0x6d3f43]; const K = [0xf0c79c, 0xc98d5f, 0x8a5a3a];
  for (let k = 0; k < 10; k++) { const y = 1.15 + k * 0.5; const z = -6.4 - k * 0.8; s.kutu(0, y - 0.35, z, 34, 0.7, 0.8, 0, k % 2 ? 0x1b2946 : 0x22345a); for (let i = -30; i <= 30; i++) { if (r() < 0.12) continue; const x = i * 0.56 + (k % 2) * 0.28 + (r() - 0.5) * 0.12; const h = 0.42 + r() * 0.12; s.kutu(x, y + h / 2, z, 0.38, h, 0.24, 0.07, F[Math.floor(r() * F.length)]).kure(x, y + h + 0.1, z, 0.1, 0.13, 0.11, K[Math.floor(r() * 3)], 5, 7); } }
  s.kutu(0, 6.6, -15.2, 36, 1.2, 0.5, 0, 0x101a30); for (const x of [-5.2, 5.2]) { s.cubuk([x, 5, -14.6], [x, 9.1, -14.6], 0.14, 0x4a5876, 8); s.kutu(x, 9.5, -14.5, 3, 1.5, 0.25, 0.08, 0x27344f); } return s.bitir();
}
function lambalar() { const s = sekil(); for (const x of [-5.2, 5.2]) for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) s.kure(x - 1.12 + i * 0.56, 9.18 + j * 0.62, -14.3, 0.22, 0.22, 0.1, 0xfff6d8, 6, 10); return s.bitir(); }

// ---------- Oyuncu: eklemli gövde. f: boyanan forma, t: sabit renkler, s: şort ----------
const TEN = 0xe9b48c; const ELDIVEN = 0xf6f8fa;
function parcalar(kaleci) {
  const ara = (l, u) => { const i = Math.min(l.length - 2, Math.floor(u * (l.length - 1))); const o = u * (l.length - 1) - i; const e = o * o * (3 - 2 * o); return l[i] + (l[i + 1] - l[i]) * e; }; const b = (en, der, y0, boy) => (u, w) => { const a = w * 2 * PI; const c = Math.cos(a); const d = Math.sin(a); const k = (x) => Math.sign(x) * Math.abs(x) ** 0.8; return [k(c) * ara(en, u), y0 + u * boy, k(d) * ara(der, u)]; };
  const uzuv = (p, c) => sekil().torna(p, c, 16); const sac = kaleci ? 0x2a2320 : 0x5a3a22; const B = 0xffffff;
  const govde = sekil().yuzey(16, 28, b([0.165, 0.172, 0.19, 0.212, 0.205, 0.075], [0.112, 0.118, 0.13, 0.134, 0.105, 0.07], -0.06, 0.6), B).kure(0.185, 0.47, 0, 0.082, 0.08, 0.08, B, 8, 12).kure(-0.185, 0.47, 0, 0.082, 0.08, 0.08, B, 8, 12);
  const bas = sekil().silindir(0, 0.5, 0, 0.055, 0.12, TEN, 14).kure(0, 0.715, 0.005, 0.1, 0.132, 0.115, TEN, 14, 20).kure(0, 0.75, -0.022, 0.108, 0.115, 0.112, sac, 12, 18).kure(0.102, 0.705, 0, 0.018, 0.032, 0.022, TEN, 6, 8).kure(-0.102, 0.705, 0, 0.018, 0.032, 0.022, TEN, 6, 8).kure(0, 0.7, 0.118, 0.016, 0.026, 0.02, TEN, 6, 8);
  for (const x of [-0.037, 0.037]) bas.kure(x, 0.728, 0.106, 0.014, 0.011, 0.008, 0xffffff, 6, 8).kure(x, 0.728, 0.112, 0.007, 0.008, 0.005, 0x1d1b19, 5, 6).kutu(x, 0.753, 0.108, 0.036, 0.009, 0.012, 0.003, sac); if (kaleci) bas.kure(0, 0.645, 0.03, 0.082, 0.052, 0.085, sac, 8, 14).kutu(0, 0.663, 0.112, 0.04, 0.01, 0.01, 0.003, 0xa8564a);
  const kolF = uzuv(kaleci ? [[0.05, -0.29], [0.066, -0.14], [0.076, 0], [0, 0.06]] : [[0.072, -0.17], [0.074, -0.08], [0.077, 0], [0, 0.06]], B); const kolT = sekil().torna([[0.041, -0.29], [0.052, -0.14], [0.05, -0.06]], TEN, 14).kure(0, -0.29, 0, 0.042, 0.042, 0.042, TEN, 8, 12);
  const on = uzuv([[0.032, -0.25], [0.046, -0.1], [0.043, 0]], kaleci ? B : TEN); if (kaleci) on.kure(0, 0, 0, 0.046, 0.046, 0.046, B, 8, 12); const el = kaleci ? sekil().silindir(0, -0.27, 0, 0.05, 0.06, 0x20283a, 12).kure(0, -0.35, 0.005, 0.068, 0.095, 0.045, ELDIVEN, 10, 14).kure(0.062, -0.31, 0.01, 0.025, 0.045, 0.026, ELDIVEN, 6, 10) : sekil().kure(0, -0.3, 0, 0.036, 0.062, 0.026, TEN, 9, 12).kure(0.032, -0.275, 0.005, 0.013, 0.032, 0.014, TEN, 6, 8);
  const kalca = sekil().yuzey(10, 24, b([0.12, 0.178, 0.176], [0.1, 0.128, 0.12], -0.13, 0.17), B); const ustS = uzuv([[0.118, -0.29], [0.112, -0.12], [0.1, 0], [0, 0.05]], B).torna([[0.119, -0.29], [0.119, -0.265]], 0xf3f3f3, 16); const ustT = sekil().torna([[0.053, -0.44], [0.069, -0.32], [0.082, -0.2]], TEN, 16).kure(0, -0.44, 0, 0.056, 0.058, 0.058, TEN, 9, 14);
  const cor = kaleci ? 0x22335c : 0xf4f5f2; const alt = sekil().torna([[0.05, -0.1], [0.054, 0]], TEN, 14).torna([[0.038, -0.4], [0.047, -0.31], [0.062, -0.17], [0.054, -0.07]], cor, 16).torna([[0.058, -0.105], [0.0565, -0.075]], 0x1b1f2a, 16).torna([[0.0605, -0.135], [0.0595, -0.115]], 0x1b1f2a, 16);
  alt.yuzey(12, 16, (u, w) => { const a = w * 2 * PI; const g = Math.sin(u * PI) ** 0.55; return [Math.cos(a) * 0.046 * g, -0.425 + Math.max(-0.028, Math.sin(a) * (0.055 - u * 0.025) * g), -0.07 + u * 0.27]; }, 0x15171d).kutu(0, -0.458, 0.06, 0.082, 0.016, 0.25, 0.007, 0xf2f2ee).kutu(0.041, -0.42, 0.06, 0.008, 0.018, 0.1, 0.002, 0xffffff).kutu(-0.041, -0.42, 0.06, 0.008, 0.018, 0.1, 0.002, 0xffffff);
  return { govde, bas, kolF, kolT, on, el, kalca, ustS, ustT, alt };
}
// Duruş: [x, y, z, dönüş, yatış, eğilme, burulma, sol kol x z dirsek, sağ kol x z dirsek, sol kalça x z diz, sağ kalça x z diz]
const D = (yer, gov, sk, gk, sb, gb) => [...yer, ...gov, ...sk, ...gk, ...sb, ...gb];
const VURUCU = [
  [0, D([-0.84, 0.92, 1.25], [0.5, 0, 0.1, 0], [0.05, 0.22, -0.35], [0.05, -0.22, -0.35], [-0.1, 0.06, 0.12], [0.1, -0.06, 0.12])],
  [170, D([-0.78, 0.9, 1.08], [0.5, 0, 0.24, 0.12], [0.7, 0.2, -1.1], [-0.8, -0.2, -1.1], [-0.75, 0, 0.55], [0.5, 0, 0.5])],
  [340, D([-0.58, 0.9, 0.8], [0.45, 0, 0.26, -0.12], [-0.8, 0.25, -1.0], [0.7, -0.2, -1.1], [0.5, 0, 0.6], [-0.75, 0, 0.5])],
  [500, D([-0.36, 0.86, 0.5], [0.4, 0.08, 0.02, 0.4], [-1.0, 0.9, -0.3], [0.8, -0.5, -0.4], [-0.5, 0.04, 0.3], [0.95, -0.12, 1.4])],
  [620, D([-0.26, 0.88, 0.26], [0.32, 0.12, 0.22, -0.15], [-0.3, 1.15, -0.2], [0.6, -0.45, -0.3], [-0.08, 0.06, 0.25], [-0.42, -0.14, 0.18])],
  [780, D([-0.24, 0.95, 0.1], [0.2, 0.1, -0.08, -0.5], [0.55, 1.0, -0.2], [-0.8, -0.5, -0.4], [0.12, 0.05, 0.12], [-1.5, 0.05, 0.08])],
  [1080, D([-0.25, 0.92, -0.05], [0.12, 0, 0.08, 0], [0.1, 0.35, -0.4], [0.1, -0.35, -0.4], [0.05, 0.05, 0.12], [-0.25, -0.05, 0.3])],
];
const SEVINC = [[1500, D([-0.25, 1.12, -0.2], [0.1, 0, -0.12, 0], [-2.7, 0.35, -0.3], [-2.7, -0.35, -0.3], [-0.2, 0.15, 0.7], [0.2, -0.15, 0.8])], [1850, D([-0.25, 0.92, -0.3], [0.05, 0, -0.05, 0.1], [-2.85, 0.3, -0.5], [-2.85, -0.3, -0.5], [-0.05, 0.12, 0.1], [0.05, -0.12, 0.1])], [2300, D([-0.25, 1.05, -0.35], [0, 0, -0.1, -0.1], [-2.8, 0.4, -0.2], [-2.8, -0.4, -0.2], [-0.1, 0.15, 0.5], [0.1, -0.15, 0.5])]];
const UZUNTU = [[1650, D([-0.25, 0.9, -0.1], [0.1, 0, 0.32, 0], [-2.35, 0.2, -2.1], [-2.35, -0.2, -2.1], [-0.05, 0.08, 0.15], [0.05, -0.08, 0.15])]];
const HAZIR = D([0, 0.8, 0.12], [0, 0, 0.32, 0], [-0.55, 0.75, -0.75], [-0.55, -0.75, -0.75], [-0.62, 0.28, 0.85], [-0.62, -0.28, 0.85]);
function kaleciKareleri(g) {
  const t = TEMAS - 60; const v = vurusAni(g); const l = [[t, HAZIR]]; const kol = g.atlama % 3; const s = kol - 1; const tut = g.sonuc === 'kurtardi'; const ust = tut ? g.bolge < 3 : g.atlama < 3; const [hx, hy] = nisanYeri(g.x, g.y);
  if (!s) { const el = tut ? hy : 1; const yk = el > 1.5; const alcak = el < 0.7; const du = D([tut ? hx * 0.6 : 0, yk ? 0.98 + (el - 1.5) * 0.5 : alcak ? 0.5 : 0.82, 0.14], [0, 0, alcak ? 0.75 : 0.12, 0], yk ? [-2.9, 0.1, -0.15] : [-1.0, 0.12, -0.45], yk ? [-2.9, -0.1, -0.15] : [-1.0, -0.12, -0.45], alcak ? [-1.35, 0.25, 2.0] : [-0.25, 0.14, 0.45], alcak ? [-1.35, -0.25, 2.0] : [-0.25, -0.14, 0.45]); return [...l, [v, du], [v + 420, D([tut ? hx * 0.6 : 0, 0.84, 0.14], [0, 0, 0.15, 0], [-0.9, 0.15, -1.3], [-0.9, -0.15, -1.3], [-0.45, 0.2, 0.65], [-0.45, -0.2, 0.65])]]; }
  const el = tut ? [hx, hy] : [s * 1.95, ust ? 1.75 : 0.42]; const aci = ust ? 0.98 : 1.4; const uz = 1.24; const kx = el[0] - s * Math.sin(aci) * uz; const ky = Math.max(0.26, el[1] - Math.cos(aci) * uz); const kollar = [[-3.0, s > 0 ? 0.12 : 0.02, -0.1], [-3.0, s > 0 ? -0.02 : -0.12, -0.1]];
  return [...l, [t + 150, D([s * 0.28, 0.72, 0.15], [0, -s * 0.35, 0.25, 0], [-1.6, 0.5, -0.5], [-1.6, -0.5, -0.5], s > 0 ? [-0.3, 0.2, 0.4] : [-0.8, 0.35, 1.1], s > 0 ? [-0.8, -0.35, 1.1] : [-0.3, -0.2, 0.4])], [v, D([kx, ky, 0.2], [0, -s * aci, 0.05, 0], ...kollar, [s > 0 ? -0.5 : 0.1, 0.1, s > 0 ? 0.9 : 0.25], [s > 0 ? 0.1 : -0.5, -0.1, s > 0 ? 0.25 : 0.9])], [v + 330, D([kx + s * 0.28, 0.2, 0.25], [0, -s * 1.53, 0.05, 0], ...kollar, [-0.45, 0.1, 0.8], [-0.2, -0.1, 0.5])]];
}
function durus(l, t) { if (t <= l[0][0]) return l[0][1]; const i = l.findIndex((k) => k[0] > t); if (i < 0) return l.at(-1)[1]; const [a, b] = [l[i - 1], l[i]]; const u = (t - a[0]) / (b[0] - a[0]); const e = u * u * (3 - 2 * u); return a[1].map((x, k) => x + (b[1][k] - x) * e); }

/** Projektörün çevresindeki yumuşak parıltı: ortası parlak, kenarı sönen doku. */
function parilti(m) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [t, a] of [[0, 0.95], [0.08, 0.62], [0.2, 0.3], [0.42, 0.11], [0.7, 0.03], [1, 0]]) r.addColorStop(t, `rgba(226,236,255,${a})`); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return m.doku(c);
}
/** Tam ekranda tuval bütün ekranı kaplar; 4:5'lik asıl kare kutunun yerine oturur, saha ve tribün çevresine doğru sürer. */
function kadraj(el) {
  const kutu = el.parentNode?.classList.contains('pk-tam') && el.parentNode.querySelector('.pk-kutu'); if (!kutu) return PV; const k = kutu.getBoundingClientRect(); const c = el.getBoundingClientRect(); if (!k.width || !c.width) return PV;
  return carp4(new Float32Array([k.width / c.width, 0, 0, 0, 0, k.height / c.height, 0, 0, 0, 0, 1, 0, (2 * (k.left - c.left) + k.width) / c.width - 1, 1 - (2 * (k.top - c.top) + k.height) / c.height, 0, 1]), PV);
}
/** Sahne; 3B yoksa null. guncelle({ g: son vuruş ya da null, vurucu, kaleci: renkler, gec }) */
export function penaltiStadi() {
  const el = document.createElement('canvas'); el.className = 'pn-uc'; el.setAttribute('aria-hidden', 'true'); const m = motorKur(el); if (!m) return null;
  const ag = (p) => Object.fromEntries(Object.entries(p).map(([k, s]) => [k, m.ag(s.bitir())])); const V = ag(parcalar(false)); const K = ag(parcalar(true)); const A = { saha: m.ag(saha()), cimen: m.ag(cimen()), tribun: m.ag(tribun()), lamba: m.ag(lambalar()), top: m.ag(topModeli()), sil: m.ag(silindirModeli()), disk: m.ag(diskModeli(0)), no: m.ag(sekil().yuzey(1, 8, (u, w) => [1 - w * 2, u * 2 - 1, (1 - (1 - w * 2) ** 2) * -0.35], 0xffffff).bitir()), pano: m.ag(sekil().yuzey(1, 1, (u, w) => [w * 2 - 1, u * 2 - 1, 0], 0xffffff).bitir()) };
  const yazi = yaziDokusu(m, ['10', '1', 'GARAJ', 'GARAJ KUPASI'], { en: 256, boy: 128, punto: 112 }); let d = null; let bas = 0; const isik = parilti(m);
  function oyuncu(l, P, p, on, forma, sort, no) {
    const [x, y, z, , yat, eg, bur, a1, a2, a3, b1, b2, b3, c1, c2, c3, e1, e2, e3] = p; const kok = carp4(yerlestir(x, y, z, 0, 0, yat), yerlestir(0, 0, 0, 0, on)); const J = (q, ...k) => carp4(q, yerlestir(...k)); const ek = (a, M, r, pr = 0.25) => l.push({ a, m: M, r, p: pr });
    const ust = J(kok, 0, 0.04, 0, eg, bur); ek(P.govde, ust, forma); ek(P.bas, J(ust, 0, 0, 0, -eg * 0.5)); ek(P.kalca, kok, sort); l.push({ a: A.no, m: J(ust, 0, 0.27, -0.128, 0, 0, 0, [-0.115, 0.12, 0.12]), d: yazi.doku, dk: yazi.bolge(no), dm: 2, p: 0.1 });
    for (const [s, k1, k2, k3, h1, h2, h3] of [[1, a1, a2, a3, c1, c2, c3], [-1, b1, b2, b3, e1, e2, e3]]) { const o = J(ust, s * 0.2, 0.46, 0, k1, 0, k2); ek(P.kolF, o, forma); ek(P.kolT, o); const n = J(o, 0, -0.29, 0, k3); ek(P.on, n, P === K ? forma : undefined); ek(P.el, n); const u = J(kok, s * 0.088, -0.03, 0, h1, 0, h2); ek(P.ustS, u, sort); ek(P.ustT, u); ek(P.alt, J(u, 0, -0.44, 0, h3), undefined, 0.35); }
  }
  function topYeri(t) {
    const g = d.g; const B = [0, R, TOPZ]; if (!g || t < TEMAS) return [B, 0]; const sure = ucusSuresi(g.guc); const u = (t - TEMAS) / sure; let [hx, hy] = nisanYeri(g.x, g.y); if (g.sonuc === 'aut') { const s = Math.sign(g.x - 4); if (g.y >= 5 || !s) hy = YUK + 0.55; if (s && g.y < 8) hx = s * (YARIK + 0.55); }
    const H = [hx, hy, g.sonuc === 'kurtardi' ? 0.42 : 0]; const kav = (100 - g.guc) * 0.008; const fal = (g.x - 4) * -0.09; if (u <= 1) return [[B[0] + (H[0] - B[0]) * u + Math.sin(u * PI) * fal, B[1] + (H[1] - B[1]) * u + Math.sin(u * PI) * kav, B[2] + (H[2] - B[2]) * u], u * sure / 45];
    const s = (t - TEMAS - sure) / 1000; const w = sure / 45; if (g.sonuc === 'aut') return [[hx + hx * s * 1.1, hy + 1.4 * s - 1.5 * s * s, -13 * s], w + s * 18]; if (g.sonuc === 'gol') { const ag = Math.min(1, s * 7); return [[hx + 0.05 * hx * ag, Math.max(R, hy - 4.9 * s * s), -Math.min(1.12, s * 9) + Math.max(0, Math.min(0.35, (s - 0.18) * 0.6))], w + Math.min(8, s * 20)]; }
    const y = hy + 1.6 * s - 4.9 * s * s; return [[hx + (Math.sign(hx) || 1) * s * 1.5, Math.max(R + (y < R ? Math.abs(Math.sin(s * 7)) * 0.16 * Math.max(0, 1 - s) : 0), y), 0.42 + Math.min(2.6, s * 2.6)], w - s * 12];
  }
  const u = uyanik(el, (n) => {
    if (!d) return; const g = d.g; const t = g ? n - bas : -1; const l = [{ a: A.cimen, m: yerlestir(0, 0, 0), p: 0, c: true }, { a: A.saha, m: yerlestir(0, 0, 0), p: 0.12 }, { a: A.tribun, r: 0xb9bfd0, m: yerlestir(0, g?.sonuc === 'gol' && t > vurusAni(g) ? Math.abs(Math.sin(n / 95)) * 0.1 : 0, 0), p: 0.05, g: false }, { a: A.lamba, m: yerlestir(0, 0, 0), i: 1, g: false }];
    for (const x of [-5.2, 5.2]) { l.push({ a: A.pano, m: yerlestir(x, 9.5, -13.6, 0, 0, 0, [6.4, 5.4, 1]), d: isik, dm: 2, i: 1, g: false }); for (let i = 0; i < 5; i++) l.push({ a: A.pano, m: yerlestir(x - 1.12 + i * 0.56, 9.5, -13.5, 0, 0, 0, [0.95, 1.25, 1]), d: isik, dm: 2, i: 1, g: false }); }
    for (let i = -4; i <= 4; i++) { l.push({ a: A.pano, m: yerlestir(i * 4.1, 0.5, -4.6, 0, 0, 0, [2.02, 0.48, 1]), r: i % 2 ? 0xa3221b : 0x102a58, i: 0.22, g: false }, { a: A.pano, m: yerlestir(i * 4.1, 0.5, -4.57, 0, 0, 0, [0.96, 0.48, 1]), d: yazi.doku, dk: yazi.bolge(i % 2 ? 2 : 3), dm: 2, i: 0.42, g: false }); }
    const kv = g ? durus([...VURUCU, ...(g.sonuc === 'gol' ? SEVINC : UZUNTU)], t) : VURUCU[0][1].map((x, i) => x + (i === 1 ? Math.sin(n / 420) * 0.008 : i === 5 ? Math.sin(n / 420) * 0.03 : 0)); const pv = [...kv]; pv[2] += TOPZ; oyuncu(l, V, pv, PI - kv[3], d.vurucu, d.vurucu, 0);
    const kk = g ? durus(kaleciKareleri(g), t) : HAZIR.map((x, i) => x + (i === 0 ? Math.sin(n / 520) * 0.16 : i === 1 ? Math.abs(Math.sin(n / 260)) * 0.035 : 0)); oyuncu(l, K, kk, 0, d.kaleci, 0x1c2a4c, 1);
    const [p, don] = topYeri(t); l.push({ a: A.top, m: carp4(yerlestir(...p), yerlestir(0, 0, 0, -don, don * 0.25, 0, R)), p: 0.6 });
    if (g && t > TEMAS && t < vurusAni(g) + 260) { let on = p; for (let i = 1; i < 13; i++) { const tt = t - i * 20; if (tt < TEMAS) break; const [q] = topYeri(tt); const uz = Math.hypot(q[0] - on[0], q[1] - on[1], q[2] - on[2]); if (uz > 0.02) l.push({ a: A.sil, m: arasi(q, on, R * (0.95 - i * 0.065)), r: 0xffe14a, i: 1, s: 0.5 - i * 0.036, g: false }); on = q; } }
    m.ciz({ gun: [-0.55, 1, 0.42], gunR: [2.5, 2.5, 2.4], ust: [0.36, 0.43, 0.58], alt: [0.1, 0.15, 0.1], sis: [0x24365c, 0.62, 3, 19], pv: kadraj(el), goz: GOZ, golge: { m: [0, 0.6, 4.2], r: 6.4 }, zemin: 0x070d1c, l });
  });
  return { el, guncelle: (y) => { d = y; bas = performance.now() - (y.gec ?? 0); u.uyan(y.g ? 3400 : 1500); }, kapat: () => { u.kapat(); m.kapat(); } };
}
