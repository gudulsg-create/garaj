// Garaj — Yastık Sapanı'nın 3B sahnesi: koltuklu garajda sehpanın üstü. Oyun düzlemi z = 0; oyundaki y aşağı, sahnede yukarı doğrudur.
import { W, H, YER, SAPAN, TOP_R, yolIzle } from './sapan.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, diskModeli, silindirModeli } from '../../uc/sekil.js';
import { yerlestir, pencere, arasi } from '../../uc/matris.js';
import { carp4 } from '../gece/motor.js';
import { GARAJ_ISIK, yuzDokusu } from '../../uc/ortak.js';
import { YUVARLAK_MODEL, salonParcasi, cayBardagi } from '../../uc/garaj-esya.js';

const DERIN = 42; const ARKA = -250; const Z = -YER; // cisimlerin derinliği, duvarın uzaklığı, sehpanın üstü
const KUTU = [0x2a9d9a, 0xe8694a, 0x7a4f9e]; const CINS = { yastik: 7, basket: 6, puf: 8 };
function sehpa() {
  const s = sekil(); [[-62, 0xa8683a], [-14, 0x9a5c30], [34, 0xb0713f]].forEach(([z, r]) => s.kutu(320, Z - 9, z, 1100, 18, 46.5, 3, r)); s.kutu(320, Z - 32, 40, 1080, 30, 14, 2, 0x7a431f); for (const x of [40, 320, 600]) s.kutu(x, Z - 32, 48, 70, 16, 6, 3, 0x9a5c30).kure(x, Z - 32, 54, 5, 5, 4, 0xf4b52a, 6, 10);
  return s.ekle(cayBardagi(62), yerlestir(26, Z, -52)).ekle(cayBardagi(62), yerlestir(196, Z, -58, 0, 1)).bitir();
}
/** Karton koli; yassı ya da ince olanlar kitaptır. */
function karton(w, h) {
  const s = sekil(); if (w > h * 1.5 || h > w * 2.4) {
    const yat = w > h; const R = [0xc9372c, 0x2f7fb8, 0xf4b52a, 0x4f9a68][Math.round(w + h) % 4]; const [a, b] = yat ? [w, h] : [h, w]; const M = yerlestir(0, 0, 0, 0, 0, yat ? 0 : Math.PI / 2); const k = sekil().kutu(-1, 0, 0, a - 5, b - 5, DERIN - 4, 0, 0xfff6e0); for (let i = 0; i < 4; i++) k.kutu(-1, (i - 1.5) * (b - 6) / 4, 0, a - 4.4, 0.5, DERIN - 3.4, 0, 0xd8cbb0);
    for (const y of [-1, 1]) k.kutu(0, y * (b / 2 - 1.3), 0, a, 2.6, DERIN, 1, R); k.kutu(-a / 2 + 1.6, 0, 0, 3.2, b, DERIN, 1.4, R); return s.ekle(k.bitir(), M).bitir();
  }
  s.kutu(0, 0, 0, w, h, DERIN, 1.2, 0xc9955c).kutu(0, h / 2 - 0.2, 0, w + 0.8, 0.8, 9, 0, 0xe8cf9f).kutu(0, h * 0.32, DERIN / 2, 9, h * 0.34, 0.8, 0, 0xe8cf9f).kutu(0, h / 2 - 1.2, DERIN / 2 + 0.2, w - 2, 0.7, 0.5, 0, 0x8a5a30); const q = Math.min(w, h) * 0.13;
  for (const x of [-1, 1]) s.levha([[x * q * 1.3 - q * 0.7, -h * 0.2], [x * q * 1.3 + q * 0.7, -h * 0.2], [x * q * 1.3, -h * 0.2 + q]], DERIN / 2 + 0.3, 0.6, 0x8a5a30).kutu(x * q * 1.3, -h * 0.2 - q * 0.6, DERIN / 2 + 0.3, q * 0.45, q * 1.3, 0.6, 0, 0x8a5a30); return s.bitir();
}
/** Yerinden oynamayan sağlam mobilya: çekmeceli ahşap dolap. */
function dolap(w, h) {
  const s = sekil().kutu(0, 0, 0, w, h, DERIN + 6, 2.5, 0x8a4f24).kutu(0, h / 2 - 2, 1, w + 3, 4, DERIN + 9, 1.4, 0xa8683a); const n = Math.max(1, Math.round((h - 8) / 34)); const b = (h - 10) / n; for (let i = 0; i < n; i++) { const y = -h / 2 + 4 + b * (i + 0.5); s.kutu(0, y, DERIN / 2 + 3.5, w - 8, b - 4, 3, 1.4, 0xb0713f).kure(0, y, DERIN / 2 + 6, Math.min(3, w * 0.1), 2.4, 2, 0xf4b52a, 6, 10); } return s.bitir();
}
/** Boş gazoz kutusu; en 26, boy 32. */
function teneke(R) {
  const G = 0xd7dde2; const s = sekil().torna([[0, -15.4], [9.6, -15.4], [10.4, -16], [11, -15.4], [12.9, -12.6], [12.9, -7], [12.95, -6.8], [12.95, 7], [12.9, 7.2], [12.9, 12], [10.8, 15], [10.8, 16], [10, 16], [9.6, 14.8], [0, 14.8]], [G, G, G, G, R, R, 0xfff3d6, R, R, G, G, G, 0xb9c0c6, 0xc9d0d6], 30);
  for (let j = 0; j < 4; j++) { const M = yerlestir(0, 0, 0, 0, (j * Math.PI) / 2); const k = sekil(); for (const [x, y, r, c] of [[0, 0, 5.4, R], [-1.6, 1.4, 1.5, 0xffd23f], [1.8, 2, 1.1, 0xffffff], [1.2, -1.6, 1.7, 0xffffff], [-1.8, -2, 1, 0xffffff]]) k.kure(x, y, 12.6 - Math.abs(x) * 0.08, r, r, 0.7, c, 5, 12); s.ekle(k.bitir(), M); }
  return s.kure(0, 15, 1.5, 3, 0.5, 4.4, 0xaab2b9, 5, 10).bitir();
}

