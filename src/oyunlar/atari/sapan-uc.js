// Garaj — Lastik Sapanı'nın 3B sahnesi. Oyun düzlemi z = 0; oyundaki y aşağı, sahnede yukarı doğrudur.
import { W, H, YER, SAPAN, TOP_R, atisHizi } from './sapan.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, lastikModeli, diskModeli, silindirModeli } from '../../uc/sekil.js';
import { yerlestir, pencere, arasi } from '../../uc/matris.js';
import { carp4 } from '../gece/motor.js';
import { GARAJ_ISIK, yuzDokusu } from '../../uc/ortak.js';

const DERIN = 42; const ARKA = -230; const Z = -YER; // cisimlerin derinliği, duvarın uzaklığı, tezgâhın üstü
function oda() {
  const s = sekil();
  s.kutu(320, -190, ARKA - 10, 1200, 620, 20, 0, 0xe8c48c).kutu(320, -330, ARKA + 3, 1200, 200, 8, 0, 0xcf7a4a).kutu(320, -232, ARKA + 6, 1200, 7, 12, 2, 0xfff3d6); for (let x = -80; x < 760; x += 60) s.kutu(x, -335, ARKA + 6, 4, 190, 8, 1, 0xb9683c);
  s.kutu(330, -92, ARKA + 5, 196, 116, 14, 4, 0xfff3d6).kutu(330, -92, ARKA + 11, 176, 96, 6, 0, [0.62, 0.86, 0.95, 0.75]).kutu(330, -92, ARKA + 15, 6, 96, 6, 1, 0xfff3d6).kutu(330, -92, ARKA + 15, 176, 6, 6, 1, 0xfff3d6); // pencere
  s.kutu(566, -120, ARKA + 30, 170, 8, 56, 2, 0x9a6233); [[510, 34, 0xd8432f], [542, 24, 0x2f9e8f], [576, 40, 0xf0b93a], [614, 28, 0x5b7fb8]].forEach(([x, h, c], i) => (i % 2 ? s.silindir(x, -116, ARKA + 32, 13, h, c, 18, 2) : s.kutu(x, -116 + h / 2, ARKA + 32, 24, h, 24, 3, c)));
  s.kutu(96, -120, ARKA + 6, 150, 96, 8, 3, 0x6f4a2a); for (const [x, h] of [[46, 52], [70, 40], [96, 58], [122, 36], [146, 48]]) s.cubuk([x, -88, ARKA + 15], [x, -88 - h, ARKA + 15], 3, 0xaab4bc).kutu(x, -88, ARKA + 15, 15, 13, 6, 2, 0xd8432f); // alet panosu
  s.kutu(320, Z - 9, -10, 1100, 18, 190, 4, 0xb87a42); for (const z of [-62, -14, 34]) s.kutu(320, Z + 0.2, z, 1100, 0.6, 1.6, 0, 0x8d5a2c); s.kutu(320, Z - 46, 70, 1100, 58, 20, 2, 0x4a5560); // tezgâh
  for (let x = 60; x < 640; x += 130) s.kutu(x, Z - 34, 82, 112, 26, 6, 3, 0x5f6e7b).kutu(x, Z - 32, 87, 34, 5, 6, 2, 0xd9dee2); return s.bitir();
}
function kasa(w, h) {
  const s = sekil().kutu(0, 0, 0, w - 4, h - 4, DERIN - 6, 0, 0x8a5a2b); const A = 0xd9a05c; const B = 0xc48a48; const yat = w > h * 1.5; const n = Math.max(2, Math.round((yat ? w : h) / 14)); const b = (yat ? w : h) / n;
  for (let i = 0; i < n; i++) { const o = -(yat ? w : h) / 2 + b * (i + 0.5); for (const z of [-1, 1]) if (yat) s.kutu(o, 0, z * (DERIN / 2 - 2), b - 1.4, h - 1, 4, 1, i % 2 ? A : B); else s.kutu(0, o, z * (DERIN / 2 - 2), w - 1, b - 1.4, 4, 1, i % 2 ? A : B); }
  for (const z of [-0.33, 0, 0.33]) s.kutu(0, 0, z * DERIN, w, h, DERIN * 0.29, 1, B); if (!yat && w > 24) for (const x of [-1, 1]) { s.kutu(x * (w / 2 - 4), 0, DERIN / 2 + 1, 7, h, 3, 1, 0xe9b877); for (const y of [-1, 1]) s.kure(x * (w / 2 - 4), y * (h / 2 - 6), DERIN / 2 + 3, 1.3, 1.3, 1, 0x4a3420, 4, 8); } return s.bitir();
}
function demir(w, h) { const s = sekil().kutu(0, 0, 0, w, h, DERIN + 4, 3, 0x7d8f9b).kutu(0, 0, DERIN / 2 + 1, w - 12, h - 12, 4, 2, 0x93a5b1); for (const x of [-1, 1]) for (const y of [-1, 1]) s.kure(x * (w / 2 - 6), y * (h / 2 - 6), DERIN / 2 + 2, 2.4, 2.4, 2, 0xd5dee4, 6, 10); return s.bitir(); }
function teneke() {
  const R = 0xb5482e; const s = sekil().torna([[0, -16], [12, -16], [13, -15], [13, -14], [12.3, -13], [12.3, -6], [12.6, -5.8], [12.6, 5.8], [12.3, 6], [12.3, 13], [13, 14], [13, 15], [12, 16], [11.4, 15], [0, 15]], [R, R, R, R, 0xa23e26, R, 0xf0a63c, R, 0xc25a38, R, R, 0xe0c9a8, 0xe0c9a8, 0xcbb491], 28);
  s.levha([[-3.4, -2], [-1.6, -3.9], [1.6, -3.9], [3.4, -2], [2.8, 0.6], [0, 4.4], [-2.8, 0.6]], 12.6, 1, 0x6b2413).cubuk([6, 15.5, 0], [-6, 15.5, 0], 1, 0x8b7352); for (const [a, y] of [[0.9, -10], [1.9, 9.5], [2.5, -9], [1.2, 10]]) s.kure(Math.cos(a) * 11.8, y, Math.sin(a) * 11.8, 2.4, 1.8, 2, 0x7c2f18, 5, 8); return s.bitir();
}

