// Garaj — Uçan Kafa'nın 3B sahnesi. Oyun düzlemi z = 0; oyundaki y aşağı, sahnede yukarı doğrudur.
import { W, H, ZEMIN, KAFA_X, KAFA_R, ENGEL_W } from './ucus.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, lastikModeli, diskModeli } from '../../uc/sekil.js';
import { yerlestir, pencere } from '../../uc/matris.js';
import { carp4 } from '../gece/motor.js';
import { GARAJ_ISIK, yuzDokusu } from '../../uc/ortak.js';
import { somun, motor } from '../../uc/parcalar.js';

const BOL = 360; const ARKA = -190; // duvar parçasının eni ve uzaklığı
function duvar() {
  const s = sekil(); const Y = -ZEMIN; const lastik = lastikModeli(5, 0.6, 14);
  s.kutu(BOL / 2, -260, ARKA - 10, BOL, 640, 20, 0, 0x2f6672).kutu(BOL / 2, Y + 34, ARKA + 3, BOL, 68, 8, 0, 0x234e58).kutu(BOL / 2, Y + 70, ARKA + 5, BOL, 6, 12, 2, 0xffd23f); for (let i = 0; i < 3; i++) s.kutu(i * 120, -230, ARKA + 2, 7, 580, 10, 2, 0x285763);
  s.kutu(BOL / 2, Y - 10, -30, BOL, 20, 340, 0, 0x8d8378).kutu(BOL / 2, 34, -60, BOL, 16, 300, 0, 0x24444d); for (const x of [60, 240]) s.kutu(x, 14, -60, 16, 26, 300, 3, 0xb5523d); // zemin, tavan, kirişler
  for (const [x, w] of [[84, 96], [268, 70]]) { s.kutu(x, -150, ARKA + 4, w + 16, 96, 12, 4, 0xf4ecdb).kutu(x, -150, ARKA + 9, w, 80, 6, 0, [1, 0.82, 0.5, 0.85]).kutu(x, -150, ARKA + 13, 5, 80, 6, 1, 0xf4ecdb).kutu(x, -150, ARKA + 13, w, 5, 6, 1, 0xf4ecdb); }
  s.kutu(95, -330, ARKA + 34, 150, 8, 60, 2, 0xa8703c).kutu(35, -342, ARKA + 34, 7, 18, 50, 1, 0x30343a).kutu(155, -342, ARKA + 34, 7, 18, 50, 1, 0x30343a); [[40, 34, 0xc9583f], [74, 26, 0xf0b93a], [106, 40, 0x6fae9d], [142, 28, 0x8d6ab0]].forEach(([x, h, c], i) => (i % 2 ? s.silindir(x, -326, ARKA + 36, 13, h, c, 18, 2) : s.kutu(x, -326 + h / 2, ARKA + 36, 26, h, 26, 3, c)));
  for (const [x, y, r] of [[250, Y + 26, 26], [304, Y + 26, 26], [277, Y + 71, 26]]) { const m = yerlestir(x, y, ARKA + 34, 0, 0, x, r); s.ekle(lastik.kaucuk, m).ekle(lastik.jant, m, 0xd9dee2); } // duvara dayalı lastikler
  s.kutu(300, -300, ARKA + 8, 74, 60, 8, 3, 0xe9dcc0); for (const [x, h] of [[280, 36], [296, 28], [312, 40]]) s.cubuk([x, -285, ARKA + 16], [x, -285 - h, ARKA + 16], 2.6, 0x7a858d).kutu(x, -283, ARKA + 16, 11, 10, 5, 2, 0xc9583f); // alet panosu
  for (let x = 0; x < BOL; x += 45) s.kutu(x + 12, Y + 1, 118, 24, 3, 20, 0, 0xffd23f).kutu(x + 34, Y + 1, 118, 20, 3, 20, 0, 0x22252a); return s.bitir();
}
function kafaGovde() {
  const s = sekil().kure(0, 0, -5, KAFA_R + 1, KAFA_R + 1, 12, 0xd8432f, 14, 24).simit(0, 0, 3, KAFA_R - 0.5, 3, 0xfff6e0).torna([[0, 0], [5, 0], [4, 5], [2, 6], [2, 11], [0, 11]], 0xffd23f, 14, 0, KAFA_R - 1, -4); return s.bitir();
}
const pervane = () => sekil().kutu(0, 0, 0, 34, 1.6, 5, 0.8, 0x2b3036).kure(0, 1, 0, 3, 2.4, 3, 0xffd23f, 6, 10).bitir();
const kanat = () => sekil().yuzey(10, 6, (u, w) => { const x = u * 26; const e = 11 * Math.sqrt(1 - u * u * 0.9); return [-x, Math.sin(u * 2.2) * 5, (w - 0.5) * e * 2]; }, 0xffd23f).bitir();
const pelerin = () => sekil().kutu(-7, 0, 0, 15, 1.6, 26, 0.8, 0xd8432f).bitir();
const zincir = () => { const s = sekil(); for (let i = 0; i < 40; i++) { const h = sekil().simit(0, 0, 0, 4.4, 1.3, 0xb9c3cc).bitir(); s.ekle(h, yerlestir(0, i * 9 + 4, 0, 0, i % 2 ? Math.PI / 2 : 0, 0, [0.8, 1.35, 1])); } return s.bitir(); };

