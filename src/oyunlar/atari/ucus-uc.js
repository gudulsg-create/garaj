// Garaj — Uçan Kafa'nın 3B sahnesi: koltuklu garajın içinde uçuş. Oyun düzlemi z = 0; oyundaki y aşağı, sahnede yukarı doğrudur.
import { W, H, ZEMIN, KAFA_X, KAFA_R, ENGEL_W } from './ucus.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, diskModeli, silindirModeli } from '../../uc/sekil.js';
import { yerlestir, pencere, arasi } from '../../uc/matris.js';
import { carp4 } from '../gece/motor.js';
import { GARAJ_ISIK, yuzDokusu } from '../../uc/ortak.js';
import { salonParcasi, minder, sarkit, gazozKapagi } from '../../uc/garaj-esya.js';

const BOY = 104; const BOL = BOY * 12; const ARKA = -200; const MINDER = [0xd9643f, 0x2f8f96, 0xf4b52a, 0x7a4f9e, 0x4f9a68]; const KALIN = 28;
function kafaGovde() {
  return sekil().kure(0, 0, -5, KAFA_R + 1, KAFA_R + 1, 12, 0xd8432f, 14, 24).simit(0, 0, 3, KAFA_R - 0.5, 3, 0xfff6e0).torna([[0, 0], [5, 0], [4, 5], [2, 6], [2, 11], [0, 11]], 0xffd23f, 14, 0, KAFA_R - 1, -4).bitir();
}
const pervane = () => sekil().kutu(0, 0, 0, 34, 1.6, 5, 0.8, 0x2b3036).kure(0, 1, 0, 3, 2.4, 3, 0xffd23f, 6, 10).bitir();
const kanat = () => sekil().yuzey(10, 6, (u, w) => { const x = u * 26; const e = 11 * Math.sqrt(1 - u * u * 0.9); return [-x, Math.sin(u * 2.2) * 5, (w - 0.5) * e * 2]; }, 0xffd23f).bitir();
const pelerin = () => sekil().kutu(-7, 0, 0, 15, 1.6, 26, 0.8, 0xd8432f).bitir();

