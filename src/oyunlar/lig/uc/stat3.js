// Garaj Ligi 3B — stat ve antrenman tesisi. Uzunluk x (105 m), en z (68 m). Stat büyüklüğü kulübün gerçek kapasitesine göre bir, iki ya da üç katlıdır.
import { sekil } from './sekil.js';
import { yerlestir } from './matris.js';
import { dogruRenk } from './motor.js';
import { ARMA, gercekArma } from '../arma.js';
import { tesisi } from '../tesis.js';

const PI = Math.PI; const YT = 'Barlow,sans-serif';
const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const sayi = (h) => parseInt(h.slice(1), 16); const parlak = (h) => { const n = sayi(h); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };
const zarci = (t) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };

function kaleGovde(s, d, x0 = 52.5) {
  const Y = 2.44; const Z = 3.66; const B = 0xffffff; const N = 0xdfe6ec; const x = d * x0; const X = d * (x0 + 2.1); const U = d * (x0 + 1);
  for (const z of [-Z, Z]) s.cubuk([x, 0, z], [x, Y, z], 0.07, B, 8).cubuk([x, Y, z], [U, Y, z], 0.03, N, 4).cubuk([U, Y, z], [X, 0, z], 0.03, N, 4); s.cubuk([x, Y, -Z - 0.07], [x, Y, Z + 0.07], 0.07, B, 8);
  for (let i = 0; i <= 24; i++) { const z = -Z + i * Z / 12; s.cubuk([x, Y, z], [U, Y, z], 0.01, N, 3).cubuk([U, Y, z], [X, 0, z], 0.01, N, 3); } for (let i = 0; i <= 8; i++) { const y = i * Y / 8; const q = X - (X - U) * i / 8; s.cubuk([q, y, -Z], [q, y, Z], 0.01, N, 3); for (const z of [-Z, Z]) s.cubuk([x, y, z], [q, y, z], 0.01, N, 3); }
}
/** Gerçekçi maçın kalesi: yuvarlak direkler; file ayrı yüzeydir, şutta dalgalanır. Köşe: konum, normal, [u, v (metre), gevşeklik], ışıma −1 = file. */
function direkler() { const s = sekil(); const Y = 2.44; const Z = 3.72; for (const d of [-1, 1]) { const x = d * 52.5; for (const z of [-Z, Z]) s.cubuk([x, 0, z], [x, Y + 0.06, z], 0.06, 0xffffff, 14).cubuk([x + d * 2.2, 0, z], [x + d * 2.2, Y * 0.8, z], 0.035, 0x9aa3b2, 8).cubuk([x, Y, z], [x + d * 2.2, Y * 0.8, z], 0.02, 0x9aa3b2, 6); s.cubuk([x, Y, -Z], [x, Y, Z], 0.06, 0xffffff, 14); } for (const x of [-52.5, 52.5]) for (const z of [-34, 34]) s.cubuk([x, 0, z], [x, 1.5, z], 0.025, 0xffbc00, 8).kutu(x + 0.2, 1.36, z, 0.4, 0.26, 0.02, 0, 0xfa407f); return s.bitir(); }
function fileler() {
  const v = []; const Y = 2.44; const Z = 3.72; const yuz = (nu, nw, f, en, boy, n) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nw; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const u = (i + a) / nu; const w = (j + b) / nw; v.push(...f(u, w), ...n, u * en, w * boy, Math.sin(u * PI) * Math.sin(w * PI), -1); } };
  for (const d of [-1, 1]) { const x = d * 52.5; const X = x + d * 2.2; yuz(20, 8, (u, w) => [X - d * 0.12 * Math.sin(w * PI), w * Y * 0.8, -Z + u * 2 * Z], 7.44, 1.95, [d, 0, 0]); yuz(20, 6, (u, w) => [x + d * 2.2 * w, Y - w * Y * 0.2 - 0.07 * Math.sin(w * PI), -Z + u * 2 * Z], 7.44, 2.25, [0, 1, 0]); for (const z of [-Z, Z]) yuz(8, 8, (u, w) => [x + d * 2.2 * u, w * (Y - u * Y * 0.2), z], 2.2, 2.2, [0, 0, 1]); } return new Float32Array(v);
}
function kaleler() { const s = sekil(); kaleGovde(s, -1); kaleGovde(s, 1); for (const x of [-52.5, 52.5]) for (const z of [-34, 34]) s.cubuk([x, 0, z], [x, 1.5, z], 0.025, 0xffbc00, 5).kutu(x + 0.2, 1.36, z, 0.4, 0.26, 0.02, 0, 0xfa407f); return s.bitir(); }

