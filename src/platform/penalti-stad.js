// Garaj — Penaltı'nın gece stadı: vurucunun arkasından bakılan dikey 3B sahne. Birim metre; kale çizgisi z = 0, top +z tarafında.
import { motorKur } from '../uc/motor.js';
import { sekil, silindirModeli, diskModeli } from '../uc/sekil.js';
import { yerlestir, arasi, uygula } from '../uc/matris.js';
import { carp4, perspektif, bakis } from '../oyunlar/gece/motor.js';
import { yaziDokusu } from '../uc/ortak.js';
import { uyanik } from '../uc/sahne.js';
import { futbolcuAgi, kemikler, sirtNo } from './futbolcu.js';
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
// Seyirci kalıpları: kamera sabit olduğundan arkada kalan yüzler atılır. Tribün enine 7 bölgeye ayrılır, her bölgenin gördüğü yüzler başkadır.
const onalti = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const BOLGE = 7; const BOLGE_EN = 36 / BOLGE; const bolgesi = (x) => Math.min(BOLGE - 1, Math.max(0, Math.floor((x + 18) / BOLGE_EN)));
function gorunen(v, bolge) {
  const sol = bolge * BOLGE_EN - 18; const X = [GOZ[0] - sol - BOLGE_EN - 0.3, GOZ[0] - sol + 0.3]; const l = []; // seyirciden kameraya bakış aralığı: x X, y -4.6..1.6, z 19.8..28
  for (let i = 0; i < v.length; i += 30) {
    const [a, b, c] = [0, 10, 20].map((k) => [v[i + k], v[i + k + 1], v[i + k + 2]]); const p = b.map((q, e) => q - a[e]); const q = c.map((w, e) => w - a[e]); let n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]; if (n[0] * v[i + 3] + n[1] * v[i + 4] + n[2] * v[i + 5] < 0) n = n.map((w) => -w);
    if (X.some((x) => [-4.6, 1.6].some((y) => [19.8, 28].some((z) => n[0] * x + n[1] * y + n[2] * z > 0)))) for (let k = 0; k < 30; k++) l.push(v[i + k]);
  }
  return new Float32Array(l);
}
/** Seyircileri tek seferde ayrılan diziye yazar. l: [kalıp, x, y, z, uz, renk]; uz: üst yarının yukarı, alt yarının aşağı kayması. */
function yerlestirHepsi(taban, l) {
  const v = new Float32Array(taban.length + l.reduce((t, x) => t + x[0].length, 0)); v.set(taban); let o = taban.length;
  for (const [k, x, y, z, uz, c] of l) { v.set(k, o); for (let i = 0; i < k.length; i += 10, o += 10) { v[o] += x; v[o + 1] += y + (k[i + 1] > 0 ? uz : -uz); v[o + 2] += z; v[o + 6] = c[0]; v[o + 7] = c[1]; v[o + 8] = c[2]; } }
  return v;
}
export function tribun() {
  const kalip = (v) => Array.from({ length: BOLGE }, (_, b) => gorunen(v, b)); const GOVDE = kalip(sekil().kutu(0, 0, 0, 0.38, 0.42, 0.24, 0.07, 0xffffff).v); const KAFA = kalip(sekil().kure(0, 0, 0, 0.1, 0.13, 0.11, 0xffffff, 5, 7).v); const kisi = [];
  const s = sekil(); let t = 7; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; const F = [0x8e3a36, 0x34507c, 0xa88a45, 0xa9adb3, 0x3c5a48, 0x5b606b, 0x232a38, 0x2c2f38, 0x6d3f43]; const K = [0xf0c79c, 0xc98d5f, 0x8a5a3a];
  for (let k = 0; k < 10; k++) { const y = 1.15 + k * 0.5; const z = -6.4 - k * 0.8; s.kutu(0, y - 0.35, z, 34, 0.7, 0.8, 0, k % 2 ? 0x1b2946 : 0x22345a); for (let i = -30; i <= 30; i++) { if (r() < 0.12) continue; const x = i * 0.56 + (k % 2) * 0.28 + (r() - 0.5) * 0.12; const h = 0.42 + r() * 0.12; const b = bolgesi(x); kisi.push([GOVDE[b], x, y + h / 2, z, (h - 0.42) / 2, onalti(F[Math.floor(r() * F.length)])], [KAFA[b], x, y + h + 0.1, z, 0, onalti(K[Math.floor(r() * 3)])]); } }
  s.kutu(0, 6.6, -15.2, 36, 1.2, 0.5, 0, 0x101a30); for (const x of [-5.2, 5.2]) { s.cubuk([x, 5, -14.6], [x, 9.1, -14.6], 0.14, 0x4a5876, 8); s.kutu(x, 9.5, -14.5, 3, 1.5, 0.25, 0.08, 0x27344f); } return yerlestirHepsi(s.bitir(), kisi);
}
function lambalar() { const s = sekil(); for (const x of [-5.2, 5.2]) for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) s.kure(x - 1.12 + i * 0.56, 9.18 + j * 0.62, -14.3, 0.22, 0.22, 0.1, 0xfff6d8, 6, 10); return s.bitir(); }

