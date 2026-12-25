// Garaj — Teker Düşür'ün 3B sahnesi: ahşap depo sandığı, vinç kancası ve gerçek lastikler.
import { W, H, CIZGI, BIRAKMA_Y, TEKER, sigdir } from './teker.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, lastikModeli, silindirModeli } from '../../uc/sekil.js';
import { yerlestir, pencere, arasi } from '../../uc/matris.js';
import { GARAJ_ISIK } from '../../uc/ortak.js';

const ARKA = -95; const KAUCUK = [0, 0x3d4650, 0x3a3f46, 0xffffff, 0xffffff, 0xffffff, 0xffffff, 0xffffff, 0xffffff, 0xffffff];
function depo() {
  const s = sekil(); for (let i = 0; i < 9; i++) s.kutu(20 + i * 40, -H / 2, ARKA - 5, 38.6, H + 80, 10, 1.5, i % 2 ? 0xd9b07a : 0xcfa56d); for (const y of [CIZGI + 70, H - 70]) s.kutu(W / 2, -y, ARKA + 3, W, 26, 8, 2, 0xb98a50);
  for (const x of [-8, W + 8]) for (let i = 0; i < 6; i++) s.kutu(x, -CIZGI - 38 - i * 68, -30, 16, 65, 150, 2, i % 2 ? 0xc99c62 : 0xbf9159); s.kutu(W / 2, -H - 8, -30, W + 60, 16, 170, 2, 0x9c7440);
  for (let i = 0; i < 9; i++) s.kutu(20 + i * 40, -CIZGI - 44, ARKA + 8, 3, 3, 3, 1, 0x5b4021); s.kutu(W / 2, 4, -20, W + 80, 12, 18, 3, 0x58636d).kutu(W / 2, -8, -20, W + 80, 4, 26, 1, 0x3f4851); return s.bitir();
}
const kanca = () => sekil().kutu(0, 0, 0, 40, 12, 30, 3, 0xffd23f).kutu(0, -8, 0, 22, 7, 20, 2, 0x3a4048).silindir(-13, 3, 12, 5, 4, 0x22252a, 12).silindir(13, 3, 12, 5, 4, 0x22252a, 12).bitir();

/** Sahneyi kurar; 3B yoksa null. renkler: jant renkleri. */
export function tekerSahne(tuval, renkler) {
  const m = motorKur(tuval); if (!m) return null; const M = [3, 4, 5, 6, 7].map((k) => { const L = lastikModeli(k, 0.7, 16); return { kaucuk: m.ag(L.kaucuk), jant: m.ag(L.jant) }; }); const R = renkler.map((r) => parseInt(r.slice(1), 16));
  const A = { depo: m.ag(depo()), kanca: m.ag(kanca()), bilye: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xe3eaee, 18, 26).bitir()), boru: m.ag(silindirModeli()), kure: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 6, 10).bitir()) }; let kx = W / 2; const dogus = new Map(); let son = performance.now();
  function ciz(s, x, elde) {
    const n = performance.now(); const dt = Math.min(0.05, (n - son) / 1000); son = n; const l = [{ a: A.depo, m: yerlestir(0, 0, 0), p: 0.18 }];
    const teker = (k, tx, ty, aci, o = 1) => { const { r } = TEKER[k]; const d = Math.min(r, 34 + r * 0.25); const q = yerlestir(tx, -ty, -d * 0.2, 0, 0, -aci, [r * o, r * o, d * o]); if (!k) { l.push({ a: A.bilye, m: q, p: 1, k: 1 }); return; } const g = M[k % 5]; l.push({ a: g.kaucuk, m: q, r: KAUCUK[k], p: 0.3 }, { a: g.jant, m: q, r: R[k], p: 0.75, k: 0.25 }); };
    for (const t of s.teker) { if (!dogus.has(t.id)) dogus.set(t.id, n); const y = Math.min(1, (n - dogus.get(t.id)) / 220); teker(t.k, t.x, t.y, t.aci, t.yas < 0.05 && t.y < CIZGI ? 1 : 0.7 + 0.3 * Math.sin(y * 2.2) / Math.sin(2.2)); }
    if (dogus.size > 200) dogus.clear(); const hedef = sigdir(s, x); kx += (hedef - kx) * Math.min(1, dt * 24); const { r } = TEKER[s.eldeki]; const tut = elde && s.bekle <= 0; l.push({ a: A.kanca, m: yerlestir(kx, -6, -12), p: 0.6 }); const alt = tut ? -(BIRAKMA_Y - r * 0.45) : -26; if (alt < -12) l.push({ a: A.boru, m: arasi([kx, -10, -12], [kx, alt, -6], 1.8), r: 0x3a4048, p: 0.6, k: 0.6 });
    if (tut) { teker(s.eldeki, hedef, BIRAKMA_Y, 0); for (let y = BIRAKMA_Y + r + 14; y < H - 8; y += 22) l.push({ a: A.kure, m: yerlestir(hedef, -y, -20, 0, 0, 0, 2.4), r: 0xffffff, i: 0.7, g: false }); }
    const kotu = s.tasma > 0.2; const nabiz = kotu ? 0.6 + 0.4 * Math.sin(n / 60) : 0.55; for (let i = 0; i < 12; i++) l.push({ a: A.boru, m: arasi([i * 30 + 6, -CIZGI, 24], [i * 30 + 24, -CIZGI, 24], kotu ? 2.6 : 1.6), r: kotu ? 0xff3226 : 0xd8432f, i: nabiz, g: false });
    for (const p of s.pat) { const o = p.t / 0.35; for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; const d = p.r + p.t * 150; l.push({ a: A.kure, m: yerlestir(p.x + Math.cos(a) * d, -p.y + Math.sin(a) * d, 26, 0, 0, 0, 6 * (1 - o)), r: i % 2 ? 0xffd23f : 0xff8a2a, i: 0.8, g: false }); } }
    const goz = [W / 2 + (kx - W / 2) * 0.12, -H * 0.36, 720]; m.ciz({ ...GARAJ_ISIK, pv: pencere([0, W, -H, 0], goz, 80, 1400), goz, golge: { m: [W / 2, -H / 2, -40], r: 350 }, zemin: 0x8a6a3e, l });
  }
  return { ciz, kapat: m.kapat };
}