/** Köşeleri yuvarlak dikdörtgen yol: [{x, z, nx, nz, s: metre, kose}] ; d kadar dışarı kayar. */
const YOL = (() => {
  const A = 61; const B = 42.5; const R = 13; const l = []; let s = 0; const ekle = (x, z, nx, nz, kose) => { const o = l.at(-1); if (o) s += Math.hypot(x - o.x, z - o.z) + (kose ? 0.9 : 0); l.push({ x, z, nx, nz, s, kose }); };
  const kenar = (x0, z0, x1, z1, nx, nz, n) => { for (let i = 0; i <= n; i++) ekle(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, nx, nz, false); }; const kose = (cx, cz, a0) => { for (let i = 1; i < 10; i++) { const a = a0 + (i / 10) * PI / 2; ekle(cx + Math.cos(a) * R, cz + Math.sin(a) * R, Math.cos(a), Math.sin(a), true); } };
  kenar(-A + R, -B, A - R, -B, 0, -1, 12); kose(A - R, -B + R, -PI / 2); kenar(A, -B + R, A, B - R, 1, 0, 8); kose(A - R, B - R, 0); kenar(A - R, B, -A + R, B, 0, 1, 12); kose(-A + R, B - R, PI / 2); kenar(-A, B - R, -A, -B + R, -1, 0, 8); kose(-A + R, -B + R, PI); ekle(-A + R, -B, 0, -1, true); return l;
})();
const nokta = (p, d, y) => [p.x + p.nx * d, y, p.z + p.nz * d];
/** Yol boyunca iki kesit noktası arasına şerit örer. renk: [r, g, b, ışıma] ya da (p, uç) → renk; koseli: köşeler de dolu */
function serit(v, [d0, y0], [d1, y1], renk, koseli = true) {
  const u = Math.hypot(d1 - d0, y1 - y0); const nd = -(y1 - y0) / u; const ny = (d1 - d0) / u;
  for (let i = 1; i < YOL.length; i++) { const [a, b] = [YOL[i - 1], YOL[i]]; if (!koseli && (a.kose || b.kose)) continue; for (const [p, uc] of [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]]) { const r = typeof renk === 'function' ? renk(p, uc) : renk; v.push(...nokta(p, uc ? d1 : d0, uc ? y1 : y0), p.nx * nd, ny, p.nz * nd, ...r); } }
}
/** Tribün kesitleri: [başlangıç uzaklığı, yükseklik, bitiş uzaklığı, yükseklik, sıra sayısı] */
const KAT = { 1: [[0, 1.5, 15, 9.8, 17]], 2: [[0, 1.5, 15, 9.4, 17], [12.5, 13.2, 28, 25, 19]], 3: [[0, 1.5, 14, 8.8, 16], [11.5, 12, 23, 20.6, 14], [20, 24.4, 36, 38.6, 20]] };
const katSayisi = (k) => { const c = tesisi(k).kap; return c > 38000 ? 3 : c > 16000 ? 2 : 1; };
const rk = (h, i = 0, c = 1) => [((h >> 16) & 255) / 255 * c, ((h >> 8) & 255) / 255 * c, (h & 255) / 255 * c, i];
function tribunAg(n) { const v = []; const K = KAT[n]; K.forEach(([d0, y0, d1, y1, sr], no) => serit(v, [d0, y0], [d1, y1], (p, uc) => [p.s + no * 31, uc * sr, p.x > 30 && p.z > 8 && no === K.length - 1 - (n > 1 ? 1 : 0) ? 1 : 0, 0], n > 1)); return new Float32Array(v); }
function yapi(n) {
  const v = []; const K = KAT[n]; const son = K.at(-1); const kos = n > 1; const BET = rk(0x3a3d4c); const KOYU = rk(0x18152a); const LED = rk(0xffffff, 0.9);
  serit(v, [-0.15, 0], [-0.15, 1.5], KOYU, kos); serit(v, [-0.3, 1.5], [0.1, 1.5], rk(0xb9bfca), kos);
  K.forEach(([d0, y0, d1, y1], i) => { if (i) { serit(v, [d0 - 0.2, y0 - 2.3], [d0 - 0.2, y0 - 0.1], rk(0x211c3f), kos); serit(v, [d0 - 0.25, y0 - 0.35], [d0 - 0.25, y0 - 0.1], LED, kos); serit(v, [d0 - 0.2, y0 - 2.3], [d0 + 5, y0 - 3], KOYU, kos); serit(v, [K[i - 1][2], K[i - 1][3]], [K[i - 1][2] + 0.2, y0], rk(0x2b2748), kos); serit(v, [d0 + 4, y0 - 2.6], [d0 + 4.1, y0 - 1.9], rk(0xffe9b8, 0.7), kos); } serit(v, [d1, y1], [d1, y1 + 1.1], BET, kos); });
  const H = son[3] + (n === 1 ? 6 : 8); const ic = son[0] - (n === 1 ? -1 : 4); const dis = son[2] + 4; serit(v, [dis, H + 1.6], [ic, H], rk(0x2c2950), kos); serit(v, [ic, H - 1.1], [ic, H + 0.2], rk(0xe9ecf4), kos); serit(v, [ic + 0.5, H - 0.4], [ic + 2, H - 0.3], rk(0xfff7e4, 1), kos); serit(v, [dis, 0], [dis, H + 1.6], rk(0x121024), kos);
  const s = sekil(); YOL.forEach((p, i) => { if (i % 2 || (p.kose && !kos)) return; s.cubuk(nokta(p, dis - 0.5, H - 1.5), nokta(p, ic, H - 0.5), 0.16, 0xaab0c4, 4).cubuk(nokta(p, dis - 0.5, son[3]), nokta(p, dis - 0.5, H + 1), 0.22, 0x8a90a8, 4).cubuk(nokta(p, dis - 0.5, H - 4), nokta(p, (dis + ic) / 2, H - 0.7), 0.12, 0xaab0c4, 4); });
  if (n < 3) for (const x of [-1, 1]) for (const z of [-1, 1]) { const [X, Z] = [x * 74, z * 56]; s.cubuk([X, 0, Z], [X, 42, Z], 0.55, 0x9aa0b4, 6).kutu(X - x * 0.8, 44, Z - z * 0.8, 7, 5, 1, 0, 0x2a2740); for (let i = 0; i < 12; i++) s.kure(X - x * 1.6 + (i % 4 - 1.5) * 1.6, 42.6 + Math.floor(i / 4) * 1.5, Z - z * 1.6, 0.55, 0.55, 0.55, [1, 0.97, 0.88, 1], 4, 6); }
  const w = s.bitir(); const o = new Float32Array(v.length + w.length); o.set(v); o.set(w, v.length); return o;
}
/** Saha kenarı: yedek kulübeleri, dördüncü hakem masası, tünel, kameralar. */
function kenarAg(renk) {
  const s = sekil(); const R = sayi(renk); const B = 0xe8ebf2; const C = 0x9fb0c9;
  for (const x of [-13, 13]) { s.kutu(x, 0.12, -40.2, 11, 0.24, 2.2, 0, 0x2a2d3c).kutu(x, 2.35, -40.5, 11.2, 0.1, 1.9, 0.04, C).kutu(x, 1.3, -41.35, 11.2, 2.1, 0.08, 0, C); for (const y of [-5.55, 5.55]) s.kutu(x + y, 1.25, -40.5, 0.08, 2.2, 1.8, 0, C); for (let i = 0; i < 9; i++) s.kutu(x - 4.6 + i * 1.15, 0.62, -40.5, 0.62, 0.14, 0.6, 0.05, R).kutu(x - 4.6 + i * 1.15, 1.05, -40.85, 0.62, 0.8, 0.12, 0.05, R); }
  s.kutu(0, 0.75, -36.9, 2, 0.08, 0.8, 0.02, 0x18152a).kutu(0, 0.4, -36.9, 1.8, 0.7, 0.6, 0, 0xfa407f);
  s.kutu(-3.4, 1.7, -42.1, 0.5, 3.4, 1.4, 0, R).kutu(3.4, 1.7, -42.1, 0.5, 3.4, 1.4, 0, R).kutu(0, 3.5, -42.1, 7.3, 0.6, 1.4, 0, 0x18152a).kutu(0, 1.6, -42.7, 6.4, 3.2, 0.1, 0, 0x05050c);
  for (const [x, z] of [[-30, -37.4], [30, -37.4], [-56.5, 12], [56.5, -12], [-56.5, -14], [56.5, 14]]) { for (const a of [0, 2.1, 4.2]) s.cubuk([x, 1.15, z], [x + Math.cos(a) * 0.5, 0, z + Math.sin(a) * 0.5], 0.03, 0x20222c, 4); s.kutu(x, 1.35, z, 0.35, 0.35, 0.7, 0.04, 0x20222c).silindir(x, 1.2, z, 0.1, 0.2, 0x3a3d4c, 8); }
  for (let i = 0; i < 5; i++) for (const x of [-9 - i * 0.35, 17 + i * 0.35]) s.kutu(x, 0.14, -36.6, 0.1, 0.28, 0.1, 0.03, i % 2 ? B : 0x3fa7ff); return s.bitir();
}
const gok = (ust, alt, ufuk) => sekil().yuzey(14, 24, (u, w) => { const a = u * PI * 0.62; const b = w * PI * 2; return [Math.sin(a) * Math.cos(b) * 225, Math.cos(a) * 225, Math.sin(a) * Math.sin(b) * 225]; }, (u) => { const t = Math.min(1, (u * 0.62) / 0.5); const q = t < 0.75 ? t / 0.75 * 0.45 : 0.45 + (t - 0.75) / 0.25 * 0.55; const c = q < 0.45 ? [ust, alt, q / 0.45] : [alt, ufuk, (q - 0.45) / 0.55]; return [...[16, 8, 0].map((k) => (((c[0] >> k) & 255) * (1 - c[2]) + ((c[1] >> k) & 255) * c[2]) / 255), 0]; }).bitir();

