// Garaj — Kapak Maçı'nın 3B sahası: tırtıklı gazoz kapakları, cam misket, direkli kaleler. Zemin resmini kapak-ekran.js verir.
import { EN, BOY, KALE, MISKET, yaricap } from '../masa/kapak.js';
import { motorKur } from '../uc/motor.js';
import { sekil, levhaModeli, diskModeli, silindirModeli } from '../uc/sekil.js';
import { yerlestir, pencere, arasi } from '../uc/matris.js';
import { GARAJ_ISIK } from '../uc/ortak.js';

const DIS = 21; const TAKIM = [0xc9281f, 0x1b56a0];
/** Birim gazoz kapağı: üstü hafif bombeli, eteği tırtıklı, +z'ye bakar. */
export function kapakModeli() {
  return sekil().yuzey(9, DIS * 6, (u, w) => { const a = w * Math.PI * 2; const e = Math.max(0, (u - 0.5) / 0.5); const r = u < 0.5 ? u * 1.62 : 0.81 + Math.sin(e * Math.PI / 2) * 0.13 + e ** 2 * 0.045 * Math.cos(a * DIS); return [r * Math.cos(a), r * Math.sin(a), u < 0.5 ? 0.44 - u * u * 0.08 : 0.42 - 0.42 * e ** 1.6]; }, 0xffffff).bitir();
}
function kenarlar(PAY) {
  const s = sekil(); for (const [y, yon] of [[0, 1], [-BOY, -1]]) {
    for (const [a, b] of [[-20, KALE[0] - 8], [KALE[1] + 8, EN + 20]]) s.kutu((a + b) / 2, y + yon * (PAY / 2 + 3), 8, b - a, PAY, 20, 3, 0xb98547).kutu((a + b) / 2, y + yon * 5.5, 18.5, b - a - 6, 3, 1, 0.4, 0x7d5428);
    for (const x of KALE) for (let i = 0; i < 5; i++) s.ekle(sekil().silindir(0, 0, 0, 5, 6, i % 2 ? 0x1d1b19 : 0xffd23f, 16).bitir(), yerlestir(x, y, i * 6, Math.PI / 2)); for (let i = 0; i < 12; i++) { const w = (KALE[1] - KALE[0]) / 12; s.cubuk([KALE[0] + i * w, y, 29], [KALE[0] + (i + 1) * w, y, 29], 3.2, i % 2 ? 0x1d1b19 : 0xffd23f, 10); }
    for (let i = 0; i <= 9; i++) { const x = KALE[0] + (i / 9) * (KALE[1] - KALE[0]); s.cubuk([x, y, 28], [x, y + yon * PAY, 2], 0.55, 0xe9e4d4, 5); } for (const t of [0.25, 0.5, 0.75, 1]) s.cubuk([KALE[0], y + yon * PAY * t, 28 - 26 * t], [KALE[1], y + yon * PAY * t, 28 - 26 * t], 0.55, 0xe9e4d4, 5);
  }
  return s.bitir();
}
/** Sahneyi kurar; 3B yoksa null. ciz({yer, zemin: tuval, ters, b, bende, nisan, uzak}) */
export function kapakSahne(tuval, { PAY, kapakCiz }) {
  const m = motorKur(tuval); if (!m) return null; const RB = [0x2faa66, 0xf0a51e, 0xdff3e4, 0xdff3e4];
  const A = { levha: m.ag(levhaModeli()), disk: m.ag(diskModeli(0.02)), kapak: m.ag(kapakModeli()), kenar: m.ag(kenarlar(PAY)), boru: m.ag(silindirModeli()), kure: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 8, 12).bitir()), halka: m.ag(sekil().simit(0, 0, 0, 1, 0.07, 0xffffff).bitir()), koni: m.ag(sekil().torna([[0, 0], [1, 0], [0, 1.5]], 0xffffff, 16).bitir()) };
  const cizgi = (n) => sekil().yuzey(20, 28, (u, w) => { const a = u * Math.PI; const b = w * Math.PI * 2; return [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; }, (u, w) => { const k = (((w * 4 + u * 1.6) % 1) + 1) % 1; const c = RB[k < 0.24 ? 0 : k > 0.5 && k < 0.68 ? 1 : n]; return [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255, 0]; }).bitir(); A.misket = m.ag(cizgi(2));
  const yuz = [0, 1, 4, 5].map((i) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.beginPath(); g.arc(64, 64, 63, 0, 7); g.clip(); g.scale(64 / (yaricap(i) - 4.5), 64 / (yaricap(i) - 4.5)); kapakCiz(g, yaricap(i) - 4.5, yaricap(i) - 4.5, i, false); return m.doku(c); }); let zemin = null; let zeminK = null;
  function ciz(d) {
    if (zeminK !== d.zemin) { zeminK = d.zemin; zemin = m.doku(d.zemin, zemin ?? undefined); } const t = d.ters; const yer = ([x, y]) => (t ? [EN - x, y - BOY] : [x, -y]); const orta = BOY / 2; const l = [{ a: A.levha, m: yerlestir(EN / 2, -orta, 0, 0, 0, t ? Math.PI : 0, [EN / 2, orta + PAY, 1]), d: zemin, p: 0.15 }, { a: A.kenar, m: yerlestir(0, 0, 0), p: 0.3 }];
    for (let i = 0; i < MISKET; i++) {
      const [x, y] = yer(d.yer[i]); const r = yaricap(i); const tk = i < 4 ? 0 : 1; const solgun = d.bende && tk !== d.b; l.push({ a: A.kapak, m: yerlestir(x, y, 0.5, 0, 0, 0, r), r: solgun ? [0xa5433c, 0x44688f][tk] : TAKIM[tk], p: 0.85, k: 0.35 }, { a: A.disk, m: yerlestir(x, y, r * 0.44 + 0.4, 0, 0, 0, [(r - 4.5), (r - 4.5), 1]), d: yuz[tk * 2 + (i % 4 ? 1 : 0)], p: 0.7, g: false });
      if (d.bende && !d.nisan && tk === d.b) l.push({ a: A.halka, m: yerlestir(x, y, 2, 0, 0, 0, r + 4), r: 0xffd23f, i: 0.75, g: false });
    }
    const [mx, my] = d.yer[MISKET]; const [bx, by] = yer([mx, my]); l.push({ a: A.misket, m: yerlestir(bx, by, 10, -by / 10, bx / 10, 0, 10), p: 1 });
    if (d.nisan) {
      const { i, dx, dy } = d.nisan; const g = Math.hypot(dx, dy); if (g >= 6) {
        const [x, y] = yer(d.yer[d.b * 4 + i]); const k = t ? -1 : 1; const ux = (k * dx) / g; const uy = (-k * dy) / g; const r = yaricap(i); const u = r + 12 + g * 0.95; const renk = g > 80 ? 0xff5a4a : 0xffd23f; const z = 17; l.push({ a: A.boru, m: arasi([x + ux * (r + 3), y + uy * (r + 3), z], [x + ux * u, y + uy * u, z], 3.6), r: renk, i: 0.35 }, { a: A.koni, m: arasi([x + ux * u, y + uy * u, z], [x + ux * (u + 9), y + uy * (u + 9), z], 9), r: renk, i: 0.35 });
        for (let q = r + 6; q < (g * d.uzak) / 100; q += 9) l.push({ a: A.kure, m: yerlestir(x - ux * q, y - uy * q, 3, 0, 0, 0, 1.7), r: 0xffffff, i: 0.8, g: false });
      }
    }
    const goz = [EN / 2, -BOY * 0.86, 760]; m.ciz({ ...GARAJ_ISIK, gun: [-0.5, 0.55, 1.1], gunR: [1.35, 1.24, 1.08], ust: [0.48, 0.53, 0.62], pv: pencere([0, EN, -BOY - PAY, PAY], goz, 80, 1200), goz, golge: { m: [EN / 2, -orta, 0], r: 330 }, zemin: 0x6f6b61, l });
  }
  return { ciz, kapat: m.kapat };
}
