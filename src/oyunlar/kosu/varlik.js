// Kaçak Puf — dokular, eşyalar ve koşu kaydı: yalnız oyun açılınca iner, bir kez yüklenir. İnmezse oyun eski sahnesiyle açılır.
import { insanCoz } from '../dovus/insan.js';
import { KATMAN, esyaCoz } from './kurucu.js';
import { ENB } from './motor.js';

const al = (y) => fetch(y).then((r) => { if (!r.ok) throw new Error(`${y}: ${r.status}`); return r; });
const resim = async (y) => { const b = await al(y).then((r) => r.blob()); try { return await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch { return new Promise((ok, hata) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hata; i.src = URL.createObjectURL(b); }); } };
const kare = (r) => { if (r.width === ENB) return r; const c = document.createElement('canvas'); c.width = c.height = ENB; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(r, 0, 0, ENB, ENB); return c; };
const tuval = (f, w = ENB, h = ENB) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
export const TABELA = ['BAKIRCI', 'HALICI', 'ÇAY OCAĞI', 'BAHARATÇI', 'KUTNUCU', 'YEMENİCİ', 'SEDEFÇİ', 'KAHVECİ'];
/** Kumaş ve boyalı yüzeyin ince dokusu: hafif lekeli beyaz */
const duzCiz = (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); const d = g.getImageData(0, 0, w, h); let t = 7; for (let i = 0; i < d.data.length; i += 4) { t = (t * 16807) % 2147483647; const x = (i / 4) % w; const y = (i / 4 / w) | 0; const v = 226 + (t % 22) + ((x ^ y) & 1) * 5; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; } g.putImageData(d, 0, 0); };
/** Dört ayrı kilim: iç içe eşkenar dörtgenler, koçboynuzu sıraları, saçak */
const kilimCiz = (g) => {
  const R = [['#8f2a22', '#e8d3a2', '#24434f', '#d08a2c'], ['#1f4a55', '#efe0b8', '#a63524', '#d9a441'], ['#6d2430', '#e9d8b0', '#3f5a3a', '#cf7f33'], ['#b5562a', '#f0e2c0', '#2a3346', '#7f2a2a']];
  R.forEach(([a, b, c, d], n) => { g.save(); g.translate((n >> 1) * 256, (n % 2) * 256); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = c; g.fillRect(14, 0, 14, 256); g.fillRect(228, 0, 14, 256); g.fillStyle = b; for (let y = 0; y < 256; y += 16) { for (const x of [21, 235]) { g.beginPath(); g.moveTo(x - 6, y + 8); g.lineTo(x, y + 2); g.lineTo(x + 6, y + 8); g.lineTo(x, y + 14); g.fill(); } }
    for (let k = 0; k < 2; k++) { const y = 64 + k * 128; [[84, b], [74, c], [56, d], [44, a], [30, b], [18, c], [8, d]].forEach(([r, renk]) => { g.fillStyle = renk; for (let i = -r; i <= r; i += 4) { const w = Math.round((r - Math.abs(i)) / 4) * 4; g.fillRect(128 - w, y + i * 0.66, w * 2 + 4, 3.2); } }); for (const s of [-1, 1]) for (const t of [-1, 1]) { g.fillStyle = b; g.fillRect(128 + s * 74 - 3, y + t * 34 - 9, 6, 18); g.fillRect(128 + s * 74 - 9, y + t * 34 - 3, 18, 6); g.fillStyle = d; g.fillRect(128 + s * 74 - 3, y + t * 34 - 3, 6, 6); } }
    g.fillStyle = b; for (const y of [0, 124, 244]) g.fillRect(28, y, 200, 5); for (let x = 32; x < 228; x += 14) { g.fillStyle = d; g.fillRect(x, 6, 7, 5); g.fillRect(x, 239, 7, 5); } g.globalAlpha = 0.16; g.fillStyle = '#000'; for (let y = 0; y < 256; y += 3) g.fillRect(0, y, 256, 1); g.globalAlpha = 0.08; for (let x = 0; x < 256; x += 3) g.fillRect(x, 0, 1, 256); g.restore(); });
};
const tabelaCiz = (g, w) => { const R = ['#5b2a1c', '#1f4a4e', '#26395a', '#6e3a14', '#5a2036', '#2f4a2c', '#4a3520', '#23323a']; TABELA.forEach((y, i) => { const h = 64; g.fillStyle = R[i]; g.fillRect(0, i * h, w, h); g.strokeStyle = '#d9b36a'; g.lineWidth = 3; g.strokeRect(7, i * h + 7, w - 14, h - 14); g.fillStyle = '#f6e3b4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 38px Georgia,"Times New Roman",serif'; g.fillText(y, w / 2, i * h + 34); g.globalAlpha = 0.12; g.fillStyle = '#000'; for (let k = 0; k < 40; k++) g.fillRect((k * 137) % w, i * h, 1, h); g.globalAlpha = 1; }); };
/** Üst yarı: iki yaprak dalı; alt yarı: iki çiçek kümesi. Zemin saydamdır. */
const yaprakCiz = (g) => {
  let t = 11; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }; g.clearRect(0, 0, ENB, ENB); for (let n = 0; n < 2; n++) for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2; const u = Math.sqrt(r()) * 96; const x = 128 + n * 256 + Math.cos(a) * u; const y = 128 + Math.sin(a) * u; const b = 26 + r() * 16; const v = 165 + r() * 90; g.save(); g.translate(x, y); g.rotate(a + r() * 1.6 - 0.8); g.fillStyle = `rgb(${v * 0.95},${v},${v * 0.8})`; g.beginPath(); g.moveTo(-b, 0); g.quadraticCurveTo(-b * 0.1, -b * 0.62, b, 0); g.quadraticCurveTo(-b * 0.1, b * 0.62, -b, 0); g.fill(); g.strokeStyle = `rgb(${v * 0.7},${v * 0.78},${v * 0.55})`; g.lineWidth = 2; g.beginPath(); g.moveTo(-b, 0); g.lineTo(b * 0.8, 0); g.stroke(); g.restore(); }
  for (let n = 0; n < 2; n++) for (let i = 0; i < 15; i++) { const a = r() * Math.PI * 2; const u = Math.sqrt(r()) * 86; const x = 128 + n * 256 + Math.cos(a) * u; const y = 384 + Math.sin(a) * u; const b = 24 + r() * 14; const f = r() * 6; for (let k = 0; k < 5; k++) { const c = f + (k / 5) * Math.PI * 2; const v = 205 + r() * 50; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(x + Math.cos(c) * b * 0.5, y + Math.sin(c) * b * 0.5, b * 0.52, b * 0.38, c, 0, 7); g.fill(); } g.fillStyle = '#ffe28a'; g.beginPath(); g.arc(x, y, b * 0.2, 0, 7); g.fill(); }
};
const cizgiCiz = (g) => { g.fillStyle = '#f3e8cf'; g.fillRect(0, 0, ENB, ENB); for (const [y, c] of [[0, '#b23a28'], [256, '#2c6a6c']]) { g.fillStyle = c; for (let x = 0; x < ENB; x += 64) g.fillRect(x, y, 32, 256); } };
const DUZ_N = () => tuval((g, w, h) => { g.fillStyle = 'rgb(128,128,205)'; g.fillRect(0, 0, w, h); });
/** Kumaş dokusunun ince ilmekleri */
const DOKUMA_N = () => tuval((g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const x = (i / 4) % w; const y = (i / 4 / w) | 0; d.data[i] = 128 + ((x >> 1) % 2 ? 16 : -16); d.data[i + 1] = 128 + ((y >> 1) % 2 ? 16 : -16); d.data[i + 2] = 222; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); });