function pankart(ev, logo) {
  const [c, g] = tuval(1024, 512); const [a, b] = ev.renk; for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 128, 0, 128, 512); } g.fillStyle = '#18152a'; g.fillRect(0, 130, 1024, 252); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ad = ev.ad.toLocaleUpperCase('tr'); let p = 190; do { g.font = `800 ${p}px ${YT}`; p -= 8; } while (g.measureText(ad).width > (logo ? 650 : 960)); g.fillText(ad, logo ? 660 : 512, 262); if (logo) { g.beginPath(); g.arc(150, 256, 150, 0, 7); g.fill(); g.drawImage(logo, 45, 151, 210, 210); } return c;
}
function panolar(ev, dep, lig) {
  const l = [[lig, '#fa407f', '#fff'], [ev.ad.toLocaleUpperCase('tr'), ev.renk[0], parlak(ev.renk[0]) > 150 ? '#0a0912' : '#fff'], ['GARAJ LİGİ', '#ffbc00', '#0a0912'], [tesisi(ev).stat.toLocaleUpperCase('tr'), '#18152a', '#fff']]; const [c, g] = tuval(1024, 256);
  l.forEach(([y, z, r], i) => { g.fillStyle = z; g.fillRect(0, i * 64, 1024, 64); g.fillStyle = r; let p = 50; do { g.font = `800 ${p}px ${YT}`; p -= 3; } while (g.measureText(y).width > 480); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(y, 256, i * 64 + 34); g.fillText(y, 768, i * 64 + 34); }); return c;
}
function tabela(k, logo) {
  const [c, g] = tuval(1024, 192); const t = tesisi(k).tesis.toLocaleUpperCase('tr'); g.fillStyle = '#18152a'; g.fillRect(0, 0, 1024, 192); g.fillStyle = k.renk[0]; g.fillRect(0, 168, 1024, 24); g.fillStyle = k.renk[1]; g.fillRect(512, 168, 512, 24); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; let p = 96; do { g.font = `800 ${p}px ${YT}`; p -= 3; } while (g.measureText(t).width > (logo ? 800 : 960)); g.fillText(t, logo ? 595 : 512, 88); if (logo) { g.beginPath(); g.arc(92, 84, 76, 0, 7); g.fill(); g.drawImage(logo, 38, 30, 108, 108); } return c;
}
function parilti() { const [c, g] = tuval(128, 128); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, a] of [[0, 0.85], [0.12, 0.42], [0.42, 0.1], [1, 0]]) r.addColorStop(t, `rgba(255,248,232,${a})`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; }
function mesale() { const [c, g] = tuval(128, 128); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, k] of [[0, '255,240,210,1'], [0.1, '255,190,120,.95'], [0.24, '255,52,34,.75'], [0.55, '235,24,30,.26'], [1, '200,10,30,0']]) r.addColorStop(t, `rgba(${k})`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; }