/** Dik ekranda sahnenin üstünde ve altında fazladan görünen oda payı. */
export const DIK = { ust: 230, alt: 130 };
/** Sahneyi kurar; 3B yoksa null. ciz(s, cek, dik): cek parmağın çektiği {x, y} ya da null. */
export function sapanSahne(tuval, yuz) {
  const yolu = yolIzle();
  const m = motorKur(tuval); if (!m) return null; const doku = yuzDokusu(m, yuz); const hazir = {};
  const A = { salon: m.ag(salonParcasi()), sehpa: m.ag(sehpa()), teneke: KUTU.map((r) => m.ag(teneke(r))), top: Object.fromEntries(Object.entries(CINS).map(([k, i]) => [k, m.ag(YUVARLAK_MODEL[i]())])), yuz: m.ag(diskModeli(0.2)), boru: m.ag(silindirModeli()), kure: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 8, 12).bitir()), kup: m.ag(sekil().kutu(0, 0, 0, 1, 1, 1, 0.12, 0xffffff).bitir()) };
  const cismi = (o) => { const k = `${o.tur}${o.w}x${o.h}`; hazir[k] ??= m.ag((o.tur === 'kasa' ? karton : dolap)(o.w, o.h)); return hazir[k]; }; let sars = 0; let gx = 0; let son = performance.now(); const iz = []; const gordu = new WeakSet(); let yay = 0; let yayV = 0; let ucta = false;
  function ciz(s, cek, dik = false) {
    const n = performance.now(); const dt = Math.min(0.05, (n - son) / 1000); son = n; const l = [{ a: A.salon, m: yerlestir(-120, Z - 150, ARKA, 0, 0, 0, 104), p: 0.12 }, { a: A.sehpa, m: yerlestir(0, 0, 0), p: 0.4 }]; if (dik) { l.push({ a: A.kup, m: yerlestir(320, 196, -60, 0, 0, 0, [1500, 40, 420]), r: 0xb7a48a, p: 0.05, g: false }); for (const x of [-40, 200, 440, 680]) l.push({ a: A.kup, m: yerlestir(x, 168, -60, 0, 0, 0, [34, 30, 420]), r: 0x7a431f, p: 0.2, g: false }); for (const x of [40, 600]) l.push({ a: A.kup, m: yerlestir(x, Z - 92, 0, 0, 0, 0, [30, 130, 30]), r: 0x6b3f20, p: 0.2 }); } const { x: X, y: Y } = SAPAN; const bekliyor = s.durum === 'nisan'; const u = cek ? [X - cek.x, -(Y - cek.y)] : [X, -Y];
    const mermi = (cins, x, y, a, r, z = 0, ek = [1, 1]) => { const q = carp4(yerlestir(x, y, z, 0, 0, 0, [r * ek[0], r * ek[1], r * (cins === 'basket' ? 1 : 0.95)]), yerlestir(0, 0, 0, 0, 0, -a)); l.push({ a: A.top[cins], m: q, p: cins === 'basket' ? 0.3 : 0.12 }, { a: A.yuz, m: carp4(q, yerlestir(0, 0, cins === 'basket' ? 0.86 : 0.36, 0, 0, 0, [0.56, 0.56, 0.6])), d: doku(), i: 0.12, p: 0.3 }); };
    const boru = (a, b, r, c, ek) => { l.push({ a: A.boru, m: arasi(a, b, r), r: c, p: 0.45, ...ek }, { a: A.kure, m: yerlestir(...b, 0, 0, 0, r), r: c, p: 0.45, ...ek }); };
    // Sapan: ahşap çatal, turuncu lastik; bırakınca lastik yaylanıp söner
    const cat = [X, -(Y + 36), 0]; const on = [X - 6, -(Y - 6), 26]; const ar = [X + 8, -(Y - 6), -26]; boru([X, Z, 0], cat, 7.5, 0x9a5a2a); boru(cat, on, 6.4, 0xb0713f); boru(cat, ar, 6.4, 0xb0713f); for (const k of [on, ar]) boru([k[0], k[1] - 8, k[2]], [k[0], k[1] - 1, k[2]], 7.4, 0x2f7f86); l.push({ a: A.kup, m: yerlestir(X, Z + 5, 0, 0, 0, 0, [58, 10, 62]), r: 0x7a431f, p: 0.3 });
    if (ucta && !bekliyor) yayV += 900; ucta = bekliyor; yayV += (-yay * 1500 - yayV * 9) * dt; yay += yayV * dt; if (bekliyor) { yay = 0; yayV = 0; }
    const cins = s.sira[0]; const uc = bekliyor && cins ? [u[0] - TOP_R * 0.9, u[1]] : [X + Math.max(-22, Math.min(30, yay)), -Y]; for (const [k, z] of [[on, 12], [ar, -12]]) boru([...uc, z], k, 3, 0xf07a35); if (bekliyor && cins) { boru([...uc, -12], [...uc, 12], 5, 0x6b3f20); const g = cek ? Math.hypot(cek.x, cek.y) / 90 : 0; mermi(cins, u[0], u[1], 0, TOP_R + 1, 0, [1 - g * 0.1, 1 + g * 0.07]); }
    if (cek && Math.hypot(cek.x, cek.y) > 14) yolu(s, cek.x, cek.y, performance.now()).forEach((p, i) => l.push({ a: A.kure, m: yerlestir(p.x, -p.y, 0, 0, 0, 0, 4.8 - i * 0.25), r: i % 2 ? 0xffd23f : 0xffffff, i: 0.8, g: false }));
    s.sira.slice(bekliyor ? 1 : 0).forEach((c, i) => l.push({ a: A.top[c], m: yerlestir(24 + i * 26, Z + 11, 62, -0.35, 0, 0, 11), p: 0.15 }));
    for (const o of s.cisim) { const t = o.tur === 'teneke'; l.push({ a: t ? A.teneke[o.id % 3] : cismi(o), m: carp4(yerlestir(o.x, -o.y, 0, 0, 0, -(o.aci ?? 0), t ? [o.w / 26, o.h / 32, o.w / 26] : 1), yerlestir(0, 0, 0, 0, t ? 0.3 + o.id : 0)), p: t ? 0.7 : 0.15, k: t ? 0.25 : 0 }); }
    if (s.top) { const T = s.top; const h = Math.hypot(T.vx, T.vy); mermi(T.cins, T.x, -T.y, T.aci, T.r); iz.push({ x: T.x, y: -T.y, t: 0, r: T.r }); if (h < 60) iz.length = 0; }
    for (let i = iz.length - 1; i >= 0; i--) { iz[i].t += dt; if (iz[i].t > 0.3) { iz.splice(i, 1); continue; } if (i % 2) continue; const o = 1 - iz[i].t / 0.3; l.push({ a: A.kure, m: yerlestir(iz[i].x, iz[i].y, -14, 0, 0, 0, iz[i].r * 0.5 * o), r: 0xfff6e0, s: 0.28 * o, i: 0.5, g: false }); }
    for (const p of s.pat) {
      if (!gordu.has(p)) { gordu.add(p); sars = Math.max(sars, p.tur === 'carp' ? Math.min(0.6, (p.guc ?? 0) / 900) : 0.8); } const kucuk = p.tur === 'carp'; const say = kucuk ? 5 : p.tur === 'yetenek' ? 14 : 11; const o = p.t / 0.5;
      for (let i = 0; i < say; i++) { const a = i * (6.283 / say) + p.x; const d = (kucuk ? 90 : 170) * p.t; const c = p.tur === 'teneke' ? [KUTU[i % 3], 0xd7dde2, 0xffd23f][i % 3] : p.tur === 'kasa' ? (i % 2 ? 0xc9955c : 0xe8cf9f) : p.tur === 'yetenek' ? (i % 2 ? 0xffd23f : 0x7fe0d0) : 0xf1e4cc; l.push({ a: kucuk || p.tur === 'yetenek' ? A.kure : A.kup, m: yerlestir(p.x + Math.cos(a) * d, -(p.y + Math.sin(a) * d * 0.8 + p.t * p.t * 260), Math.sin(i * 2.3) * d * 0.7 + 10, a + p.t * 9, i, p.t * 12, Math.max(0.01, (kucuk ? 4 : 9) * (1 - o))), r: c, p: 0.3, i: kucuk ? 0.1 : 0.25, g: false }); }
    }
    sars *= Math.exp(-dt * 7); gx += (((s.top?.x ?? W * 0.42) - W / 2) * 0.12 - gx) * Math.min(1, dt * 3); const goz = [W * 0.46 + gx + Math.sin(n / 22) * sars * 9, -H * 0.24 + Math.cos(n / 17) * sars * 7, 760];
    m.ciz({ ...GARAJ_ISIK, gunR: [2.05, 1.8, 1.45], pv: pencere(dik ? [0, W, -H - DIK.alt, DIK.ust] : [0, W, -H, 0], goz, 80, 1800), goz, golge: { m: [W / 2, -H * 0.6, -60], r: 440 }, zemin: 0x3c5a58, sis: [0x6f9a94, 0.15, 500, 1300], l });
  }
  return { ciz, kapat: m.kapat };
}
