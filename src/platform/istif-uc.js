// Garaj — İstif'in 3B kamyon kasası: lastik, akü, bidon, koli ve vinç yükleri. Oyunun hesabı istif-ekran.js'te.
import { EN, BOY } from '../masa/istif.js';
import { motorKur } from '../uc/motor.js';
import { sekil, lastikModeli } from '../uc/sekil.js';
import { yerlestir, pencere } from '../uc/matris.js';
import { GARAJ_ISIK } from '../uc/ortak.js';

const SIMSEK = [[0.05, 0.2], [-0.16, -0.07], [-0.02, -0.07], [-0.07, -0.26], [0.16, 0.05], [0.02, 0.05]];
/** Bir kutuluk yükler: x, y ve z'de −0,5 ile 0,5 arası, önü +z. */
export function yukModelleri() {
  const L = lastikModeli(5, 0.86, 0); const T = yerlestir(0, 0, 0, 0, 0, 0, [0.485, 0.485, 0.5]);
  const lastik = sekil().ekle(L.kaucuk, T).ekle(L.jant, T, 0xd8d2c0).bitir();
  const aku = sekil().kutu(0, -0.05, 0, 0.94, 0.86, 0.92, 0.05, 0x2f6db5).kutu(0, 0.31, 0, 0.97, 0.12, 0.95, 0.04, 0x204f88).silindir(-0.26, 0.36, 0.1, 0.09, 0.13, 0xe2574c, 14, 0.02).silindir(0.26, 0.36, 0.1, 0.09, 0.13, 0x1d2126, 14, 0.02).kutu(0, -0.1, 0.46, 0.72, 0.58, 0.04, 0.02, 0xcfe3f5).levha(SIMSEK.map(([x, y]) => [x * 1.25, y * 1.15 - 0.08]), 0.49, 0.03, 0xf3b71c).bitir();
  const bidon = sekil().levha([[-0.44, -0.48], [0.44, -0.48], [0.44, 0.38], [0.38, 0.44], [-0.1, 0.44], [-0.44, 0.16]], 0, 0.84, 0xc9332a).levha([[-0.36, -0.4], [0.36, -0.4], [0.36, 0.28], [-0.1, 0.28], [-0.36, 0.08]], 0.43, 0.03, 0xe0554a).cubuk([-0.26, -0.3, 0.45], [0.28, 0.16, 0.45], 0.04, 0x8d1a14).cubuk([0.28, -0.3, 0.45], [-0.26, 0.1, 0.45], 0.04, 0x8d1a14).cubuk([0, 0.47, 0], [0.32, 0.47, 0], 0.045, 0x8d1a14).ekle(sekil().silindir(0, 0, 0, 0.1, 0.12, 0x1d2126, 14, 0.02).bitir(), yerlestir(-0.27, 0.28, 0, 0, 0, 0.78)).bitir();
  const koli = sekil().kutu(0, 0, 0, 0.96, 0.96, 0.94, 0.025, 0xd99a4a).kutu(0, 0, 0, 0.2, 0.975, 0.955, 0.01, 0xf6e3b4).kutu(0, 0.2, 0.47, 0.96, 0.018, 0.012, 0, 0x9c6420).kutu(0.29, -0.3, 0.475, 0.2, 0.14, 0.012, 0, 0x9c6420).bitir();
  const vinc = sekil().kutu(0, 0, -0.06, 0.94, 0.94, 0.8, 0.08, 0xffd23f).kutu(0, 0.33, 0.36, 0.13, 0.26, 0.1, 0.03, 0x22252a).kure(0, 0.18, 0.37, 0.12, 0.12, 0.08, 0x22252a, 8, 12).bitir(); const kanca = sekil(); for (let i = 0; i < 12; i++) { const a = 0.6 - (i / 12) * 3.8; const b = 0.6 - ((i + 1) / 12) * 3.8; const p = (q) => [Math.cos(q) * 0.22, Math.sin(q) * 0.22 - 0.1, 0.38]; kanca.cubuk(p(a), p(b), 0.07, 0x22252a, 8).kure(...p(b), 0.07, 0.07, 0.07, 0x22252a, 5, 8); }
  return [lastik, aku, bidon, koli, sekil().ekle(vinc, yerlestir(0, 0, 0)).ekle(kanca.bitir(), yerlestir(0, 0, 0)).bitir()];
}
const PARLAK = [0.35, 0.7, 0.6, 0.15, 0.6];
/** Yan panel ve liste için yüklerin 3B resimleri: yan yana 5 kare. 3B yoksa null. */
export function yukResimleri(b = 120) {
  const t = document.createElement('canvas'); const m = motorKur(t, [b * 5, b]); if (!m) return null; const A = yukModelleri().map((v) => m.ag(v)); const goz = [2.9, 1.2, 9];
  m.ciz({ ...GARAJ_ISIK, pv: pencere([0, 5, -0.5, 0.5], goz, 1, 20), goz, golge: { m: [2.5, 0, 0], r: 3.4 }, zemin: 0x4a4436, l: A.map((a, i) => ({ a, m: yerlestir(i + 0.5, 0, 0, 0.12, -0.2, 0, 0.84), p: PARLAK[i] })) }); const c = document.createElement('canvas'); c.width = b * 5; c.height = b; c.getContext('2d').drawImage(t, 0, 0); m.kapat(); return c;
}
function kasa(H, UST) {
  const s = sekil(); const W = EN * H; const B = BOY * H; for (let i = 0; i < EN; i++) s.kutu((i + 0.5) * H, -B / 2, -H - 5, H - 1.4, B, 8, 1.5, i % 2 ? 0x8a6238 : 0x7c5730); for (const y of [0.12, 0.5, 0.88]) s.kutu(W / 2, -B * y, -H - 0.5, W, 9, 4, 1.5, 0x4b5560);
  for (const x of [-6, W + 6]) s.kutu(x, -B / 2, -H / 2, 12, B, H + 16, 2, 0xb3261e); s.kutu(W / 2, -B - 6, -H / 2, W + 40, 12, H + 20, 2, 0x3a4048); for (let i = -1; i < EN * 2; i++) s.kutu(i * 20 + 12, 3, -H - 4, 20, 7, 12, 0.5, i % 2 ? 0x1d1b19 : 0xffd23f);
  s.kutu(W / 2, UST * H / 2 + 7, -H - 60, W * 2, UST * H, 4, 0, 0x9fc4dc); return s.bitir();
}
/** Sahneyi kurar; 3B yoksa null. ciz({kasa, gider: Set, oran, p, golge}) */
export function istifSahne(tuval, H, UST) {
  const m = motorKur(tuval); if (!m) return null; const A = yukModelleri().map((v) => m.ag(v)); const K = m.ag(kasa(H, UST)); const kutu = m.ag(sekil().kutu(0, 0, 0, 1, 1, 1, 0.06, 0xffffff).bitir()); const W = EN * H;
  function ciz({ kasa: k, gider, oran, p, h, t }) {
    const l = [{ a: K, m: yerlestir(0, 0, 0), p: 0.25 }]; const koy = (i, x, y, ek = {}, o = 1, z = -H / 2, d = 0) => l.push({ a: A[i], m: yerlestir((x + 0.5) * H, -(y + 0.5) * H, z, 0, d, 0, H * o), p: PARLAK[i], ...ek });
    k.forEach((s, x) => s.forEach((i, y) => { if (i == null) return; const g = gider.has(x * 99 + y); if (!g) { koy(i, x, BOY - 1 - y); return; } const q = Math.max(0, (oran - 0.3) / 0.7); koy(i, x, BOY - 1 - y, { i: 0.35 * Math.sin(Math.min(1, oran / 0.3) * 1.57) }, 1 - q, -H / 2 + q * 130, q * 3); }));
    if (p) { for (const [a, b] of p.l) { if (h != null) l.push({ a: kutu, m: yerlestir((p.x + a + 0.5) * H, -(h + b + 0.5) * H, -H / 2, 0, 0, 0, H * 0.94), r: 0xffd23f, s: 0.2 + 0.07 * Math.sin(t / 160), i: 0.6, p: 0 }); koy(p.y.m, p.x + a, p.s + b); } }
    const goz = [W * 0.5, -BOY * H * 0.42, 640]; m.ciz({ ...GARAJ_ISIK, pv: pencere([0, W, -BOY * H, UST * H], goz, 60, 1100), goz, golge: { m: [W / 2, -BOY * H / 2 + UST * H / 2, -20], r: 320 }, zemin: 0x9fc4dc, l });
  }
  return { ciz, kapat: m.kapat };
}