// ---------- Antrenman tesisi: kadro sahasının çevresi. Saha x −52,5 … 9 arasındadır, kamera −x tarafından bakar. ----------
function tesisAg(renk) {
  const s = sekil(); const r = zarci(4711); const [R, Q] = renk.map(sayi); const agac = (x, z, o) => { s.cubuk([x, 0, z], [x, 2.4 * o, z], 0.28 * o, 0x6b4a32, 6); const Y = [0x2f7a35, 0x3c8f3f, 0x276a33][Math.floor(r() * 3)]; s.kure(x, 4.2 * o, z, 2.3 * o, 2.2 * o, 2.3 * o, Y, 7, 9).kure(x + 1.1 * o, 5.4 * o, z + 0.6 * o, 1.6 * o, 1.5 * o, 1.6 * o, Y, 6, 8).kure(x - 0.9 * o, 5.1 * o, z - 0.9 * o, 1.5 * o, 1.4 * o, 1.5 * o, Y, 6, 8); };
  kaleGovde(s, -1); for (const z of [-34, 34]) for (const x of [-52.5, 9]) s.cubuk([x, 0, z], [x, 1.5, z], 0.05, 0xffbc00, 5).kutu(x, 1.3, z + 0.3, 0.03, 0.4, 0.6, 0, R);
  // yürüme yolu ve bina
  s.kutu(19, 0.03, 0, 6, 0.06, 130, 0, 0xc9cdd6).kutu(36, 4.4, 0, 14, 8.8, 74, 0, 0xf1f3f7).kutu(35.6, 9.2, 0, 16, 0.7, 77, 0.1, 0x18152a).kutu(28.7, 4.9, 0, 0.3, 0.7, 74, 0, R).kutu(39, 11.4, -14, 10, 4, 34, 0, 0xe2e6ee).kutu(38.6, 13.6, -14, 11.6, 0.5, 36, 0.1, 0x18152a);
  for (let i = 0; i < 18; i++) { const z = -34.5 + i * 4.06; for (const y of [2.4, 6.8]) s.kutu(28.8, y, z, 0.2, 2.6, 3, 0, [0.42, 0.62, 0.8, 0.12]); } for (let i = 0; i < 8; i++) s.kutu(33.9, 11.5, -28.5 + i * 4.1, 0.2, 2.2, 3, 0, [0.42, 0.62, 0.8, 0.12]);
  for (const z of [-44, 44]) s.kutu(36, 3, z, 12, 6, 10, 0, 0xd9dee7).kutu(36, 6.2, z, 13, 0.5, 11, 0, R);
  for (let i = 0; i < 13; i++) agac(24.5 + r() * 2, -58 + i * 9.6 + r() * 2, 0.75 + r() * 0.3); for (let i = 0; i < 9; i++) for (const y of [-1, 1]) agac(-50 + i * 8.6 + r() * 3, y * (47 + r() * 4), 1 + r() * 0.35);
  // çit
  for (let i = 0; i <= 21; i++) { const z = -42 + i * 4; s.cubuk([14, 0, z], [14, 3.4, z], 0.07, 0xdfe4ec, 5); } for (let i = 0; i <= 17; i++) for (const y of [-1, 1]) s.cubuk([-54 + i * 4, 0, y * 42], [-54 + i * 4, 3.4, y * 42], 0.07, 0xdfe4ec, 5); s.cubuk([14, 3.4, -42], [14, 3.4, 42], 0.05, 0xdfe4ec, 4); for (const y of [-1, 1]) s.cubuk([-54, 3.4, y * 42], [14, 3.4, y * 42], 0.05, 0xdfe4ec, 4);
  // direkler, kulübeler, küçük kaleler, mankenler, koniler, toplar
  for (const [x, z] of [[-46, -40], [-46, 40], [11.5, -40], [11.5, 40]]) { s.cubuk([x, 0, z], [x, 17, z], 0.24, 0xc4cad6, 6).kutu(x, 17.4, z, 0.7, 1.5, 4.4, 0, 0x2a2d3c); for (let i = -1; i <= 1; i++) s.kutu(x + (x < 0 ? 0.42 : -0.42), 17.4, z + i * 1.4, 0.1, 1.1, 1.1, 0, [1, 1, 0.94, 0.5]); }
  for (const z of [-1, 1]) { s.kutu(-22, 2.3, z * 38.9, 9, 0.12, 2, 0.05, R).kutu(-22, 1.2, z * 39.8, 9, 2.2, 0.1, 0, 0xcfe0ee); for (let i = 0; i < 7; i++) s.kutu(-25.4 + i * 1.15, 0.6, z * 39.1, 0.8, 0.5, 0.7, 0.08, i % 2 ? Q : R); }
  for (const z of [-27, 27]) { const x = 7.6; s.cubuk([x, 0, z - 1.8], [x, 1.7, z - 1.8], 0.07, 0xffffff, 5).cubuk([x, 0, z + 1.8], [x, 1.7, z + 1.8], 0.07, 0xffffff, 5).cubuk([x, 1.7, z - 1.8], [x, 1.7, z + 1.8], 0.07, 0xffffff, 5); for (let i = 0; i <= 8; i++) s.cubuk([x, 1.7, z - 1.8 + i * 0.45], [x + 1.2, 0, z - 1.8 + i * 0.45], 0.015, 0xdfe6ec, 3); }
  for (let i = 0; i < 5; i++) { const z = -31 + i * 1.5; const x = -9; s.cubuk([x, 0, z], [x, 0.4, z], 0.05, 0x20222c, 4).kutu(x, 1.25, z, 0.1, 1.5, 0.75, 0.3, 0xffbc00).kure(x, 2.2, z, 0.1, 0.26, 0.22, 0xffbc00, 6, 8); }
  for (let i = 0; i < 9; i++) for (const y of [-1, 1]) s.torna([[0.42, 0], [0.4, 0.06], [0.1, 0.62], [0, 0.62]], i % 2 ? 0xfa407f : 0xffbc00, 9, -44 + i * 4.4, 0, y * 31.6);
  for (let i = 0; i < 12; i++) s.kure(3.5 + (i % 4) * 0.75, 0.34, 29.5 + Math.floor(i / 4) * 0.75, 0.33, 0.33, 0.33, i % 3 ? 0xffffff : 0xf5ea00, 6, 8); return s.bitir();
}

