// Garaj Ligi 3B — haber stüdyosu: kavisli dev ekran, keskin kesimli ışıklı paneller, sekizgen masa ve gerçekçi spiker. Kendi tuvalinde çizilir; kapanınca ekran kartını bırakır.
import { gercekMotor } from '../../dovus/gercek.js';
import { sekil, levhaModeli } from '../../../uc/sekil.js';
import { yerlestir, pencere } from '../../../uc/matris.js';
import { spikerCoz, spikerKur3 } from './spiker3.js';
import { BAYRAK, bayrakCiz } from '../bayrak.js';

const YT = 'Barlow, system-ui, sans-serif'; const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const al = (ad) => fetch(`spiker/${ad}`).then((r) => { if (!r.ok) throw new Error(`${ad}: ${r.status}`); return r; });
const resim = async (ad) => createImageBitmap(await al(ad).then((r) => r.blob()), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
let model = null; const yukle = () => { model ??= Promise.all([al('spiker.bin').then((r) => r.arrayBuffer()).then(spikerCoz), ...['g.webp', 'b.webp', 's.webp', 'g-n.jpg', 'b-n.jpg', 'g-m.jpg', 'b-m.jpg'].map(resim)]).catch((e) => { model = null; throw e; }); return model; };

const BUZ = [0.45, 0.85, 1, 1]; const PANEL = 13; const PW = 0.9; const PH = 2.7; const R = 6; const ALT = 0.74; const BIR = yerlestir(0, 0, 0);
const panelYeri = (i, y, h, geri = 0) => { const a = (i - (PANEL - 1) / 2) * (PW / R); return yerlestir(Math.sin(a) * (R + geri), y, 3.4 - Math.cos(a) * (R + geri), 0, -a, 0, [PW / 2 + 0.001, h / 2, 1]); };

/** Dev ekranın görüntüsü: derin mavi, kesişen cam bıçakları, perspektif saha çizgileri, marka ve spor simgeleri. */
function duvar() {
  const W = 4096; const H = 945; const [c, g] = tuval(W, H); const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#020c38'); f.addColorStop(0.45, '#06309c'); f.addColorStop(0.72, '#0c58dc'); f.addColorStop(1, '#03134a'); g.fillStyle = f; g.fillRect(0, 0, W, H);
  let t = 7; const z = () => { t = (t * 16807) % 2147483647; return t / 2147483647; };
  for (let i = 0; i < 46; i++) { const x = z() * W; const w = 60 + z() * 420; const e = 260 + z() * 380; const y = z() * H * 0.5; const h = 120 + z() * H * 0.8; const q = g.createLinearGradient(x, y, x + w + e, y + h); const p = 0.05 + z() * 0.2; q.addColorStop(0, `rgba(190,232,255,${p})`); q.addColorStop(1, 'rgba(40,120,255,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w - e, y + h); g.lineTo(x - e, y + h); g.fill(); g.strokeStyle = `rgba(205,240,255,${p * 1.5})`; g.lineWidth = 2; g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w - e, y + h); g.stroke(); }
  const U = H * 0.74; g.lineWidth = 2.5; g.strokeStyle = 'rgba(170,225,255,.5)'; for (let i = -40; i <= 40; i++) { g.beginPath(); g.moveTo(W / 2 + i * 46, U); g.lineTo(W / 2 + i * 260, H); g.stroke(); } for (let i = 0; i < 9; i++) { const y = U + (H - U) * (i / 9) ** 1.9; g.globalAlpha = 0.25 + i * 0.08; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.globalAlpha = 1;
  const p = g.createLinearGradient(0, U - 90, 0, U + 60); p.addColorStop(0, 'rgba(150,225,255,0)'); p.addColorStop(0.6, 'rgba(190,240,255,.75)'); p.addColorStop(1, 'rgba(150,225,255,0)'); g.fillStyle = p; g.fillRect(0, U - 90, W, 150);
  g.textBaseline = 'middle'; g.textAlign = 'center'; for (const m of [-4.4, -1.18, 1.35, 4.4]) { const x = W / 2 + m * 350; g.font = `600 92px ${YT}`; if ('letterSpacing' in g) g.letterSpacing = '12px'; g.shadowColor = '#5fc8ff'; g.shadowBlur = 34; g.fillStyle = '#eaf8ff'; g.fillText('SPOR HABER', x, H * 0.585); g.shadowBlur = 0; if ('letterSpacing' in g) g.letterSpacing = '0px'; g.fillStyle = '#9fe2ff'; g.fillRect(x - 285, H * 0.645, 570, 4); simgeler(g, x, H * 0.49); }
  return c;
}
/** Ekranın üstündeki küçük sporcu çizimleri: baş ve çizgi beden. */
function simgeler(g, x, y) {
  const L = [[[0, -8, -6, 14], [-6, 14, -20, 34], [-6, 14, 14, 26], [14, 26, 12, 42], [0, -8, 18, 2], [0, -8, -18, 6]], [[0, -8, 0, 16], [0, 16, -12, 42], [0, 16, 12, 42], [0, -6, 14, -28], [0, -6, -14, 8]], [[0, -8, 4, 16], [4, 16, -8, 40], [4, 16, 20, 34], [0, -6, 22, -14], [0, -6, -20, -14]], [[0, -8, -4, 14], [-4, 14, 16, 22], [16, 22, 8, 42], [-4, 14, -18, 38], [0, -6, 20, 8]]];
  g.lineCap = 'round'; g.lineWidth = 8; g.strokeStyle = g.fillStyle = '#d8f3ff'; for (let i = 0; i < 9; i++) { const o = x + (i - 4) * 66; g.beginPath(); g.arc(o + 2, y - 20, 8, 0, 7); g.fill(); for (const [a, b, c, d] of L[i % 4]) { g.beginPath(); g.moveTo(o + a, y + b); g.lineTo(o + c, y + d); g.stroke(); } if (i % 4 === 0) { g.beginPath(); g.arc(o + 30, y + 40, 6, 0, 7); g.fill(); } }
}
/** Basın toplantısının arkalığı: açık renk levhada sıra sıra lig, sponsor ve kulüp yazıları. */
function basinDuvari({ a, b, ad }) {
  const W = 4096; const H = 945; const [c, g] = tuval(W, H); const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#f6f8fc'); f.addColorStop(0.7, '#dfe5f0'); f.addColorStop(1, '#b9c2d3'); g.fillStyle = f; g.fillRect(0, 0, W, H); const koyu = [a, b].find((h) => acik(h) < 120) ?? '#101a3a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) { const X = 200 + x * 410 + (y % 2) * 205; const Y = 84 + y * 156; const n = (x + y * 2) % 3; if (n === 0) { g.fillStyle = koyu; g.fillRect(X - 150, Y - 44, 300, 88); g.fillStyle = '#fff'; g.font = `800 56px ${YT}`; g.fillText('GARAJ LİGİ', X, Y + 4, 270); } else { g.fillStyle = n === 1 ? koyu : '#33405e'; g.font = `800 ${n === 1 ? 60 : 54}px ${YT}`; g.fillText(n === 1 ? ad : 'Mürsel Amca', X, Y + 4, 330); } }
  const q = g.createRadialGradient(W / 2, H * 0.4, 200, W / 2, H * 0.5, W * 0.5); q.addColorStop(0, 'rgba(255,255,255,.18)'); q.addColorStop(1, 'rgba(6,12,34,.42)'); g.fillStyle = q; g.fillRect(0, 0, W, H); return c;
}
/** Röportajda arkadaki ekran: menajerin Garaj'daki profil fotoğrafı, altında adı ve kulübü. Fotoğrafı yoksa baş harfleri. */
function menajerYuzu({ a, b, ad, menajer: { ad: kim, foto, alt = `${ad} menajeri` } }) {
  const [c, g] = tuval(800, 1000); const f = g.createLinearGradient(0, 0, 800, 1000); f.addColorStop(0, a); f.addColorStop(1, '#070d24'); g.fillStyle = f; g.fillRect(0, 0, 800, 1000); g.save(); g.beginPath(); g.rect(40, 40, 720, 720); g.clip();
  if (foto) { const k = Math.max(720 / foto.width, 720 / foto.height); g.imageSmoothingQuality = 'high'; g.drawImage(foto, 400 - foto.width * k / 2, 400 - foto.height * k / 2, foto.width * k, foto.height * k); } else { g.fillStyle = b; g.fillRect(40, 40, 720, 720); g.fillStyle = acik(b) > 140 ? '#0a1230' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 330px ${YT}`; g.fillText(kim.split(/\s+/).slice(0, 2).map((x) => [...x][0] ?? '').join('').toLocaleUpperCase('tr'), 400, 420, 620); } g.restore();
  g.fillStyle = '#fff'; g.fillRect(0, 760, 800, 130); g.fillStyle = '#071547'; g.textAlign = 'left'; g.textBaseline = 'middle'; let p = 86; do { g.font = `800 ${p}px ${YT}`; p -= 4; } while (g.measureText(kim).width > 720 && p > 30); g.fillText(kim, 40, 828); g.fillStyle = '#eaf8ff'; p = 58; do { g.font = `700 ${p}px ${YT}`; p -= 3; } while (g.measureText(alt).width > 720 && p > 24); g.fillText(alt, 40, 946); g.strokeStyle = '#eaf8ff'; g.lineWidth = 14; g.strokeRect(7, 7, 786, 986); return c;
}
/** Basın toplantısında masadaki mikrofonlar: ayak, eğik boyun, süngerli baş ve kanal halkası. */
function mikrofonlar() { const [x, z] = MASA; const s = sekil(); [[-0.3, 0.24, 0xd4152c], [-0.2, 0.3, 0x0b46e0], [-0.1, 0.25, 0xf2b21a], [0, 0.31, 0x12a05a], [0.1, 0.25, 0xe8ebf2]].forEach(([dx, dz, r], i) => { const X = x + dx; const Z = z + dz - 0.06; const e = (i - 2) * 0.025; s.torna([[0, 0], [0.038, 0], [0.038, 0.01], [0.012, 0.018], [0, 0.018]], 0x15171d, 24, X, 1.018, Z); s.cubuk([X, 1.03, Z], [X - e, 1.15, Z - 0.05], 0.0045, 0x2a2e38, 10); s.cubuk([X - e, 1.15, Z - 0.05], [X - e * 1.3, 1.185, Z - 0.075], 0.011, 0x1a1c22, 14); s.cubuk([X - e * 1.05, 1.158, Z - 0.056], [X - e * 1.15, 1.17, Z - 0.064], 0.017, r, 18); s.kure(X - e * 1.4, 1.2, Z - 0.085, 0.019, 0.023, 0.019, 0x0c0d11, 14, 18); }); return s.bitir(); }
/** Omuz üstü haber penceresi: kulübün renkleri ve kısa adı, manşette maçtan alınan kare. */
function pencereYuzu({ a, b, kisa, foto }) {
  const [c, g] = tuval(1024, 640); g.fillStyle = a; g.fillRect(0, 0, 1024, 640); g.fillStyle = b; g.beginPath(); g.moveTo(700, 0); g.lineTo(1024, 0); g.lineTo(1024, 640); g.lineTo(460, 640); g.fill();
  if (foto) { const k = Math.max(1024 / foto.width, 640 / foto.height); g.drawImage(foto, (1024 - foto.width * k) / 2, (640 - foto.height * k) / 2, foto.width * k, foto.height * k); } else { const q = g.createLinearGradient(0, 0, 0, 640); q.addColorStop(0, 'rgba(3,12,48,.1)'); q.addColorStop(1, 'rgba(3,12,48,.72)'); g.fillStyle = q; g.fillRect(0, 0, 1024, 640); let p = 330; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; do { g.font = `800 ${p}px ${YT}`; p -= 8; } while (g.measureText(kisa).width > 860); g.fillText(kisa, 512, 330); }
  g.strokeStyle = '#eaf8ff'; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 626); return c;
}
function kupaYazisi() { const [c, g] = tuval(512, 256); g.clearRect(0, 0, 512, 256); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#0a2fae'; g.font = `800 92px ${YT}`; g.fillText('GARAJ', 256, 86); g.fillStyle = '#0b8fe0'; g.fillText('SPOR', 256, 176); return c; }

/** Salonun hareketsiz parçaları tek ağda. */
function salon() {
  const s = sekil(); for (let i = -1; i <= PANEL; i++) { const a = (i - (PANEL - 1) / 2) * (PW / R); const k = (y, h, r, d, g = 0.1) => s.ekle(sekil().kutu(0, 0, 0, PW + 0.02, h, d, 0, r).bitir(), yerlestir(Math.sin(a) * (R + g), y, 3.4 - Math.cos(a) * (R + g), 0, -a, 0)); k(0.3, 0.6, 0x080c1e, 0.12, 0.02); k(ALT + PH + 0.16, 0.26, 0x0c1022, 0.2, 0.02); k(ALT - 0.1, 0.03, [0.7, 0.92, 1, 1], 0.14, 0); k(ALT + PH + 0.02, 0.025, [0.7, 0.92, 1, 1], 0.14, 0); }
  // iki yanda keskin, eğik kanatlar
  for (const y of [-1, 1]) for (let i = 0; i < 4; i++) { const e = 0.55; const x = y * (3.35 + i * 0.55); const z = -1.5 + i * 0.55; const l = [[-0.26, 0], [0.12, 0], [0.12 + e, 3.7], [-0.26 + e, 3.7]]; const p = sekil().levha(y > 0 ? l : l.map(([a, b]) => [-a, b]).reverse(), 0, 0.16, i % 2 ? 0x1a2550 : 0x121a3a).bitir(); s.ekle(p, yerlestir(x, 0, z, 0, -y * 0.35, 0)); }
  // tavan: üçgen kesitli ışık çubukları
  for (const [x, z, a] of [[-2.2, -0.6, 0.5], [0.2, -1.2, -0.25], [2.5, -0.5, -0.6]]) s.ekle(sekil().kutu(0, 0, 0, 1.9, 0.05, 0.09, 0, [1, 0.99, 0.97, 1]).bitir(), yerlestir(x, 3.75, z, 0, a, 0));
  return s.bitir();
}
/** Kanatların ışıklı kenarları: rengi haberin kulübünden gelir. */
function kenarlar() { const s = sekil(); for (const y of [-1, 1]) for (let i = 0; i < 4; i++) { const e = 0.55; const l = [[-0.3, 0], [-0.26, 0], [-0.26 + e, 3.7], [-0.3 + e, 3.7]]; s.ekle(sekil().levha(y > 0 ? l : l.map(([a, b]) => [-a, b]).reverse(), 0.03, 0.18, [1, 1, 1, 1]).bitir(), yerlestir(y * (3.35 + i * 0.55), 0, -1.5 + i * 0.55, 0, -y * 0.35, 0)); } return s.bitir(); }
/** Bayrağın direği: ince krom gövde, yuvarlak taban ve tepede top. Bayrak buna bağlanır, haber bayraklıysa yerden yükselir. */
const DIREK = { z: -0.8, boy: 1.98, dilim: 30, dikey: { x: 0.2, h: 0.33 }, yatay: { x: 0.56, h: 0.56 } };
function direk() { const s = sekil(); s.torna([[0, 0], [0.15, 0], [0.15, 0.02], [0.13, 0.035], [0.03, 0.05], [0.014, 0.08], [0.012, DIREK.boy], [0, DIREK.boy]], 0xcfd6e2, 28); s.torna([[0, 0], [0.02, 0.008], [0.03, 0.03], [0.02, 0.052], [0, 0.06]], 0xe8b84a, 24, 0, DIREK.boy - 0.005, 0); return s.bitir(); }
/** Dalgalanan bayrağın dikey dilimleri: [{m, dk}]. Her dilim öncekinin bittiği yerden başlar, kumaş kopmaz. a: 0 yerde, 1 göndere çekili. */
export function bayrakDilimleri(t, a = 1, { x, h } = DIREK.yatay) {
  const { z, boy, dilim: n } = DIREK; const en = BAYRAK.en * h; const d = en / n; const y = boy - 0.06 - h / 2 - (1 - a) * 1.9; const l = []; let px = x + 0.014; let pz = z; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; const aci = Math.cos(u * 7.5 - t * 4.2) * 0.62 * Math.min(1, u * 2.6) + Math.sin(u * 3.1 - t * 2.3) * 0.16 * u; const dx = Math.cos(aci) * d; const dz = Math.sin(aci) * d; l.push({ m: yerlestir(px + dx / 2, y - u * u * 0.045 + Math.sin(u * 5 - t * 3.4) * 0.008 * u, pz + dz / 2, 0, -aci, 0, [d / 2 + 0.0012, h / 2, 1]), dk: [i / n, 0, 1 / n, 1] }); px += dx; pz += dz; } return l;
}
const bayrakYuzu = () => { const [c, g] = tuval(960, 640); bayrakCiz(g, 640); return c; };
const MASA = [0.74, 0.1];
function masa() {
  const [x, z] = MASA; const s = sekil(); const sekizgen = (r, k = Math.PI / 8) => Array.from({ length: 8 }, (_, i) => [Math.cos(k + (i * Math.PI) / 4) * r, Math.sin(k + (i * Math.PI) / 4) * r]); const yat = (l, y, h, r) => s.ekle(sekil().levha(l, 0, h, r).bitir(), yerlestir(x, y, z, -Math.PI / 2, 0, 0));
  yat(sekizgen(0.44), 1.012, 0.012, 0x0a0f20); yat(sekizgen(0.45), 0.988, 0.034, 0xc9d3e6); yat(sekizgen(0.4), 0.962, 0.014, BUZ); yat(sekizgen(0.36), 0.02, 0.04, 0x8b96ad); yat(sekizgen(0.17), 0.5, 0.92, 0x69748c);
  return s.bitir();
}
function esyalar() {
  const [x, z] = MASA; const s = sekil(); const ust = 1.018; const beyaz = 0xf4f6fa;
  s.torna([[0, 0.006], [0.036, 0.006], [0.04, 0], [0.042, 0.006], [0.042, 0.1], [0.039, 0.102], [0.037, 0.098], [0.036, 0.012], [0, 0.012]], beyaz, 40, x + 0.13, ust, z + 0.12); s.ekle(sekil().simit(0, 0, 0, 0.027, 0.0055, beyaz).bitir(), yerlestir(x + 0.182, ust + 0.052, z + 0.12)); s.torna([[0, 0.088], [0.036, 0.088]], 0x2a160c, 32, x + 0.13, ust, z + 0.12);
  s.torna([[0, 0], [0.045, 0.002], [0.075, 0.012], [0.073, 0.015], [0.03, 0.007], [0, 0.007]], beyaz, 40, x - 0.17, ust, z + 0.17); s.torna([[0, 0.01], [0.024, 0.01], [0.038, 0.034], [0.043, 0.062], [0.041, 0.062], [0.035, 0.036], [0, 0.03]], beyaz, 40, x - 0.17, ust, z + 0.17); s.torna([[0, 0.054], [0.04, 0.054]], 0x6b3f22, 32, x - 0.17, ust, z + 0.17); s.ekle(sekil().simit(0, 0, 0, 0.017, 0.004, beyaz).bitir(), yerlestir(x - 0.225, ust + 0.04, z + 0.17));
  s.ekle(sekil().kutu(0, 0, 0, 0.21, 0.004, 0.15, 0, 0xffffff).kutu(0.006, 0.005, 0.004, 0.21, 0.004, 0.15, 0, 0xf2f5fb).bitir(), yerlestir(x + 0.02, ust + 0.004, z - 0.1, 0, 0.35, 0)); return s.bitir();
}
const acik = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11; }; const sayi = (h) => parseInt(h.slice(1), 16);
/** Işık çubuğuna yakışan kulüp rengi: ikisinden çok koyu ve bembeyaz olmayanı, yoksa buz mavisi. */
export const isikRengi = (a, b) => [a, b].map((h) => [h, acik(h)]).filter(([, p]) => p > 45 && p < 225).sort((p, q) => q[1] - p[1])[0]?.[0] ?? '#73d9ff';

/** Stüdyoyu açar; WebGL2 yoksa null. soyle(t) → {metin, hz}: spikerin o anki sözü. bos(): alttaki yazı bandının piksel boyu. */
export function studyoAc({ soyle, bos }) {
  const el = document.createElement('canvas'); el.className = 'uc'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Haber stüdyosunda masa başında duran spiker'); const m = gercekMotor(el, 1.6); if (!m) return null; const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = { salon: m.ag(salon()), kenar: m.ag(kenarlar()), masa: m.ag(masa()), esya: m.ag(esyalar()), mik: m.ag(mikrofonlar()), direk: m.ag(direk()), levha: m.ag(levhaModeli()), zemin: m.ag(sekil().kutu(0, -0.01, 0, 22, 0.02, 16, 0, 0x04081a).bitir()) }; const D = { duvar: m.doku(duvar()), pen: m.doku(tuval(4, 4)[0]), kupa: m.doku(kupaYazisi()), bayrak: m.doku(bayrakYuzu()) }; let bay = 0; let arka = '';
  let kapali = false; let S = null; let kenar = 0x73d9ff; let rq = 0; let once = 0; let gorun = 0; let son = ''; let bas = null; let haber = null; const BIRIM = new Float32Array(320); for (let i = 0; i < 20; i++) BIRIM.set(BIR, i * 16);
  document.fonts?.ready?.then(() => { if (kapali) return; arka = ''; m.doku(duvar(), D.duvar); m.doku(kupaYazisi(), D.kupa); son = ''; if (haber) yaz(haber); });
  yukle().then(([V, g, b, s, gn, bn, gm, bm]) => { if (kapali) return; const kisi = spikerKur3(V); const l = m.insan({ veri: kisi.kare(0, 0, {}), sira: V.sira, parca: V.parca }); const [N, M] = [[gn, bn], [gm, bm]].map((x) => x.map((r) => m.resim(r))); const T = [g, b, s].map((r) => m.resim(r, true)); S = { kisi, l: l.map((a, i) => ({ a, in: { t: T[i], n: N[i], m: M[i], koc: 0.001, ince: i === 2 } })) }; uyan(); }).catch(() => { el.dispatchEvent(new Event('spikeryok')); });
  function ciz(simdi) {
    rq = 0; if (kapali || !el.isConnected) return; const t = simdi / 1000; bas ??= t; const dt = Math.min(0.1, once ? t - once : 0.016); once = t; const W = el.clientWidth || 1; const H = el.clientHeight || 1; const dikey = W < H * 1.1; const bant = bos?.() ?? H * 0.35;
    // z = 0 düzlemindeki pencere: spikerin boyu ve yeri ekranın şekline göre kesin oturur
    const olcek = (H - bant) / (dikey ? 0.83 : 0.98); const alt = (dikey ? 0.99 : 0.9) - bant / olcek; const x0 = -(W * (dikey ? 0.27 : 0.36)) / olcek; const sal = sakin ? 0 : 1; const goz = [0.12 + Math.sin(t * 0.17) * 0.07 * sal, 1.5 + Math.sin(t * 0.13) * 0.02 * sal, 2.7]; const pv = pencere([x0, x0 + W / olcek, alt, alt + H / olcek], goz, 0.2, 30);
    const l = [{ a: A.salon, m: BIR, p: 0.62, k: 0.3 }, { a: A.kenar, m: BIR, r: kenar }, { a: A.masa, m: BIR, p: 0.85, k: 0.45 }, { a: A.esya, m: BIR, p: 0.8 }, { a: A.levha, m: yerlestir(MASA[0] + 0.13, 1.07, MASA[1] + 0.163, 0, 0, 0, [0.028, 0.03, 1]), d: D.kupa, dm: 2, g: false }];
    for (let i = 0; i < PANEL; i++) { const dk = [i / PANEL, 0, 1 / PANEL, 1]; l.push({ a: A.levha, m: panelYeri(i, ALT + PH / 2, PH), d: D.duvar, dk, i: 0.92, g: false }, { a: A.levha, m: panelYeri(i, -ALT - PH / 2, -PH), d: D.duvar, dk, i: 0.75, g: false }); }
    if (bay < 0.98) l.push({ a: A.levha, m: haber?.menajer ? yerlestir(dikey ? Math.max(0.42, Math.min(0.62, goz[0] + (x0 + W / olcek - goz[0]) * 1.333 - 0.34)) : 1.05, (dikey ? 1.62 : 1.56) + bay * 1.6, -0.9, 0, -0.1, 0, dikey ? [0.3, 0.375, 1] : [0.38, 0.475, 1]) : yerlestir(1.02, 1.69 + bay * 1.6, -1.05, 0, -0.12, 0, [0.44, 0.275, 1]), d: D.pen, i: 0.9, g: false }); if (haber?.salon) l.push({ a: A.mik, m: BIR, p: 0.6 }); // bayrak çekilirken haber penceresi yukarı kalkar
    l.push({ a: A.zemin, m: BIR, s: 0.78, p: 0.55, g: false });
    bay += ((haber?.bayrak ? 1 : 0) - bay) * (sakin ? 1 : 1 - Math.exp(-dt * 2.6)); if (bay > 0.02) { l.push({ a: A.direk, m: yerlestir(DIREK[dikey ? 'dikey' : 'yatay'].x, (bay - 1) * (DIREK.boy + 0.2), DIREK.z), p: 0.25, k: 0.85 }); for (const q of bayrakDilimleri(sakin ? 0.6 : t, bay, DIREK[dikey ? 'dikey' : 'yatay'])) l.push({ a: A.levha, m: q.m, d: D.bayrak, dk: q.dk, r: 0xc4c4c4, p: 0.85, i: 0.06, g: false }); }
    if (S) { gorun = Math.min(1, gorun + dt * 2.5); const s = sakin ? { metin: '', hz: 0 } : soyle(simdi); m.yenile(S.l[0].a, S.kisi.kare(t - bas, sakin ? 0 : dt, { konus: s.metin, hz: s.hz, goz, duygu: haber?.duygu ?? 0 })); for (const n of S.l) l.push({ ...n, m: yerlestir(0, 0, 0, 0, 0.1, 0), ke: BIRIM }); }
    m.ciz({ pv, goz, gun: [-0.55, 0.62, 1], gunR: [1.5, 1.42, 1.36], havuz: [0, 0, 60, 1], lamba: [[[-1.6, 2.6, 2.2], [3.6, 3.5, 3.35]], [[1.9, 2.3, 1.9], [2.4, 2.7, 3.4]], [[0.2, 3.1, -1], [2, 3, 5]]], ort: [0.5, 0.55, 0.68, 0.02, 0.02, 0.03, 0.12, 0.13, 0.16, 0.12, 0.11, 0.09], kis: 0.92, arkaR: [0.55, 1.05, 2.1], poz: 1.02, net: [50, 60], tasma: 0.3, bulan: 0, kar: 0.2, golge: { m: [0.35, 1.1, 0], r: 1.5 }, zemin: 0x050a1e, ez: [], l });
    if (!sakin) uyan();
  }
  const uyan = () => { if (!rq && !kapali) rq = requestAnimationFrame(ciz); };
  function yaz(x) { haber = x; const y = `${x.kisa}|${x.a}|${x.foto?.src?.length ?? 0}|${x.menajer ? `${x.menajer.ad}|${x.menajer.foto?.src?.length ?? 0}` : ''}`; const ark = x.salon ? `${x.a}|${x.ad}` : ''; if (ark !== arka) { arka = ark; m.doku(ark ? basinDuvari(x) : duvar(), D.duvar); } if (y === son) return uyan(); son = y; m.doku(x.menajer ? menajerYuzu(x) : pencereYuzu(x), D.pen); kenar = sayi(isikRengi(x.a, x.b)); uyan(); }
  addEventListener('resize', uyan); return { el, haber: yaz, uyan, kapat() { kapali = true; cancelAnimationFrame(rq); removeEventListener('resize', uyan); el.remove(); m.kapat(); } };
}