// ---------- Oyuncu ----------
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
  const el = tut ? [hx, hy] : [s * 1.95, ust ? 1.75 : 0.42]; const aci = ust ? 0.98 : 1.4; const uz = 1.08; const kx = el[0] - s * Math.sin(aci) * uz; const ky = Math.max(0.26, el[1] - Math.cos(aci) * uz); const kollar = [[-3.0, s > 0 ? 0.12 : 0.02, -0.1], [-3.0, s > 0 ? -0.02 : -0.12, -0.1]];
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
  const G = futbolcuAgi(); const P = m.govde(G); const BIR = yerlestir(0, 0, 0); const A = { saha: m.ag(saha()), cimen: m.ag(cimen()), tribun: m.ag(tribun()), lamba: m.ag(lambalar()), top: m.ag(topModeli()), sil: m.ag(silindirModeli()), disk: m.ag(diskModeli(0)), no: m.ag(sekil().yuzey(1, 8, (u, w) => [1 - w * 2, u * 2 - 1, (1 - (1 - w * 2) ** 2) * -0.35], 0xffffff).bitir()), pano: m.ag(sekil().yuzey(1, 1, (u, w) => [w * 2 - 1, u * 2 - 1, 0], 0xffffff).bitir()) };
  const yazi = yaziDokusu(m, ['10', '1', 'GARAJ', 'GARAJ KUPASI'], { en: 256, boy: 128, punto: 112 }); let d = null; let bas = 0; const isik = parilti(m);
  // parçalar: 0 ten 1 forma 2 şort 3 çorap 4 krampon 5 saç 6 göz 7 ön kol 8 el
  function oyuncu(l, kaleci, p, on, forma, sort, no) {
    const { ke, sirt } = kemikler(p, on); const ten = kaleci ? 0xd9a27c : 0xe3b08a; const renk = [ten, forma, sort, kaleci ? sort : 0xf1f2ee, 0xffffff, kaleci ? 0x1d1714 : 0x3b2416, 0xffffff, kaleci ? forma : ten, kaleci ? 0xf2f4f6 : ten]; const par = [0.22, 0.12, 0.12, 0.08, 0.6, 0.3, 0.85, kaleci ? 0.12 : 0.22, 0.2];
    P.forEach((a, i) => l.push({ a, m: BIR, ke, r: renk[i], p: par[i] })); l.push({ a: A.no, m: sirtNo(sirt, G.no), d: yazi.doku, dk: yazi.bolge(no), dm: 2, p: 0.1 });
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
    const kv = g ? durus([...VURUCU, ...(g.sonuc === 'gol' ? SEVINC : UZUNTU)], t) : VURUCU[0][1].map((x, i) => x + (i === 1 ? Math.sin(n / 420) * 0.008 : i === 5 ? Math.sin(n / 420) * 0.03 : 0)); const pv = [...kv]; pv[2] += TOPZ; oyuncu(l, false, pv, PI - kv[3], d.vurucu, d.vurucu, 0);
    const kk = g ? durus(kaleciKareleri(g), t) : HAZIR.map((x, i) => x + (i === 0 ? Math.sin(n / 520) * 0.16 : i === 1 ? Math.abs(Math.sin(n / 260)) * 0.035 : 0)); oyuncu(l, true, kk, 0, d.kaleci, 0x1c2a4c, 1);
    const [p, don] = topYeri(t); l.push({ a: A.top, m: carp4(yerlestir(...p), yerlestir(0, 0, 0, -don, don * 0.25, 0, R)), p: 0.6 });
    if (g && t > TEMAS && t < vurusAni(g) + 260) { let on = p; for (let i = 1; i < 13; i++) { const tt = t - i * 20; if (tt < TEMAS) break; const [q] = topYeri(tt); const uz = Math.hypot(q[0] - on[0], q[1] - on[1], q[2] - on[2]); if (uz > 0.02) l.push({ a: A.sil, m: arasi(q, on, R * (0.95 - i * 0.065)), r: 0xffe14a, i: 1, s: 0.5 - i * 0.036, g: false }); on = q; } }
    m.ciz({ gun: [-0.55, 1, 0.42], gunR: [2.5, 2.5, 2.4], ust: [0.36, 0.43, 0.58], alt: [0.1, 0.15, 0.1], sis: [0x24365c, 0.62, 3, 19], pv: kadraj(el), goz: GOZ, golge: { m: [0, 0.6, 4.2], r: 6.4 }, zemin: 0x070d1c, l });
  });
  return { el, guncelle: (y) => { d = y; bas = performance.now() - (y.gec ?? 0); u.uyan(y.g ? 3400 : 1500); }, kapat: () => { u.kapat(); m.kapat(); } };
}