let sonuc = null;
/** → { yuzey: [[renk, ayrıntı]…], E: eşyalar, hareket, insan: {eklem, model} } ya da null */
export function kosuYukle() {
  sonuc ??= (async () => {
    const [E, hareket, V] = await Promise.all([al('kosu/esya.bin').then((r) => r.arrayBuffer()).then(esyaCoz), al('kosu/hareket.json').then((r) => r.json()), al('dovus/insan.bin').then((r) => r.arrayBuffer()).then(insanCoz)]); const elle = { duz: [duzCiz, DOKUMA_N], kilim: [kilimCiz, DOKUMA_N], tabela: [tabelaCiz, DUZ_N], yaprak: [yaprakCiz, DUZ_N], cizgi: [cizgiCiz, DOKUMA_N] };
    const yuzey = Promise.all(Object.keys(KATMAN).map(async (k) => (elle[k] ? [tuval(elle[k][0]), elle[k][1]()] : (await Promise.all([resim(`kosu/${k}-r.webp`), resim(`kosu/${k}-n.webp`)])).map(kare)))); const M = V.kisi.kapusonlu; const hepsi = (l) => Promise.all(l.map((a) => resim(`dovus/m027${a}`)));
    const [y, t, n, m] = await Promise.all([yuzey, hepsi(['g.webp', 'k.webp']), hepsi(['g-n.jpg', 'k-n.jpg']), hepsi(['g-m.jpg', 'k-m.jpg'])]); return { yuzey: y, E, hareket, insan: { eklem: V.eklem, model: M, t, n, m } };
  })().catch(() => { sonuc = null; return null; }); return sonuc;
}
