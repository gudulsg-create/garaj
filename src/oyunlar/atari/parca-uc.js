// Garaj — Parça Birleştir'in 3B sahnesi: metal tezgâhta kayan karoların üstünde parça modelleri.
import { PARCALAR, HEDEF } from './parca.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, levhaModeli } from '../../uc/sekil.js';
import { yerlestir } from '../../uc/matris.js';
import { carp4, perspektif, bakis } from '../gece/motor.js';
import { GARAJ_ISIK, yaziDokusu } from '../../uc/ortak.js';
import { PARCA_MODEL } from '../../uc/parcalar.js';

const KARO = [0xf3ecda, 0xcfe4dc, 0xf6d183, 0xf4ab84, 0x86cbb8, 0x93b5e4, 0x3f5e8c, 0x6f4f93, 0x24686b, 0x2b3440, 0xffd23f]; const YAZI = ['#4a412c', '#1f443b', '#5b3d05', '#5f230b', '#0b3a2f', '#12305e', '#fff', '#fff', '#fff', '#ffd23f', '#191919'];
const yer = (y) => [(y % 4) - 1.5, Math.floor(y / 4) - 1.5]; const SURE = 120;
function tezgah() { const s = sekil().kutu(0, -0.2, 0, 4.5, 0.36, 4.5, 0.14, 0x46555d); for (let i = 0; i < 16; i++) { const [x, z] = yer(i); s.kutu(x, -0.02, z, 0.94, 0.05, 0.94, 0.02, 0x34424a); } for (const x of [-2.14, 2.14]) for (const z of [-2.14, 2.14]) s.silindir(x, -0.03, z, 0.06, 0.05, 0xc9d2d8, 6); return s.bitir(); }

/** Sahneyi kurar; 3B yoksa null. guncelle(taşlar, gidenler, yeniler) her hamlede çağrılır. */
export function parcaSahne(tuval) {
  const m = motorKur(tuval); if (!m) return null; const A = { tezgah: m.ag(tezgah()), karo: m.ag(sekil().kutu(0, 0.07, 0, 0.92, 0.14, 0.92, 0.06, 0xffffff).bitir()), yazi: m.ag(levhaModeli()) }; const model = PARCA_MODEL.map((f) => m.ag(f())); const yazi = yaziDokusu(m, PARCALAR, { renk: (i) => YAZI[i], punto: 50 });
  const t = new Map(); let no = 0; let bitis = 0; const goz = [0, 8.3, 3.5]; const pv = carp4(perspektif(0.535, 1, 0.5, 40), bakis(goz, [0, 0, -0.02]));
  const guncelle = (taslar, giden = [], yeni = []) => {
    const n = performance.now(); const l = new Set(); const koy = (x, son) => { const e = t.get(x.id); const [hx, hz] = yer(x.yer); l.add(x.id); if (!e) { t.set(x.id, { k: x.k, x: hx, z: hz, bx: hx, bz: hz, hx, hz, bas: n, dogus: n + (yeni.includes(x.id) ? SURE * 0.7 : SURE * 0.6), pat: yeni.includes(x.id) }); return; } const [sx, sz] = konum(e, n); Object.assign(e, { bx: sx, bz: sz, hx, hz, bas: n, son }); };
    for (const x of giden) if (t.has(x.id)) koy(x, n + SURE); for (const x of taslar) koy(x); for (const id of t.keys()) if (!l.has(id)) t.delete(id); uyan(700);
  };
  const konum = (e, n) => { const o = Math.min(1, (n - e.bas) / SURE); const y = 1 - (1 - o) ** 3; return [e.bx + (e.hx - e.bx) * y, e.bz + (e.hz - e.bz) * y]; };
  const ciz = () => {
    const n = performance.now(); const l = [{ a: A.tezgah, m: yerlestir(0, 0, 0), p: 0.55, k: 0.35 }];
    for (const [id, e] of t) {
      if (e.son && n >= e.son) { t.delete(id); continue; } if (e.dogus && n < e.dogus) continue; const o = e.dogus ? Math.min(1, (n - e.dogus) / 220) : 1; const b = e.pat ? 1 + 0.16 * Math.sin(o * Math.PI) : 1 - (1 - o) ** 3; const zip = e.pat ? Math.sin(o * Math.PI) * 0.35 : 0; const [x, z] = konum(e, n); const i = Math.min(e.k, HEDEF) - 1;
      const q = yerlestir(x, zip * 0.4 + 0.005, z, 0, 0, 0, b); l.push({ a: A.karo, m: q, r: KARO[i], p: 0.45 }, { a: model[i], m: carp4(q, yerlestir(0, 0.15 + zip, -0.04, -0.24, e.pat ? (1 - o) * 3 : 0, 0, 0.66)), p: 0.7, k: i === 9 || i === 10 ? 0 : 0.25 }, { a: A.yazi, m: carp4(q, yerlestir(0, 0.146, 0.3, -Math.PI / 2, 0, 0, [0.42, 0.105, 1])), d: yazi.doku, dk: yazi.bolge(i), dm: 2, p: 0, i: 0.62 });
    }
    m.ciz({ ...GARAJ_ISIK, gun: [-0.5, 1, 0.35], pv, goz, golge: { m: [0, 0, 0], r: 3.6 }, zemin: 0x3b4a50, l });
  };
  const kare = () => { no = 0; ciz(); if (performance.now() < bitis) no = requestAnimationFrame(kare); }; const uyan = (ms) => { bitis = Math.max(bitis, performance.now() + ms); no ||= requestAnimationFrame(kare); };
  const go = new ResizeObserver(() => uyan(200)); go.observe(tuval); document.fonts?.ready?.then(() => uyan(200)); const geri = () => uyan(300); tuval.addEventListener('webglcontextrestored', geri);
  return { guncelle, kapat: () => { cancelAnimationFrame(no); no = -1; go.disconnect(); m.kapat(); } };
}