export function statKur(m, hazir = () => {}) {
  const I = yerlestir(0, 0, 0); const pano = m.ag(sekil().yuzey(1, 1, (u, w) => [w * 2 - 1, u * 2 - 1, 0], 0xffffff).bitir());
  const A = { cim: m.ag(sekil().yuzey(1, 1, (u, w) => [w * 240 - 120, 0, 110 - u * 220], 0xffffff).bitir()), kale: m.ag(kaleler()), pano, direk: m.ag(direkler()), file: m.ag(fileler()), gece: m.ag(gok(0x05050f, 0x151233, 0x3b2a63)), gunduz: m.ag(gok(0x2f7fd0, 0x7db9ea, 0xdcecf7)) };
  const isik = m.doku(parilti()); const D = {}; const B = new Map(); const al = (k, f) => { if (!B.has(k)) B.set(k, f()); return B.get(k); }; let anahtar = ''; let kat = 2; let renk = new Float32Array(12); let kenar = null; let tk = ''; let tes = null;
  // TFF'nin resmi 3B dokuya konamaz (site izin vermiyor); Süper Lig kulüplerinde pano ve pankartta yalnız ad yazar
  const logolu = (k, kontrol, ciz) => { if (!ARMA[k.id] || gercekArma(k)) return; const r = new Image(); r.onload = () => { if (kontrol()) { ciz(r); hazir(); } }; r.src = ARMA[k.id]; };
  /** Ateşlenen tribün: uzun kenarda ve kale arkasında yanan kırmızı meşaleler, üstlerinde duman. */
  const mesaleler = (l, z) => { const alev = al('alev', () => m.doku(mesale())); const koy = (x, y, q, ry, b) => l.push({ a: pano, m: yerlestir(x, y, q, 0, ry, 0, b), d: alev, dm: 2, i: 1, g: false }); for (let i = 0; i < 22; i++) { const f = ((i * 61) % 22) / 22 - 0.5; const dd = 1.5 + ((i * 7) % 10); const y = 4 + dd * 0.527; const b = 2.7 + Math.sin(z * 17 + i * 5) * 0.35; const yan = i % 3 === 0; const [x, q, ry] = yan ? [-62 - dd, f * 60, PI / 2] : [f * 96, -42 - dd, 0]; koy(x, y, q, ry, b); const t = (z * 0.25 + i * 0.37) % 1; koy(x, y + 1.5 + t * 7, q, ry, (3 + t * 5) * (1 - t * t)); } };
  let yazilar = () => {}; let tabelaYaz = () => {}; document.fonts?.load?.(`800 40px Barlow`).then(() => { try { yazilar(); tabelaYaz(); hazir(); } catch { /* kapandı */ } }, () => {});
  const EG = -(PI / 2 - Math.atan2(7.9, 15)); // birinci kat eğimi, pankart için
  return {
    A, renk: () => renk,
    takimlar(ev, dep, lig = 'TRENDYOL SÜPER LİG') {
      const k = `${ev.id}|${dep.id}|${lig}`; if (k === anahtar) return; anahtar = k; kat = katSayisi(ev); renk = new Float32Array([...ev.renk, ...dep.renk].flatMap(dogruRenk)); kenar = al(`k${ev.renk[0]}`, () => m.ag(kenarAg(ev.renk[0])));
      let logo = null; yazilar = () => { D.pan = m.doku(pankart(ev, logo), D.pan); D.rek = m.doku(panolar(ev, dep, lig), D.rek); }; yazilar(); logolu(ev, () => anahtar === k, (r) => { logo = r; yazilar(); });
    },
    /** o: {z: saniye, cos: coşku 0–1, goz, pankart: 0–1, pe: pankartın [x, yarı eni]} */
    ciz(l, { z, cos = 0, goz, pankart: pk = 0, pe = [0, 24], ates = false, gercek = false }) {
      l.push({ a: A.gece, m: I, i: 0.62, g: false }, { a: A.cim, m: I, p: 0, c: 1, g: false }, ...(gercek ? [{ a: A.direk, m: I, p: 0.6 }, { a: A.file, m: I, s: 1, p: 0, g: false }] : [{ a: A.kale, m: I, p: 0.3 }]), { a: kenar, m: I, p: 0.35 }, { a: al(`y${kat}`, () => m.ag(yapi(kat))), m: I, p: 0.15, g: false }, { a: al(`t${kat}`, () => m.ag(tribunAg(kat))), m: I, p: 0, c: 2, i: 0.16 + cos * 0.06, g: false });
      if (pk > 0) l.push({ a: pano, m: yerlestir(pe[0], 6, -49.6, EG, 0, 0, [pe[1] < 20 ? 10.5 : 15 * (0.35 + 0.65 * pk), pe[1] < 20 ? 5.25 : 7.5 * pk, 1]), d: D.pan, p: 0, i: 0.25, g: false });
      const kay = Math.floor(z / 5) % 4; const rek = (x, q, ry, n) => l.push({ a: pano, m: yerlestir(x, 0.52, q, 0, ry, 0, [8.6, 0.5, 1]), d: D.rek, dk: [0, ((n + kay) % 4) / 4 + 0.002, 1, 0.246], i: 0.5, p: 0, g: false });
      for (let i = -3; i <= 3; i++) { rek(i * 17.4, -38.9, 0, i + 4); if (goz[2] < 38) rek(i * 17.4, 38.9, PI, i + 5); } for (const s of [-1, 1]) for (const i of [-1.5, -0.5, 0.5, 1.5]) if ((s > 0 && goz[0] < 58) || (s < 0 && goz[0] > -58)) rek(s * 59, i * 17.4, -s * PI / 2, i + 3.5);
      const K = KAT[kat]; const son = K.at(-1); const H = son[3] + (kat === 1 ? 5.4 : 7.4); const d = son[0] - (kat === 1 ? -1 : 4); for (let i = -2; i <= 2; i++) l.push({ a: pano, m: yerlestir(i * 21, H, -42.5 - d + 0.6, 0, 0, 0, [10, 5, 1]), d: isik, dm: 2, i: 0.8, g: false });
      if (kat < 3) for (const x of [-1, 1]) l.push({ a: pano, m: yerlestir(x * 72, 44, -54, 0, -x * 0.5, 0, [17, 15, 1]), d: isik, dm: 2, i: 1, g: false });
      if (ates) mesaleler(l, z);
      if (cos > 0.3) for (let i = 0; i < 9; i++) { const n = Math.floor(z * 5 + i * 0.6); const q = Math.sin(n * 91.7 + i * 47.3) * 43758.5; const f = q - Math.floor(q); const w = (f * 97) % 1; if (w < 0.35) continue; const dd = w * 13; l.push({ a: pano, m: yerlestir((f - 0.5) * 100, 2.6 + dd * 0.527, -42.5 - dd, 0, 0, 0, 0.5 + f * 0.7), d: isik, dm: 2, i: 1, g: false }); }
    },
    /** Kadro sahası: kulübün antrenman tesisi. */
    tesis(l, k) {
      if (tk !== k.id) { tk = k.id; tes = al(`s${k.id}`, () => m.ag(tesisAg(k.renk))); let logo = null; tabelaYaz = () => { D.tab = m.doku(tabela(k, logo), D.tab); }; tabelaYaz(); logolu(k, () => tk === k.id, (r) => { logo = r; tabelaYaz(); }); }
      l.push({ a: A.gunduz, m: I, i: 0.62, g: false }, { a: A.cim, m: I, p: 0, c: 3, g: false }, { a: tes, m: I, p: 0.12 }, { a: pano, m: yerlestir(13.7, 5.6, 0, 0, -PI / 2, 0, [21, 3.95, 1]), d: D.tab, p: 0.1, i: 0.35 });
    },
  };
}
export const ISIK = { gun: [-0.35, 1, 0.5], gunR: [2.35, 2.3, 2.2], ust: [0.5, 0.56, 0.7], alt: [0.2, 0.25, 0.2], zemin: 0x0b0a18, sis: [0x0a1020, 0, 0, 1] };
export const GUNDUZ = { gun: [-0.75, 1, 0.55], gunR: [3.1, 2.85, 2.35], ust: [0.62, 0.76, 0.98], alt: [0.3, 0.36, 0.24], zemin: 0x9fcdf0, sis: [0xbfe0f5, 0, 0, 1] };