/** Sahneyi kurar; 3B yoksa null. */
export function ucusSahne(tuval, yuz) {
  const m = motorKur(tuval); if (!m) return null; const L = lastikModeli(6, 0.7, 18); const doku = yuzDokusu(m, yuz);
  const A = { duvar: m.ag(duvar()), kaucuk: m.ag(L.kaucuk), jant: m.ag(L.jant), motor: m.ag(motor()), zincir: m.ag(zincir()), somun: m.ag(somun(true)), kafa: m.ag(kafaGovde()), yuz: m.ag(diskModeli(0.18)), per: m.ag(pervane()), kanat: m.ag(kanat()), pel: m.ag(pelerin()), top: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 6, 8).bitir()) };
  const yat = yerlestir(0, 0, 0, Math.PI / 2); let yatis = 0; let t = 0; let son = performance.now(); let carpma = 0;
  function ciz(s) {
    const n = performance.now(); const dt = Math.min(0.05, (n - son) / 1000); son = n; t += dt; carpma = s.bitti ? carpma + dt : 0; const l = []; const k = s.yol % BOL; for (let i = -1; i < 3; i++) l.push({ a: A.duvar, m: yerlestir(i * BOL - k, 0, 0), p: 0.25 });
    for (const e of s.engel) {
      const ust = e.orta - e.a / 2; const alt = e.orta + e.a / 2; const R = ENGEL_W / 2; let i = 0;
      for (let y = ZEMIN; y > alt + 1; y -= 22, i++) { const h = Math.min(22, y - alt); const q = carp4(yerlestir(e.x, -y + h / 2, 0, 0, i * 1.7 + e.orta, 0, [R, (h / 22) * 31.4, R]), yat); l.push({ a: A.kaucuk, m: q, p: 0.25 }, { a: A.jant, m: q, r: i % 3 ? 0xd5dadd : 0xffd23f, p: 0.7, k: 0.6 }); }
      l.push({ a: A.motor, m: yerlestir(e.x, -ust, 0, 0, 0.12 * Math.sin(t * 1.3 + e.orta), 0, [88, 74, 88]), p: 0.6, k: 0.15 }); for (const x of [-16, 16]) l.push({ a: A.zincir, m: yerlestir(e.x + x, -ust + 34, 0), p: 0.8, k: 0.8 });
      if (e.somun !== null) l.push({ a: A.somun, m: yerlestir(e.x, -e.somun + Math.sin(t * 4 + e.orta) * 2, 0, 0.2, t * 3, 0, 14), p: 0.9, k: 0.85, i: 0.12 });
    }
    yatis += (Math.max(-0.95, Math.min(0.4, -s.vy / 700)) - yatis) * Math.min(1, dt * 14); const bos = s.basladi ? 0 : Math.sin(t * 2.6) * 6; const G = yerlestir(KAFA_X, -s.y + bos, 0, 0, 0.22, yatis); const cirp = Math.sin(t * (s.vy < 0 ? 38 : 16)) * (s.bitti ? 0.1 : 0.55);
    l.push({ a: A.kafa, m: G, p: 0.75 }, { a: A.yuz, m: carp4(G, yerlestir(0, 0, 9, 0, 0, 0, [KAFA_R - 1, KAFA_R - 1, 20])), d: doku(), p: 0.25, i: 0.1 }, { a: A.per, m: carp4(G, yerlestir(0, KAFA_R + 10, -4, 0, t * (s.bitti ? 2 : 26))), p: 0.6 });
    for (const y of [1, -1]) l.push({ a: A.kanat, m: carp4(G, yerlestir(-9, 2, y * 15 - 4, y * (0.35 + cirp), y * 0.9)), p: 0.4 });
    let P = carp4(G, yerlestir(-13, 6, -12, 0, 0, 0.5)); for (let i = 0; i < 3; i++) { l.push({ a: A.pel, m: P, p: 0.3 }); P = carp4(P, yerlestir(-13, 0, 0, 0, 0, Math.sin(t * 9 - i * 1.1) * 0.35)); }
    if (carpma > 0 && carpma < 0.6) for (let i = 0; i < 9; i++) { const a = i * 0.7; const u = 18 + carpma * 90; l.push({ a: A.top, m: yerlestir(KAFA_X + Math.cos(a) * u, -s.y + Math.sin(a) * u, 14, 0, 0, 0, 7 * (1 - carpma / 0.6)), r: i % 2 ? 0xffd23f : 0xfff6e0, i: 0.8, g: false }); }
    const sars = carpma > 0 && carpma < 0.35 ? Math.sin(carpma * 90) * 9 * (1 - carpma / 0.35) : 0; const goz = [W * 0.62 + Math.sin(t * 0.5) * 10 + sars * 3, -H * 0.42 + sars * 2 + (s.y - H / 2) * -0.08, 560];
    m.ciz({ ...GARAJ_ISIK, pv: pencere([0, W, -H, 0], goz, 60, 1400), goz, golge: { m: [W / 2, -H / 2, -60], r: 400 }, zemin: 0x24444d, sis: [0x2a5560, 0.35, 120, 420], l });
  }
  return { ciz, kapat: m.kapat };
}