/** Sahneyi kurar; 3B yoksa null. ciz(s, cek): cek parmağın çektiği [x, y] ya da null. */
export function sapanSahne(tuval, yuz) {
  const m = motorKur(tuval); if (!m) return null; const L = lastikModeli(4, 0.75, 14); const doku = yuzDokusu(m, yuz); const hazir = {};
  const A = { oda: m.ag(oda()), teneke: m.ag(teneke()), kaucuk: m.ag(L.kaucuk), jant: m.ag(L.jant), yuz: m.ag(diskModeli(0.2)), boru: m.ag(silindirModeli()), kure: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 8, 12).bitir()), kup: m.ag(sekil().kutu(0, 0, 0, 1, 1, 1, 0.12, 0xffffff).bitir()) };
  const cismi = (o) => { if (o.tur === 'teneke') return A.teneke; const k = `${o.tur}${o.w}x${o.h}`; hazir[k] ??= m.ag((o.tur === 'kasa' ? kasa : demir)(o.w, o.h)); return hazir[k]; }; let sars = 0; let onceki = 0;
  function ciz(s, cek) {
    const l = [{ a: A.oda, m: yerlestir(0, 0, 0), p: 0.2 }]; const { x: X, y: Y } = SAPAN; const bekliyor = s.durum === 'nisan'; const u = cek ? [X - cek.x, -(Y - cek.y)] : [X, -Y];
    const mermi = (x, y, a, z = 0) => { const q = yerlestir(x, y, z, 0, 0, -a, TOP_R + 1); l.push({ a: A.kaucuk, m: q, p: 0.3 }, { a: A.jant, m: q, r: 0xffd23f, p: 0.7, k: 0.4 }, { a: A.yuz, m: carp4(q, yerlestir(0, 0, 0.52, 0, 0, 0, [0.6, 0.6, 0.3])), d: doku(), i: 0.12, p: 0.3 }); };
    const boru = (a, b, r, c, ek) => { l.push({ a: A.boru, m: arasi(a, b, r), r: c, p: 0.45, ...ek }, { a: A.kure, m: yerlestir(...b, 0, 0, 0, r), r: c, p: 0.45, ...ek }); };
    const cat = [X, -(Y + 36), 0]; const on = [X - 6, -(Y - 6), 26]; const ar = [X + 8, -(Y - 6), -26]; boru([X, Z, 0], cat, 7, 0x8a5a2b); boru(cat, on, 6, 0x9b6733); boru(cat, ar, 6, 0x9b6733); boru([on[0], on[1] - 7, on[2]], [on[0], on[1] + 1, on[2]], 7.4, 0x3a4048); boru([ar[0], ar[1] - 7, ar[2]], [ar[0], ar[1] + 1, ar[2]], 7.4, 0x3a4048); l.push({ a: A.kup, m: yerlestir(X, Z + 4, 0, 0, 0, 0, [54, 9, 60]), r: 0x4a5560, p: 0.5, k: 0.5 });
    const uc = bekliyor ? [u[0] - TOP_R * 0.9, u[1]] : [X, -Y]; for (const [k, z] of [[on, 12], [ar, -12]]) boru([...uc, z], k, 3, 0xe0342a); if (bekliyor) { boru([...uc, -12], [...uc, 12], 5, 0x3b2b20); mermi(u[0], u[1], 0); }
    if (cek) { const v = atisHizi(cek.x, cek.y); for (let i = 1; i < 10; i++) { const z = i * 0.07; l.push({ a: A.kure, m: yerlestir(X + v.vx * z, -(Y + v.vy * z + 310 * z * z), 0, 0, 0, 0, 4.4 - i * 0.25), r: 0xffffff, i: 0.8, g: false }); } }
    for (let i = 0; i < s.atis - (bekliyor ? 1 : 0); i++) { const q = yerlestir(26 + i * 24, Z + 7, 58, -Math.PI / 2, 0, 0, 10); l.push({ a: A.kaucuk, m: q }, { a: A.jant, m: q, r: 0xffd23f, p: 0.7, k: 0.4 }); }
    for (const o of s.cisim) l.push({ a: cismi(o), m: yerlestir(o.x, -o.y, 0, 0, o.tur === 'teneke' ? 0.25 : 0), p: o.tur === 'demir' ? 0.75 : o.tur === 'teneke' ? 0.6 : 0.15, k: o.tur === 'demir' ? 0.7 : 0 }); if (s.top) mermi(s.top.x, -s.top.y, s.top.aci);
    for (const p of s.pat) for (let i = 0; i < 10; i++) { const a = i * 0.9 + p.x; const d = p.t * 150; l.push({ a: A.kup, m: yerlestir(p.x + Math.cos(a) * d, -(p.y + Math.sin(a) * d * 0.8 + p.t * p.t * 260), Math.sin(i * 2.3) * d * 0.7, a + p.t * 9, i, p.t * 12, (p.tur === 'teneke' ? 9 : 11) * (1 - p.t * 1.7)), r: p.tur === 'teneke' ? (i % 2 ? 0xb5482e : 0xf0a63c) : (i % 2 ? 0xc48a48 : 0xe9b877), p: 0.3 }); }
    if (s.pat.length > onceki) sars = 1; onceki = s.pat.length; sars *= 0.9; const goz = [W * 0.46 + Math.sin(performance.now() / 22) * sars * 7, -H * 0.24 + Math.cos(performance.now() / 17) * sars * 5, 760];
    m.ciz({ ...GARAJ_ISIK, gunR: [2.3, 2, 1.6], pv: pencere([0, W, -H, 0], goz, 80, 1800), goz, golge: { m: [W / 2, -H * 0.6, -60], r: 440 }, zemin: 0xe8c48c, l });
  }
  return { ciz, kapat: m.kapat };
}
