// Garaj — Kafa Topu'nun 3B sahnesi. Oyun düzlemi z = 0; oyundaki y aşağı, sahnede yukarı doğrudur.
import { W, H, ZEMIN, TOP_R, KALE, ayak, yon, kepenkli } from './kafatopu.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, diskModeli, levhaModeli } from '../../uc/sekil.js';
import { yerlestir, pencere } from '../../uc/matris.js';
import { carp4 } from '../gece/motor.js';
import { GARAJ_ISIK, yuzDokusu, yaziDokusu } from '../../uc/ortak.js';
import { topModeli } from '../../platform/penalti-uc.js';

export const TAKIM = [0xffd23f, 0xe0452f]; const Y = -ZEMIN; const ARKA = -210; const DERIN = 62; const BEYAZ = 0xf6f3e8;
/** Garajın içi: duvar, kepenk, halı saha ve çizgiler. */
function garajIci() {
  const s = sekil(); const O = W / 2;
  s.kutu(O, Y - 14, 170, W * 4, 20, 880, 0, 0x7d766c).kutu(O, 400, ARKA - 10, W * 4, 1620, 20, 0, 0x2f6672).kutu(O, 300, ARKA - 2, W * 4, 14, 26, 3, 0x234e58).kutu(O, Y + 46, ARKA + 3, W * 4, 100, 8, 0, 0x234e58).kutu(O, Y + 98, ARKA + 5, W * 4, 6, 12, 2, 0xffd23f);
  for (let i = 0; i < 11; i++) s.kutu(O, -34 - i * 17, ARKA + 5, 250, 15.5, 7, 2, i % 2 ? 0xd9d2c0 : 0xe6dfce); s.kutu(O - 131, -110, ARKA + 7, 12, 220, 14, 2, 0x24444d).kutu(O + 131, -110, ARKA + 7, 12, 220, 14, 2, 0x24444d).kutu(O, -20, ARKA + 7, 274, 14, 16, 3, 0xb5523d);
  for (const x of [70, W - 70]) s.kutu(x, -90, ARKA + 4, 118, 92, 10, 4, 0xf4ecdb).kutu(x, -90, ARKA + 8, 104, 78, 6, 0, [1, 0.82, 0.5, 0.85]).kutu(x, -90, ARKA + 12, 5, 78, 5, 1, 0xf4ecdb).kutu(x, -90, ARKA + 12, 104, 5, 5, 1, 0xf4ecdb);
  for (let i = -1; i < 11; i++) s.kutu(i * 62 + 31, Y - 2, -14, 62, 4, 170, 0, i % 2 ? 0x3f9a4d : 0x4aab58); // halı saha
  for (const z of [-96, 66]) s.kutu(O, Y + 0.6, z, W, 1, 4, 0, BEYAZ); for (const x of [KALE.en, O, W - KALE.en]) s.kutu(x, Y + 0.6, -14, 4, 1, 162, 0, BEYAZ); s.ekle(sekil().simit(0, 0, 0, 46, 2, BEYAZ).bitir(), yerlestir(O, Y + 0.2, -14, Math.PI / 2, 0, 0, [1, 1, 0.5]));
  for (const k of [0, 1]) { const G = k ? 0x2f7f86 : 0xb5482f; const M = k ? 0x3b969c : 0xd9643f; const y = Y + 9 + k * 27; const z = -128 - k * 34; s.kutu(O, y, z, W - 60, 18 + k * 54, 32, 5, G); for (let i = 0; i < 6; i++) s.kutu(O + (i - 2.5) * 92, y + 12 + k * 27, z + 1, 89, 9, 32, 4, M); } // seyirci kanepeleri
  for (const x of [16, W - 16]) { s.kutu(x, Y + 40, -150, 40, 80, 36, 4, 0x23262c); for (const [y, r] of [[22, 14], [56, 9]]) s.ekle(sekil().simit(0, 0, 0, r, 2.4, 0xffd23f).kure(0, 0, 0, r - 2, r - 2, 4, 0x4a4f58, 8, 18).bitir(), yerlestir(x, Y + y, -131)); } // hoparlörler
  s.kutu(O, 150, ARKA + 8, 330, 118, 16, 8, 0x3a2414).kutu(O, 150, ARKA + 13, 312, 100, 12, 5, 0x17201f); for (const x of [-190, W + 190]) s.kutu(x, 60, ARKA + 6, 150, 190, 12, 4, 0x3a2414).kutu(x, 60, ARKA + 10, 132, 172, 10, 2, x < 0 ? 0xe0a030 : 0xd9643f).kutu(x, 40, ARKA + 13, 60, 60, 10, 30, 0xf6f3e8);
  for (let i = 0; i < 26; i++) { const x = O + (i - 12.5) * 44; const y = 262 - Math.sin(((i % 6) / 6) * Math.PI) * 26; s.levha([[x - 15, y], [x, y - 32], [x + 15, y]], ARKA + 16, 2, [0xffd23f, 0xe0452f, 0xf6f3e8, 0x3b969c][i % 4]); } // flamalar
  return s.bitir();
}
/** Boru kale; ağ ince çubuklardan. Sol kale, ağzı +x'e bakar. */
function kale() {
  const s = sekil(); const u = -KALE.ust; const e = KALE.en; const B = [5, 0xffffff, 12]; for (const z of [-DERIN, DERIN]) s.cubuk([e, Y, z], [e, u, z], ...B).kure(e, u, z, 5, 5, 5, 0xffffff, 8, 12).cubuk([e, u, z], [-6, u, z], 3, 0xd8d8d2, 8); s.cubuk([e, u, -DERIN], [e, u, DERIN], ...B);
  return s.bitir();
}
function agModeli() {
  const s = sekil(); const u = -KALE.ust; const e = KALE.en; const F = 0xf4f0e2; for (let z = -DERIN; z <= DERIN; z += 15.5) s.cubuk([e, u, z], [-6, u, z], 0.6, F, 4).cubuk([-6, u, z], [-6, Y, z], 0.6, F, 4);
  for (let y = Y + 8; y < u; y += 15) s.cubuk([-6, y, -DERIN], [-6, y, DERIN], 0.6, F, 4).cubuk([-6, y, -DERIN], [e, y, -DERIN], 0.6, F, 4); for (let x = 6; x < e; x += 13) s.cubuk([x, u, -DERIN], [x, u, DERIN], 0.6, F, 4).cubuk([x, u, -DERIN], [x, Y, -DERIN], 0.6, F, 4); return s.bitir();
}
/** Krampon: burnu +x'e bakar, bilek (0, 0). */
const krampon = () => { const s = sekil().kure(5, -3, 0, 17, 8.5, 9.5, 0xffffff, 12, 18).kure(-6, 1, 0, 9, 9, 8.5, 0xffffff, 10, 16).kutu(3, -9.5, 0, 34, 3.6, 17, 1.6, 0x22252a).simit(0, 0, 0, 0.1, 0.1, 0x22252a); for (const x of [-9, 3, 14]) s.kutu(x, -11.6, 0, 4, 3, 12, 1, 0x22252a); for (const x of [2, 6.5, 11]) s.kutu(x, 4.8 - (x - 2) * 0.16, 0, 1.8, 2, 9, 0.8, 0x22252a); return s.bitir(); };
/** Birim kafa: kask gibi boyanan küre, yüzün çevresinde açık halka. */
const kafaModeli = () => sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 22, 32).ekle(sekil().simit(0, 0, 0, 0.885, 0.045, 0xf6f3e8).bitir(), yerlestir(0, 0, 0.475)).bitir();
/** Kaleyi kapatan garaj kepengi; ağzı sol kaledeki çizgide. */
const kepenk = () => { const s = sekil(); const boy = ZEMIN - KALE.ust; for (let i = 0; i < 7; i++) s.kutu(0, Y + ((i + 0.5) * boy) / 7, 0, 7, boy / 7 - 1.4, DERIN * 2 - 8, 2, i % 2 ? 0xffd23f : 0x2b3036); return s.bitir(); };
export const KAFA_MODEL = { kepenk, garajIci, kale, agModeli, krampon, kafaModeli };

