// Garaj Dövüşü — 3B sahne: buluşma odası ya da kupa gecesi, iki dövüşçü, kamera, darbe izleri. Birim metre, dövüş çizgisi z = 0.
import { motorKur } from '../../uc/motor.js';
import { sekil, levhaModeli } from '../../uc/sekil.js';
import { yerlestir, arasi } from '../../uc/matris.js';
import { carp4, perspektif, bakis } from '../gece/motor.js';
import { bedenAgi, kemikler, yumrukModeli, botModeli, PARCA, YUZ_DK } from './beden.js';
import { hedefDurus, ayna, BAKIS, GARD } from './durus.js';
import { HAREKET } from './dovus.js';

const PI = Math.PI; const SARI = 0xffd23f; const DUV = -2.7;
const yildizNokta = (x, y, b, a = 0) => Array.from({ length: 10 }, (_, i) => { const q = a + PI / 2 + (i * PI) / 5; const u = i % 2 ? b * 0.42 : b; return [x + Math.cos(q) * u, y + Math.sin(q) * u]; });
const karoNokta = (x, y, b) => [[x, y - b * 1.35], [x + b, y], [x, y + b * 1.35], [x - b, y]];
/** İzleyen arkadaş: oturan gövde, baş, saç. */
function arkadas(s, x, y, z, ten, forma, sac, kol = 0) {
  s.kutu(x, y + 0.27, z, 0.4, 0.52, 0.26, 0.12, forma).silindir(x, y + 0.5, z, 0.055, 0.12, ten, 12).kure(x, y + 0.73, z, 0.125, 0.155, 0.13, ten, 14, 18).kure(x, y + 0.79, z - 0.03, 0.135, 0.12, 0.135, sac, 12, 18);
  for (const k of [-1, 1]) { const yuk = kol === k || kol === 2; const e = yuk ? [x + k * 0.33, y + 0.86, z + 0.06] : [x + k * 0.2, y + 0.12, z + 0.3]; s.cubuk([x + k * 0.21, y + 0.43, z], yuk ? [x + k * 0.36, y + 0.56, z + 0.05] : [x + k * 0.27, y + 0.17, z + 0.08], 0.06, forma).cubuk(yuk ? [x + k * 0.36, y + 0.56, z + 0.05] : [x + k * 0.27, y + 0.17, z + 0.08], e, 0.045, ten).kure(...e, 0.06, 0.06, 0.06, ten, 8, 10); }
}
/** Grubun buluşma odası: maç açık ekran, koltukta ve oyun masasında arkadaşlar. */
function oda() {
  const s = sekil(); let t = 11; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; const T = [0xe0ac86, 0xc98f68, 0xf0c5a0]; const S = [0x17120f, 0x6b4226, 0x3a2a20, 0x8d8a86];
  for (let j = 0; j < 14; j++) for (let i = -3; i <= 3; i++) { const c = 0.85 + r() * 0.2; s.kutu(i * 2.6 + (j % 2) * 1.3, -0.05, 2.2 - j * 0.42, 2.59, 0.1, 0.413, 0.008, [0.52 * c, 0.33 * c, 0.19 * c]); }
  s.kutu(0, 0.006, 0.1, 6.6, 0.012, 2.5, 0, 0xa3282a).kutu(0, 0.01, 0.1, 6.3, 0.012, 2.2, 0, 0xe9c65a).kutu(0, 0.014, 0.1, 6.16, 0.012, 2.06, 0, 0xb8302f); for (let i = -4; i <= 4; i++) s.kutu(i * 0.72, 0.019, 0.1, 0.3, 0.012, 0.3, 0, i % 2 ? 0xe9c65a : 0x24398c);
  s.kutu(0, 2.6, DUV - 0.2, 17, 5.4, 0.3, 0, 0x8f5238).kutu(0, 0.5, DUV - 0.03, 17, 1, 0.08, 0, 0x2f5d50).kutu(0, 1.02, DUV, 17, 0.07, 0.1, 0.01, 0xf3e6c8); for (let i = -14; i <= 14; i++) s.kutu(i * 0.6, 0.5, DUV + 0.02, 0.03, 0.9, 0.03, 0, 0x264c42);
  // büyük ekranda maç
  s.kutu(0, 2.02, DUV + 0.08, 2.9, 1.66, 0.12, 0.04, 0x17181a); for (let i = 0; i < 8; i++) s.kutu(-1.2 + i * 0.343, 2.02, DUV + 0.145, 0.343, 1.5, 0.01, 0, i % 2 ? [0.12, 0.5, 0.24, 0.75] : [0.15, 0.58, 0.28, 0.75]);
  const cz = [0.9, 1, 0.92, 0.8]; s.kutu(0, 2.02, DUV + 0.155, 0.02, 1.42, 0.006, 0, cz).simit(0, 2.02, DUV + 0.155, 0.24, 0.01, cz); for (const k of [-1, 1]) { s.kutu(k * 1.03, 2.02, DUV + 0.155, 0.02, 0.8, 0.006, 0, cz).kutu(k * 1.18, 2.42, DUV + 0.155, 0.3, 0.02, 0.006, 0, cz).kutu(k * 1.18, 1.62, DUV + 0.155, 0.3, 0.02, 0.006, 0, cz); }
  for (let i = 0; i < 14; i++) s.kure(-1.1 + r() * 2.2, 1.45 + r() * 1.1, DUV + 0.17, 0.035, 0.05, 0.02, i % 2 ? [0.95, 0.8, 0.2, 0.8] : [0.8, 0.12, 0.12, 0.8], 6, 8); s.kure(0.15, 2.1, DUV + 0.18, 0.025, 0.025, 0.02, [1, 1, 1, 1], 6, 8); s.kutu(-0.98, 2.64, DUV + 0.17, 0.5, 0.13, 0.02, 0.02, 0x141210).kutu(-1.1, 2.64, DUV + 0.185, 0.14, 0.05, 0.01, 0, SARI).kutu(-0.86, 2.64, DUV + 0.185, 0.14, 0.05, 0.01, 0, 0xffffff);
  // koltukta maç izleyenler (sol)
  const K = 0xe0b02e; s.kutu(-3.05, 0.3, DUV + 0.62, 2.9, 0.42, 0.85, 0.1, K).kutu(-3.05, 0.72, DUV + 0.28, 2.9, 0.78, 0.26, 0.11, K); for (const x of [-4.5, -1.6]) s.kutu(x, 0.46, DUV + 0.62, 0.24, 0.64, 0.88, 0.1, K); for (const x of [-3.95, -3.05, -2.15]) s.kutu(x, 0.54, DUV + 0.7, 0.84, 0.13, 0.62, 0.06, 0xefc545);
  arkadas(s, -3.95, 0.58, DUV + 0.56, T[0], 0x1f8a5b, S[0], 1); arkadas(s, -3.05, 0.58, DUV + 0.56, T[1], 0xe8e4da, S[1], 2); arkadas(s, -2.15, 0.58, DUV + 0.56, T[2], 0x7a3fa0, S[2], -1);
  // oyun masası (sağ): kartlar, zarlar, çay
  s.silindir(3.05, 0, DUV + 0.95, 0.09, 0.7, 0x5e3417, 14).silindir(3.05, 0.7, DUV + 0.95, 0.92, 0.07, 0x7d4a22, 36, 0.02).silindir(3.05, 0.765, DUV + 0.95, 0.82, 0.015, 0x1b7a4c, 36);
  for (let i = 0; i < 9; i++) { const a = i * 1.3; const q = 0.2 + (i % 3) * 0.2; s.ekle(sekil().kutu(0, 0, 0, 0.12, 0.008, 0.17, 0.003, i % 3 ? 0xfffdf7 : 0xc82c23).bitir(), yerlestir(3.05 + Math.cos(a) * q, 0.788, DUV + 0.95 + Math.sin(a) * q, 0, a, 0)); }
  for (const [x, z] of [[2.55, 1.45], [3.62, 1.3], [3.1, 0.35]]) s.silindir(x, 0.785, DUV + z, 0.075, 0.012, 0xf4f1ea, 16).torna([[0.032, 0], [0.026, 0.05], [0.04, 0.12]], 0xb5451b, 14, x, 0.797, DUV + z);
  arkadas(s, 2.35, 0.42, DUV + 0.32, T[1], 0x2459b8, S[3], 0); arkadas(s, 3.05, 0.42, DUV + 0.2, T[0], 0xc82c23, S[2], 2); arkadas(s, 3.8, 0.42, DUV + 0.32, T[2], 0x2a2a2c, S[1], -1);
  // duvarda: iskambil, forma ve kupa rafı
  s.kutu(-2.55, 2.25, DUV + 0.02, 0.62, 0.88, 0.05, 0.05, 0xfffdf7).levha(karoNokta(-2.55, 2.25, 0.15), DUV + 0.06, 0.03, 0xe5352b); s.kutu(-3.4, 2.25, DUV + 0.02, 0.62, 0.88, 0.05, 0.05, 0x202020).levha(yildizNokta(-3.4, 2.25, 0.2), DUV + 0.06, 0.03, SARI);
  s.kutu(3.05, 1.9, DUV + 0.14, 2, 0.06, 0.3, 0.01, 0x7d4a22); for (const [x, b] of [[2.45, 0.8], [3.05, 1.15], [3.65, 0.8]]) { s.torna([[0.1 * b, 0], [0.1 * b, 0.05 * b], [0.03 * b, 0.09 * b], [0.03 * b, 0.17 * b], [0.12 * b, 0.27 * b], [0.14 * b, 0.42 * b], [0.12 * b, 0.42 * b], [0, 0.3 * b]], 0xf0b92a, 20, x, 1.93, DUV + 0.16); for (const k of [-1, 1]) s.simit(x + k * 0.15 * b, 1.93 + 0.33 * b, DUV + 0.16, 0.05 * b, 0.014 * b, 0xf0b92a); }
  return s.bitir();
}
/** Tavandan sarkan ampul dizisi */
function isiklar() { const s = sekil(); let o = null; for (let i = 0; i <= 36; i++) { const x = -7.2 + i * 0.4; const u = (((x + 7.2) % 2.4) / 2.4) * 2 - 1; const p = [x, 3.3 + 0.32 * u * u, DUV + 0.4]; if (o) s.cubuk(o, p, 0.012, 0x2b241d, 5); if (i % 2) s.kure(p[0], p[1] - 0.07, p[2], 0.05, 0.065, 0.05, [[1, 0.85, 0.45, 1], [1, 0.45, 0.35, 1], [0.5, 0.75, 1, 1]][((i - 1) / 2) % 3], 8, 10); o = p; } return s.bitir(); }
/** Futbol topu, zar, iskambil, coin: özel güçlerin nesneleri. Yarıçap ya da kenar 1. */
function topModeli() { const s = sekil().kure(0, 0, 0, 1, 1, 1, 0xfaf8f2, 18, 26); const g = (1 + Math.sqrt(5)) / 2; const n = Math.hypot(1, g); for (const a of [-1, 1]) for (const b of [-g, g]) for (const p of [[0, a, b], [a, b, 0], [b, 0, a]]) s.kure(...p.map((q) => (q / n) * 0.8), 0.33, 0.33, 0.33, 0x17181c, 8, 10); return s.bitir(); }
function zarModeli() { const s = sekil().kutu(0, 0, 0, 1, 1, 1, 0.14, 0xfffdf7); const N = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, 1], [-1, 1], [1, -1]], 5: [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], 6: [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]] }; for (const [e, k, a] of [[2, 1, 6], [2, -1, 1], [0, 1, 5], [0, -1, 2], [1, 1, 4], [1, -1, 3]]) for (const [u, w] of N[a]) { const p = [0, 0, 0]; p[e] = k * 0.48; p[(e + 1) % 3] = u * 0.25; p[(e + 2) % 3] = w * 0.25; const b = [0.09, 0.09, 0.09]; b[e] = 0.045; s.kure(...p, ...b, 0x17181c, 6, 8); } return s.bitir(); }
function kartModeli() { const s = sekil().kutu(0, 0, 0, 0.7, 1, 0.03, 0.015, 0xfffdf7); for (const z of [0.018, -0.018]) { s.levha(karoNokta(0, 0, 0.17), z, 0.012, 0xe5352b); for (const k of [-1, 1]) s.levha(karoNokta(k * 0.25, -k * 0.37, 0.05), z, 0.012, 0xe5352b); } return s.bitir(); }
const coinModeli = () => sekil().ekle(sekil().silindir(0, -0.12, 0, 1, 0.24, 0xf4bd2a, 20, 0.05).bitir(), yerlestir(0, 0, 0, PI / 2)).levha(yildizNokta(0, 0, 0.6), 0.13, 0.04, 0xfff0b0).bitir();
/** Garaj'ın turnuva sayfasındaki gibi: lacivert gece, yıldızlar, ortada yıldızlı penalti amblemi, seyirci ve sahne ışıkları. */
function kupa() {
  const s = sekil(); let t = 23; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
  const yildizli = (x, y, z, b, c, a = 0) => s.levha(Array.from({ length: 10 }, (_, i) => { const q = a + PI / 2 + (i * PI) / 5; const u = i % 2 ? b * 0.42 : b; return [x + Math.cos(q) * u, y + Math.sin(q) * u]; }), z, 0.06, c);
  for (let i = -5; i <= 5; i++) for (let j = 0; j < 4; j++) { const c = 0.75 + r() * 0.2; s.kutu(i * 1.5, -0.05, 1.6 - j * 1.5, 1.485, 0.1, 1.485, 0.01, [0.09 * c, 0.13 * c, 0.33 * c]); }
  for (let i = -14; i <= 14; i++) s.kutu(i * 0.5, 0.004, 1.15, 0.26, 0.008, 0.06, 0, i % 2 ? 0x9db6ff : 0x3a5ce0);
  s.kutu(0, 2.6, DUV - 0.6, 17, 5.4, 0.3, 0, 0x0b1440);
  for (let i = 0; i < 34; i++) { const x = (r() - 0.5) * 13; const y = 1.7 + r() * 3; if (Math.hypot(x, y - 2.35) > 1.45) yildizli(x, y, DUV - 0.42, 0.06 + r() * 0.17, i % 5 ? 0x3550b0 : 0xd9a92a, r()); }
  // seyirci sıraları
  for (let j = 0; j < 3; j++) { s.kutu(0, 0.3 + j * 0.3, DUV + 0.35 - j * 0.3, 15, 0.6 + j * 0.02, 0.3, 0.02, 0x0c1640); for (let i = 0; i < 26; i++) { const x = -6.6 + i * 0.52 + (j % 2) * 0.26 + r() * 0.08; const y = 0.78 + j * 0.3 + r() * 0.05; const z = DUV + 0.35 - j * 0.3; s.kure(x, y, z, 0.1, 0.125, 0.1, [0x6d5a62, 0x5c4a56, 0x7a6870][i % 3], 8, 10).kutu(x, y - 0.22, z, 0.3, 0.2, 0.18, 0.06, [0x6e1c2c, 0x8a7430, 0x24398c, 0x6f7aa8][(i * 3 + j) % 4]); } }
  s.kutu(0, 0.42, DUV + 0.62, 15, 0.84, 0.08, 0.02, 0x14246e).kutu(0, 0.86, DUV + 0.63, 15, 0.05, 0.11, 0.02, SARI); for (let i = -6; i <= 6; i++) if (i) yildizli(i * 1.05, 0.43, DUV + 0.68, 0.2, 0x5f7cd8);
  // ortada büyük kupa ve yıldız halkası
  const G = 0xf0b92a; s.torna([[0.5, 0], [0.5, 0.12], [0.3, 0.2], [0.1, 0.32], [0.09, 0.55], [0.34, 0.78], [0.52, 1.15], [0.56, 1.6], [0.5, 1.6], [0.42, 1.2], [0, 0.9]], G, 34, 0, 1.45, DUV - 0.05); for (const k of [-1, 1]) s.simit(k * 0.62, 2.68, DUV - 0.05, 0.2, 0.045, G); yildizli(0, 2.68, DUV + 0.5, 0.24, 0xffffff);
  for (let i = 0; i < 9; i++) { const q = PI * (0.02 + i * 0.12); yildizli(Math.cos(q) * 1.2, 2.35 + Math.sin(q) * 1.2, DUV - 0.2, 0.15, i % 2 ? 0xffffff : SARI); }
  return s.bitir();
}
function yazi(m, metin, renk) { const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const g = c.getContext('2d'); let d = null; const ciz = () => { g.clearRect(0, 0, 1024, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 210px Manrope,sans-serif'; g.shadowColor = renk; g.shadowBlur = 34; g.fillStyle = renk; g.fillText(metin, 512, 136, 960); g.shadowBlur = 0; g.fillStyle = '#fffbe8'; g.globalAlpha = 0.55; g.fillText(metin, 512, 136, 960); g.globalAlpha = 1; d = m.doku(c, d); }; ciz(); document.fonts?.load?.('800 210px Manrope').then(ciz).catch(() => {}); return d; }
function yildiz(m) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.translate(128, 128); const r = g.createRadialGradient(0, 0, 0, 0, 0, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,240,190,.95)'); r.addColorStop(1, 'rgba(255,170,40,0)'); g.fillStyle = r; g.beginPath(); for (let i = 0; i < 24; i++) { const u = i % 2 ? 34 : [126, 84, 104][(i / 2) % 3]; g.lineTo(Math.cos((i / 24) * 2 * PI) * u, Math.sin((i / 24) * 2 * PI) * u); } g.fill(); return m.doku(c); }

const VURAN = { yumruk: ['el', 0], capraz: ['el', 1], tekme: ['ayak', 1], aparkat: ['el', 1], celme: ['ayak', 1], havayum: ['el', 1], havatek: ['ayak', 1], tut: ['el', 1], koz: ['el', 1], duses: ['ayak', 1] };
const BIR = yerlestir(0, 0, 0); const PAR = { kafa: 0.24, kol: 0.24, bacak: 0.1, forma: 0.12, sort: 0.1, corap: 0.1, ayak: 0.55, sac: 0.35, goz: 0.85, bilek: 0.3, el: 0.4 };

/** Sahneyi kurar; 3B yoksa null. gor: iki dövüşçünün görünümü { ten, sac, forma, pantolon, eldiven, yuz: tuval ya da null } */
export function sahneKur(tuval, gor) {
  const m = motorKur(tuval); if (!m) return null; const P = m.govde(bedenAgi()); 
  const A = { yum: [m.ag(yumrukModeli(false)), m.ag(yumrukModeli(true))], bot: [m.ag(botModeli(false)), m.ag(botModeli(true))], oda: m.ag(oda()), isik: m.ag(isiklar()), kupa: m.ag(kupa()), futbol: m.ag(topModeli()), zar: m.ag(zarModeli()), kart: m.ag(kartModeli()), coin: m.ag(coinModeli()), pano: m.ag(levhaModeli()), top: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 6, 8).bitir()), sil: m.ag(sekil().torna([[0, 0], [1, 0], [1, 1], [0, 1]], 0xffffff, 8).bitir()) };
  const tabela = yazi(m, 'GARAJ', '#ffc21a'); const isin = yildiz(m); const Y = [null, null]; const yuzler = [null, null];
  let yer = 'bulusma'; const yuzle = (i) => { if (gor[i].yuz) { Y[i] = m.doku(gor[i].yuz, Y[i] ?? undefined); yuzler[i] = Y[i]; } else yuzler[i] = null; };
  const du = [0, 1].map(() => ({ p: [...GARD], on: BAKIS, x: 0, iz: [], son: null })); let par = []; let sars = 0; const kam = { x: 0, g: 3.6, y: 1, yak: 0, yx: 0, yy: 1.6 }; let kir = 0; let mermi = []; let kis = 0; 
  const rast = () => { kir = (kir * 9301 + 49297) % 233280; return kir / 233280 - 0.5; }; const toz = (x, n) => { for (let i = 0; i < n; i++) par.push({ tur: 'toz', p: [x + rast() * 0.2, 0.08, rast() * 0.3], v: [rast() * 0.02, 0.008 + (rast() + 0.5) * 0.01, rast() * 0.02], ag: 0, t: 0, o: 20, b: 0.07 + (rast() + 0.5) * 0.08, r: 0xd8cbb4 }); };

  const sac = (tur, p, yon) => ({ tur, p, v: [yon * (0.01 + (rast() + 0.5) * 0.04), 0.03 + (rast() + 0.5) * 0.05, rast() * 0.04], ag: 0.0032, t: 0, o: 36, b: { zar: 0.13, coin: 0.07, kart: 0.26 }[tur], a: rast() * 6 });

  /** Bir kurallar karesi: duruşlar hedefe yaklaşır, izler ve parçacıklar ilerler. */
  function ilerle(s, yakin, ders) {
    s.o.forEach((f, i) => {
      const d = du[i]; let [h, k] = hedefDurus(f, s, i); if (f.yon < 0) h = ayna(h); if (d.yon && d.yon !== f.yon && f.d !== 'dus') k = Math.max(k, 0.35); d.yon = f.yon; if (s.dur > 0 && f.d !== 'sersem' && f.d !== 'dus') k *= 0.35; for (let j = 0; j < 20; j++) d.p[j] += (h[j] - d.p[j]) * k; d.on += (BAKIS * f.yon - d.on) * 0.28;
      const titre = s.dur > 0 && (f.d === 'sersem' || f.d === 'dus') ? (s.dur % 2 ? 0.025 : -0.025) : 0; d.x = f.x / 1000 + d.p[0] + titre; d.son = kemikler(d.p, d.x, d.on + d.p[4], f.y / 1000);
      const v = f.d === 'vur' && VURAN[f.h]; const H = v && HAREKET[f.h]; if (v && f.t > H.bas - 4 && f.t <= H.bas + H.ak + 1) d.iz.push(d.son[v[0]][v[1]]); else d.iz.shift(); if (d.iz.length > 7) d.iz.shift();
    });
    s.o.forEach((f) => { if (f.d === 'vur' && f.h === 'kapis' && s.dur === 0 && f.t > HAREKET.kapis.bas && f.t % 2) par.push(sac('coin', [f.x / 1000 - f.yon * 0.2, 0.5 + (rast() + 0.5), rast() * 0.4], -f.yon)); });
    s.o.forEach((f, i) => { const x = f.x / 1000; if (s.flas > 0 && s.ozelci === i) for (let k = 0; k < 2; k++) { const a = rast() * 6.3; par.push({ tur: 'top', p: [x + Math.cos(a) * 0.6, 0.3 + (rast() + 0.5) * 1.5, Math.sin(a) * 0.4], v: [-Math.cos(a) * 0.025, 0.02, -Math.sin(a) * 0.015], ag: 0, t: 0, o: 20, b: 0.022, r: k ? SARI : 0xff6a3c }); } if (f.d === 'vur' && s.dur === 0 && (f.h === 'kapis' || f.h === 'duses') && f.t > HAREKET[f.h].bas && f.t <= HAREKET[f.h].bas + HAREKET[f.h].ak) toz(x - f.yon * 0.25, 1); });
    if (s.dur === 0) for (const q of s.mermi) { toz(q.x / 1000 - q.yon * 0.3, 1); if (q.t % 2) par.push({ tur: 'top', p: [q.x / 1000 - q.yon * 0.25, 0.05, rast() * 0.2], v: [-q.yon * 0.03, 0.03 + rast() * 0.03, rast() * 0.03], ag: 0.003, t: 0, o: 16, b: 0.02, r: 0xff8a2c }); } mermi = s.mermi; kis += ((s.flas > 0 ? 1 : 0) - kis) * 0.25;
    par = par.filter((q) => { q.t++; q.p = [q.p[0] + q.v[0], q.p[1] + q.v[1], q.p[2] + q.v[2]]; q.v[1] -= q.ag; if (q.p[1] < 0.02) { q.p[1] = 0.02; q.v = q.v.map((a) => a * 0.5); } return q.t < q.o; }); sars *= 0.86;
    const [a, b] = du; const u = Math.abs(a.x - b.x); const hx = (a.x + b.x) / 2; kam.x += (Math.max(-2.2, Math.min(2.2, hx)) - kam.x) * 0.12; kam.g += (Math.max(2.35, Math.min(4.1, u + (ders ? 2.3 : 1.5))) - kam.g) * 0.07; const yk = Math.max(s.o[0].y, s.o[1].y) / 1000; kam.y += (yk * 0.6 - (ders ? 0.55 : 0) - kam.y) * 0.1;
    const hy = yakin >= 0; kam.yak += ((hy ? 1 : 0) - kam.yak) * (hy ? (s.flas > 0 ? 0.2 : 0.07) : 0.14); if (hy) { const q = du[yakin].son.bas; kam.yx += (q[0] - kam.yx) * (kam.yak < 0.1 ? 1 : 0.15); kam.yy += (q[1] - kam.yy) * (kam.yak < 0.1 ? 1 : 0.15); }
  }
  function olay(o, s) {
    if (o.ad === 'carpisti') { sars = 0.05; par.push({ tur: 'isin', p: [o.x / 1000, 0.4, 0.3], v: [0, 0, 0], ag: 0, t: 0, o: 12, b: 0.7, r: 0xffffff, a: 0 }); toz(o.x / 1000, 12); }
    if (o.ad === 'vurdu' || o.ad === 'savundu') {
      const a = s.o[o.i]; const b = s.o[1 - o.i]; const yon = b.x > a.x ? 1 : -1; const p = [b.x / 1000 - yon * 0.16, o.y / 1000 + (o.h === 'yumruk' || o.h === 'capraz' ? 0.18 : 0), 0.34]; const sv = o.ad === 'savundu'; if (o.h === 'koz') for (let i = 0; i < 7; i++) par.push(sac('kart', [p[0], p[1] - 0.25, 0.45], i % 2 ? yon : -yon)); if (o.h === 'duses') par.push(sac('zar', [...p], yon), sac('zar', [...p], -yon)); const g = sv ? 0.5 : (HAREKET[o.h].cok ? 80 : HAREKET[o.h].hasar) / 60;
      par.push({ tur: 'isin', p, v: [0, 0, 0], ag: 0, t: 0, o: sv ? 8 : 11, b: sv ? 0.2 : 0.3 + g * 0.16, r: sv ? 0x9fd8ff : 0xffffff, a: rast() * 3 }); const adet = sv ? 6 : Math.round(8 + g * 8);
      for (let i = 0; i < adet; i++) par.push({ tur: 'top', p: [...p], v: [yon * (0.02 + (rast() + 0.5) * 0.06) * (sv ? -0.6 : 1), rast() * 0.09 + 0.02, rast() * 0.05], ag: 0.0035, t: 0, o: 16 + Math.round((rast() + 0.5) * 14), b: 0.012 + (rast() + 0.5) * 0.018, r: sv ? 0xbfe6ff : i % 3 ? SARI : 0xffffff }); sars = Math.max(sars, sv ? 0.012 : 0.02 + g * 0.022 + (o.son ? 0.06 : 0));
    }
    if (o.ad === 'indi' || o.ad === 'yereDustu') { const x = s.o[o.i].x / 1000; const n = o.ad === 'indi' ? 6 : 16; for (let i = 0; i < n; i++) par.push({ tur: 'toz', p: [x + rast() * 0.5, 0.06, rast() * 0.5], v: [rast() * 0.05, 0.004 + (rast() + 0.5) * 0.008, rast() * 0.03], ag: 0, t: 0, o: 22 + Math.round((rast() + 0.5) * 12), b: 0.06 + (rast() + 0.5) * 0.08, r: 0xcdbfa8 }); if (o.ad !== 'indi') sars = Math.max(sars, 0.045); }
  }
  function ciz(n) {
    const w = tuval.clientWidth || 2; const h = tuval.clientHeight || 2; const oran = w / h; const yk = kam.yak * kam.yak * (3 - 2 * kam.yak); const gen0 = Math.max(kam.g, oran > 1 ? 3 * oran : 0); const genYuk = gen0 / oran; const Z = 6.4; const aci = 2 * Math.atan(genYuk / 2 / Z); const aciY = 2 * Math.atan(Math.max(1.15, 1.25 / oran) / 2 / 3);
    const ay = genYuk * (oran > 1 ? 0.34 : 0.3) + kam.y; const kar = (p, q) => p + (q - p) * yk; const sx = Math.sin(n / 17) * sars; const sy = Math.cos(n / 13) * sars; const hedef = [kar(kam.x, kam.yx) + sx, kar(ay, kam.yy - 0.08) + sy, 0]; const goz = [kar(kam.x * 0.86, kam.yx * 0.97) + sx, kar(Math.max(1.25, ay * 1.02), kam.yy + 0.02) + sy, kar(Z, 3)];
    const pv = carp4(perspektif(kar(aci, aciY), oran, 0.3, 40), bakis(goz, hedef)); const kr = Math.round(255 - 175 * kis); const KR = (kr << 16) | (kr << 8) | kr; const gece = yer === 'kupa'; const l = gece ? [{ a: A.kupa, m: BIR, p: 0.45, r: KR }] : [{ a: A.oda, m: BIR, p: 0.25, r: KR }, { a: A.isik, m: BIR, p: 0.3, g: false }, { a: A.pano, m: yerlestir(0, 3.08, DUV + 0.05, 0, 0, 0, [0.8, 0.2, 1]), d: tabela, dm: 2, i: 1, g: false }];
    if (gece) for (const x of [-3.4, 0, 3.4]) l.push({ a: A.pano, m: yerlestir(x, 4.3, DUV + 0.3, 0, 0, 0, [3, 3, 1]), d: isin, dm: 2, r: 0x6f8cff, s: 0.5, i: 1, g: false });
    du.forEach((d, i) => { if (!d.son) return; const g = gor[i]; const renk = { kafa: g.ten, kol: g.ten, bacak: g.pantolon, forma: g.forma, sort: g.pantolon, corap: g.pantolon, ayak: 0xffffff, sac: g.sac, goz: 0xffffff, bilek: g.ten, el: g.eldiven }; for (const k of [0, 1]) l.push({ a: A.yum[k], m: d.son.ke.subarray((4 + k * 4) * 16, (5 + k * 4) * 16), p: 0.35 }, { a: A.bot[k], m: d.son.ke.subarray((6 + k * 4) * 16, (7 + k * 4) * 16), p: 0.4 }); P.forEach((a, j) => { const ad = PARCA[j]; if (ad === 'el' || ad === 'ayak') return; const q = { a, m: BIR, ke: d.son.ke, r: renk[ad], p: PAR[ad] }; if (yuzler[i] && (ad === 'kafa' || ad === 'goz')) { q.d = yuzler[i]; q.dk = YUZ_DK; q.p = 0.12; } l.push(q); }); });
    du.forEach((d, i) => { for (let j = 1; j < d.iz.length; j++) { const k = j / d.iz.length; if (Math.hypot(...d.iz[j].map((x, e) => x - d.iz[j - 1][e])) > 0.01) l.push({ a: A.sil, m: arasi(d.iz[j - 1], d.iz[j], 0.02 + k * 0.05), r: i ? 0xbfe6ff : 0xfff0b0, i: 1, s: k * 0.4, g: false }); } });
    for (const q of mermi) { const x = q.x / 1000; l.push({ a: A.futbol, m: yerlestir(x, 0.42, 0, 0, 0.4, -q.x / 260, 0.24), p: 0.5 }, { a: A.pano, m: yerlestir(x, 0.42, -0.25, 0, 0, q.t * 0.2, [0.6, 0.6, 1]), d: isin, dm: 2, r: 0xffc24a, s: 0.55, i: 1, g: false }); }
    for (const q of par) { const u = q.t / q.o; if (q.tur === 'isin') { const b = q.b * (0.55 + 0.7 * Math.sqrt(u)); l.push({ a: A.pano, m: yerlestir(...q.p, 0, 0, q.a, [b, b, 1]), d: isin, dm: 2, r: q.r, s: 1 - u * u, i: 1, g: false }); } else if (['zar', 'coin', 'kart'].includes(q.tur)) l.push({ a: A[q.tur], m: yerlestir(...q.p, q.a + q.t * 0.21, q.t * 0.17, q.a, q.b * Math.min(1, 4 - 4 * u)), p: 0.5 }); else if (q.tur === 'toz') l.push({ a: A.top, m: yerlestir(...q.p, 0, 0, 0, q.b * (1 + u)), r: q.r, s: 0.34 * (1 - u), g: false }); else l.push({ a: A.top, m: yerlestir(...q.p, 0, 0, 0, q.b * (1 - u * 0.6)), r: q.r, i: 1, g: false }); }
    m.ciz({ gun: [-0.35, 1, 0.8], ...(gece ? { gunR: [1.7, 1.72, 1.9], ust: [0.5, 0.58, 0.9], alt: [0.2, 0.24, 0.46], sis: [0x070d30, 0.4, 1.4, 5] } : { gunR: [1.95, 1.72, 1.42], ust: [0.5, 0.56, 0.64], alt: [0.34, 0.26, 0.2], sis: [0x3a2c22, 0.4, 1.4, 5] }), pv, goz, golge: { m: [kam.x, 0.8, 0], r: 3.4 }, zemin: gece ? 0x070d30 : 0x2a1d15, l });
  }
  return { ilerle, olay, ciz, yuzle, arena: (ad) => { yer = ad; }, sifirla: () => { par = []; mermi = []; kis = 0; du.forEach((d) => { d.iz = []; }); }, kapat: m.kapat };
}