/** Sahneyi kurar; 3B yoksa null. */
export function ucusSahne(tuval, yuz) {
  const m = motorKur(tuval); if (!m) return null; const doku = yuzDokusu(m, yuz);
  const A = { salon: m.ag(salonParcasi()), minder: MINDER.map((r) => m.ag(minder(r))), lamba: m.ag(sarkit()), ip: m.ag(silindirModeli()), kapak: m.ag(gazozKapagi()), kafa: m.ag(kafaGovde()), yuz: m.ag(diskModeli(0.18)), per: m.ag(pervane()), kanat: m.ag(kanat()), pel: m.ag(pelerin()), top: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 6, 8).bitir()), balon: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 16, 24).bitir()), tavan: m.ag(sekil().kutu(0, 0, 0, 900, 14, 420, 0, 0x3d5f5d).bitir()) };
  let t = 0; let son = performance.now(); let carpma = 0; let acilma = 0;
  function ciz(s) {
    const n = performance.now(); const dt = Math.min(0.05, (n - son) / 1000); son = n; t += dt; carpma = s.bitti ? carpma + dt : 0; const l = []; const k = s.yol % BOL; for (let i = -1; i < 2; i++) { const x = i * BOL - k; if (x + BOL > -160 && x < W + 160) l.push({ a: A.salon, m: yerlestir(x, -ZEMIN, ARKA, 0, 0, 0, BOY), p: 0.14 }); }
    l.push({ a: A.tavan, m: yerlestir(W / 2, 40, -60), p: 0.1 });
    for (const e of s.engel) {
      const R = ENGEL_W / 2; const ez = e.alt.ez ?? 0; const boy = ZEMIN - e.alt.y; const say = Math.max(1, Math.round(boy / KALIN)); const h = boy / say; let y = -ZEMIN;
      for (let i = 0; i < say; i++) { const ust = i >= say - 2; const b = h * (1 - ez * (ust ? 0.42 : 0.1)); l.push({ a: A.minder[(i + e.id) % MINDER.length], m: yerlestir(e.x + Math.sin(i * 2.7 + e.id) * 1.6, y + b / 2, 0, 0, Math.sin(i * 1.9 + e.id * 3) * 0.12, 0, [R * (1 + ez * (ust ? 0.1 : 0.02)), b, R]), p: 0.08 }); y += b; }
      const q = e.lamba; const L = yerlestir(q.x, -q.y, 0, 0, 0, q.aci, [R, 42, R]); l.push({ a: A.lamba, m: L, p: 0.2 }); const tepe = [q.x - Math.sin(q.aci) * 45, -q.y + Math.cos(q.aci) * 45, 0]; l.push({ a: A.ip, m: arasi(tepe, [e.x, 36, 0], 1.6), r: 0x2a2f38, p: 0.3 });
      if (e.somun !== null && !e.somunAl) l.push({ a: A.kapak, m: yerlestir(e.x, -e.somun + Math.sin(t * 4 + e.id) * 2, 0, 0.15, t * 3.2 + e.id, 0, 13), p: 0.8, k: 0.4, i: 0.14 });
    }
    for (const e of s.esya ?? []) { const y = -e.y + Math.sin(t * 3) * 4; l.push({ a: A.minder[1], m: yerlestir(e.x, y, 0, 0.5, t * 1.4, 0.2, [12, 11, 12]), p: 0.1, i: 0.1 }, { a: A.balon, m: yerlestir(e.x, y, 0, 0, 0, 0, 21), r: 0xa9f0e6, s: 0.24, i: 0.4 }); }
    const suzul = s.suzuluyor && !s.bitti; acilma += ((suzul ? 1 : 0) - acilma) * Math.min(1, dt * 12); const bos = s.basladi ? 0 : Math.sin(t * 2.6) * 6; const G = yerlestir(KAFA_X, -s.y + bos, 0, 0, 0.22, -(s.aci ?? 0)); const cirp = suzul ? Math.sin(t * 9) * 0.07 : Math.sin(t * (s.vy < 0 ? 38 : 16)) * (s.bitti ? 0.1 : 0.55); const gor = !(s.dokunmaz > 0) || Math.floor(n / 80) % 2;
    if (gor) {
      l.push({ a: A.kafa, m: G, p: 0.75 }, { a: A.yuz, m: carp4(G, yerlestir(0, 0, 9, 0, 0, 0, [KAFA_R - 1, KAFA_R - 1, 20])), d: doku(), p: 0.25, i: 0.1 }, { a: A.per, m: carp4(G, yerlestir(0, KAFA_R + 10, -4, 0, t * (s.bitti ? 2 : 26))), p: 0.6 });
      for (const y of [1, -1]) l.push({ a: A.kanat, m: carp4(G, yerlestir(-9, 2, y * 15 - 4, y * (0.35 + cirp - acilma * 0.3), y * (0.9 + acilma * 0.35), 0, 1 + acilma * 0.45)), p: 0.4 });
      let P = carp4(G, yerlestir(-13, 6, -12, 0, 0, 0.5 - acilma * 0.35)); for (let i = 0; i < 3; i++) { l.push({ a: A.pel, m: P, p: 0.3 }); P = carp4(P, yerlestir(-13, 0, 0, 0, 0, Math.sin(t * 9 - i * 1.1) * 0.35)); }
    }
    if (s.kalkan) l.push({ a: A.balon, m: yerlestir(KAFA_X, -s.y + bos, 0, 0, 0, 0, KAFA_R + 11 + Math.sin(t * 6)), r: 0xa9f0e6, s: 0.28, i: 0.35 });
    const PAT = { kapak: 0xffd23f, yay: 0xfff6e0, kil: 0x7fe0d0, kalkan: 0xa9f0e6, kirildi: 0xa9f0e6, carp: 0xff9a5a }; for (const p of s.pat ?? []) { const o = Math.min(1, p.t / 0.6); const say = p.tur === 'carp' || p.tur === 'kirildi' ? 14 : 8; for (let i = 0; i < say; i++) { const a = (i / say) * 2 * Math.PI + p.x; const u = 8 + (1 - (1 - o) ** 2) * (say > 8 ? 74 : 36); l.push({ a: A.top, m: yerlestir(p.x + Math.cos(a) * u, -p.y + Math.sin(a) * u - o * o * 24, 16, 0, 0, 0, (say > 8 ? 6 : 4) * (1 - o)), r: i % 3 ? PAT[p.tur] : 0xffffff, i: 0.8, g: false }); } }
    const sars = carpma > 0 && carpma < 0.35 ? Math.sin(carpma * 90) * 9 * (1 - carpma / 0.35) : 0; const goz = [W * 0.62 + Math.sin(t * 0.5) * 10 + sars * 3, -H * 0.42 + sars * 2 + (s.y - H / 2) * -0.08, 560];
    m.ciz({ ...GARAJ_ISIK, gunR: [2, 1.75, 1.4], pv: pencere([0, W, -H, 0], goz, 60, 1600), goz, golge: { m: [W / 2, -H / 2, -60], r: 410 }, zemin: 0x3c5a58, sis: [0x6f9a94, 0.22, 200, 760], l });
  }
  return { ciz, kapat: m.kapat };
}