/** Sahneyi kurar; 3B yoksa null. yuzler: iki oyuncunun kafası, seyirci: tribündeki kafalar. */
export function kafaSahne(tuval, yuzler, seyirci = [], vitrin = false) {
  const m = motorKur(tuval); if (!m) return null; const pano = yaziDokusu(m, ['GARAJ ARENA'], { en: 512, boy: 128, renk: '#ffd23f', punto: 74 });
  const A = { ic: m.ag(garajIci()), kale: m.ag(kale()), kepenk: m.ag(kepenk()), ag: m.ag(agModeli()), krampon: m.ag(krampon()), kafa: m.ag(kafaModeli()), yuz: m.ag(diskModeli(0.55)), top: m.ag(topModeli()), levha: m.ag(levhaModeli()), ampul: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 8, 12).bitir()), nokta: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 8, 12).bitir()), halka: m.ag(sekil().simit(0, 0, 0, 1, 0.07, 0xffffff).bitir()) };
  const doku = yuzler.map((y) => yuzDokusu(m, y)); const izleyen = seyirci.slice(0, 8).map((y) => yuzDokusu(m, y)); const N = izleyen.length; const iz = []; const inis = [0, 0]; let t = 0; let son = performance.now(); let sars = 0; let golSay = 0; let cosku = 0; let kam = null; let kare = null; const egim = [0, 0];
  const kafaCiz = (l, M, d, renk, ek = {}) => { l.push({ a: A.kafa, m: M, r: renk, p: 0.55, ...ek }, { a: A.yuz, m: carp4(M, yerlestir(0, 0, 0.52, 0, 0, 0, [0.88, 0.88, 1])), d: d(), p: 0.25, i: 0.1, ...ek }); };
  const parcacik = (l, x, y, r, renk, z = 0) => l.push({ a: A.nokta, m: yerlestir(x, y, z, 0, 0, 0, r), r: renk, i: 0.9, g: false }); const cember = (l, x, y, r, renk, ek = {}) => l.push({ a: A.halka, m: yerlestir(x, y, 4, 0, 0, 0, r), r: renk, i: 0.75, g: false, ...ek });
  function ciz(s) {
    const n = performance.now(); const dt = Math.min(0.05, (n - son) / 1000); son = n; t += dt; const l = [{ a: A.ic, m: yerlestir(0, 0, 0), p: 0.2 }];
    if (s.say.gol !== golSay) { if (s.say.gol > golSay) { sars = 0.4; cosku = 2.4; } golSay = s.say.gol; } sars = Math.max(0, sars - dt); cosku = Math.max(0, cosku - dt);
    for (const y of [0, 1]) { const M = y ? yerlestir(W, 0, 0, 0, 0, 0, [-1, 1, 1]) : yerlestir(0, 0, 0); l.push({ a: A.kale, m: M, p: 0.8 }, { a: A.ag, m: M, p: 0.1 }); inis[y] += ((kepenkli(s, y) ? 1 : 0) - inis[y]) * Math.min(1, dt * 16); if (inis[y] > 0.02) l.push({ a: A.kepenk, m: yerlestir(y ? W - KALE.en : KALE.en, -KALE.ust * (1 - inis[y]), 0, 0, 0, 0, [1, inis[y], 1]), p: 0.6 }); }
    l.push({ a: A.levha, m: yerlestir(W / 2, 150, ARKA + 21, 0, 0, 0, [150, 37.5, 1]), d: pano.doku, dm: 2, i: 0.75, g: false }); for (let i = 0; i < 22; i++) l.push({ a: A.ampul, m: yerlestir(W / 2 + (i - 10.5) * 52, 66 - Math.sin(((i % 5) / 5) * Math.PI) * 20, ARKA + 30, 0, 0, 0, 5.5), r: [0xffd98a, 0xff9d7a, 0xa9e0c0][i % 3], i: 0.75 + 0.25 * Math.sin(t * 2.2 + i), g: false });
    izleyen.forEach((d, i) => { const arka = i % 2; const x = W / 2 + (i - (N - 1) / 2) * Math.min(76, (W - 130) / Math.max(1, N)); const hop = Math.abs(Math.sin(t * (cosku ? 9 : 2.2) + i * 1.7)) * (cosku ? 22 : 2.5); const bak = Math.max(-0.5, Math.min(0.5, (s.top.x - x) / 500)); kafaCiz(l, yerlestir(x, Y + (arka ? 86 : 41) + hop, arka ? -162 : -128, 0, bak, Math.sin(t * 1.4 + i) * 0.07, 23), d, [0x4d8fd6, 0xf0b93a, 0x6fae9d, 0xc9583f][i % 4]); });
    s.o.forEach((p, i) => {
      const y = yon(i); egim[i] += (-p.vx / 1500 - egim[i]) * Math.min(1, dt * 12); const a = ayak(p, i); const sallan = s.faz === 'hazir' ? Math.sin(t * 5 + i * 2) * 0.05 : 0; const kos = Math.abs(p.vx) > 40 && p.vy === 0 ? Math.sin(t * 22) : 0; const donuk = p.don > 0;
      const M = yerlestir(p.x + (donuk ? Math.sin(t * 60) * 0.8 : 0), -p.y + Math.abs(kos) * 1.6, 0, 0, y * 0.42, egim[i] + sallan + a.k * y * 0.16, p.r); kafaCiz(l, M, doku[i], TAKIM[i], p.etki > 0 ? { i: 0.16 } : {});
      const renk = i ? 0x2b3a67 : 0xd8432f; l.push({ a: A.krampon, m: yerlestir(a.x, -a.y - 1 + (kos > 0 ? kos * 4 : 0), 13, 0, 0, y * a.k * 0.95, [y, 1, 1]), r: renk, p: 0.7 }, { a: A.krampon, m: yerlestir(p.x - y * 7, -(p.y + p.r + 2) - 1 + (kos < 0 ? -kos * 4 : 0), -12, 0, 0, p.vy < 0 ? -y * 0.4 : 0, [y, 1, 1]), r: renk, p: 0.7 });
      if (p.guc === 'turbo' && p.etki > 0) for (let k = 0; k < 7; k++) { const u = t * 7 + k * 0.9; l.push({ a: A.nokta, m: yerlestir(p.x + Math.cos(u) * (p.r + 9), -p.y + Math.sin(u) * (p.r + 9), 6, 0, 0, 0, 4.5 - k * 0.45), r: k % 2 ? 0xffd23f : 0xff7a2f, i: 0.9, g: false }); }
      if (p.yag > 0) l.push({ a: A.nokta, m: yerlestir(p.x, Y + 1.5, 4, 0, 0, 0, [p.r * 1.25, 2, 30]), r: 0x8a3a12, p: 1, k: 0.2 }, { a: A.nokta, m: yerlestir(p.x - 34, Y + 1.2, 18, 0, 0, 0, [13, 1.6, 9]), r: 0x8a3a12, p: 1, k: 0.2 });
      const X = p.x; const Q = -p.y; if (p.guc === 'nitro' && p.etki > 0) for (let k = 0; k < 6; k++) { const u = (t * 5 + k / 6) % 1; parcacik(l, X - Math.sign(p.vx || y) * (p.r + u * 38), Q - 12 + Math.sin(k * 2.3 + t * 9) * 9, 8 * (1 - u) + 1, u < 0.35 ? 0x9fe3ff : u < 0.7 ? 0x3f9ff0 : 0xffd23f); }
      if (p.guc === 'miknatis' && p.etki > 0) for (let k = 0; k < 3; k++) { const u = 1 - ((t * 1.6 + k / 3) % 1); cember(l, X + y * (p.r + 10), Q, 10 + u * 46, k % 2 ? 0xf6f3e8 : 0xe0452f); }
      if (p.guc === 'korna' && p.etki > 0) for (let k = 0; k < 3; k++) cember(l, X, Q, p.r + (1 - p.etki / 0.45) * 190 - k * 22 + 20, k % 2 ? 0xffd23f : 0xffffff);
      if (p.ters > 0) for (let k = 0; k < 8; k++) { const u = -t * 6 + (k * Math.PI) / 4; parcacik(l, X + Math.cos(u) * (p.r + 9), Q + p.r * 0.75 + Math.sin(u) * 9, k % 2 ? 4.5 : 3, k % 2 ? 0xb07cf0 : 0xf6f3e8, Math.sin(u) * p.r); }
      if (donuk) { const J = yerlestir(p.x, Y + 13, 0, Math.PI / 2, 0, t * 0.6, [p.r + 13, p.r + 13, 70]); l.push({ a: A.halka, m: J, r: 0xd8432f, p: 0.8, i: 0.25 }, { a: A.halka, m: yerlestir(p.x, -p.y, 0, Math.PI / 2, 0, 0, [p.r + 7, p.r + 7, 60]), r: 0xb9c3cc, p: 0.9, k: 0.8 }); }
      if (p.dolu >= 1 && s.faz === 'oyun') l.push({ a: A.halka, m: yerlestir(p.x, Y + 2, 0, Math.PI / 2, 0, 0, p.r + 6 + Math.sin(t * 6) * 3), r: TAKIM[i], i: 0.8, g: false });
    });
    iz.unshift([s.top.x, -s.top.y]); if (iz.length > 9) iz.pop(); if (s.alev > 0) iz.forEach(([x, y], k) => { if (k) l.push({ a: A.nokta, m: yerlestir(x, y, -2, 0, 0, 0, TOP_R * (1.15 - k * 0.1)), r: k < 3 ? 0xffe27a : k < 6 ? 0xff9a2f : 0xe0452f, i: 0.95, g: false }); });
    l.push({ a: A.top, m: yerlestir(s.top.x, -s.top.y, 0, 0.35, 0, -s.top.a, TOP_R), p: 0.6, i: s.alev > 0 ? 0.35 : 0 });
    // Kamera: iki kafa ve top hep görünür. Dar ekranda oyuna yaklaşır, uzaklaşınca açılır; sahanın dışında kalan yer garajla dolar.
    const cw = tuval.clientWidth || W; const ch = tuval.clientHeight || H; const r = tuval.getBoundingClientRect(); const alan = tuval.parentNode?.getBoundingClientRect?.(); const alt = vitrin ? ch - 46 : alan?.height ? Math.min(ch, alan.bottom - r.top) : ch; const ust = alan?.height ? Math.max(0, alan.top - r.top) : 0; const X = [...s.o.map((p) => p.x), ...(vitrin ? [] : [s.top.x])]; const sol = Math.min(...X); const sag = Math.max(...X); const tam = Math.min(cw / W, (alt - ust) / H);
    const yakinlik = Math.max(tam, Math.min((alt - ust) / (H - 30), cw / Math.min(W, Math.max(vitrin ? 330 : 480, sag - sol + (vitrin ? 150 : 130))))); const hiz = kam ? 1 - Math.exp(-dt * 3.2) : 1; kam ??= { u: yakinlik, x: W / 2 }; kam.u += (yakinlik - kam.u) * hiz; const yari = cw / kam.u / 2; const orta = yari >= W / 2 ? W / 2 : Math.max(yari, Math.min(W - yari, (sol + sag) / 2)); kam.x += (orta - kam.x) * hiz; if (yari >= W / 2) kam.x = W / 2;
    const x = Math.sin(sars * 70) * sars * 14; const dip = -H + 6 - (ch - alt) / kam.u; const P = [kam.x - yari, kam.x + yari, dip, dip + ch / kam.u]; kare = P; const goz = [kam.x + x, -118 + x * 0.6, 640]; m.ciz({ ...GARAJ_ISIK, pv: pencere(P, goz, 60, 1700), goz, golge: { m: [W / 2, -190, -60], r: 390 }, zemin: 0x24444d, sis: [0x2a5560, 0.25, 140, 420], l });
  }
  return { ciz, kapat: m.kapat, /** Oyundaki noktanın tuvaldeki oranı. */ yer: (x, y) => (kare ? [(x - kare[0]) / (kare[1] - kare[0]), (kare[3] + y) / (kare[3] - kare[2])] : [x / W, y / H]) };
}
