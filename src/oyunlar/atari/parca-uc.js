// Garaj — Garajı Döşe'nin 3B sahnesi: önde kayan karolar, arkada döşendikçe dolan garaj.
import { PARCALAR, HEDEF } from './parca.js';
import { motorKur } from '../../uc/motor.js';
import { sekil, levhaModeli } from '../../uc/sekil.js';
import { yerlestir } from '../../uc/matris.js';
import { carp4, perspektif, bakis } from '../gece/motor.js';
import { GARAJ_ISIK, yaziDokusu } from '../../uc/ortak.js';
import { DOSEME_MODEL } from '../../uc/garaj-esya.js';

const PI = Math.PI; const KARO = [0xf6f0e2, 0xf8dcc0, 0xcfe6df, 0xf7d488, 0xf2ad84, 0x93b5e4, 0xf7e6b0, 0x7a4f9e, 0x245f63, 0x8f3b30, 0xffd23f]; const YAZI = ['#4a412c', '#6b2e10', '#1f443b', '#5b3d05', '#5f230b', '#12305e', '#5b4405', '#fff', '#fff', '#fff', '#191919'];
const yer = (y) => [(y % 4) - 1.5, Math.floor(y / 4) - 1.5]; const SURE = 130;
/** Odadaki yerleri: [x, y, z, dönüş, büyüklük] — küçükler sehpada, büyükler yerde. */
const ODA = [[-0.62, 0.42, -2.98, 0.4, 0.5], [-0.12, 0.42, -2.9, 0, 0.5], [0.42, 0.42, -3.0, 0, 0.55], [0.8, 0.42, -2.9, 0.5, 0.42], [2.0, 0.0, -2.95, -0.5, 1.0], [2.32, 0, -4.2, -0.3, 1.5], [-1.72, 0, -4.2, 0, 2.05], [-1.95, 0, -3.1, 0.3, 1.15], [1.75, 0, -4.05, -0.45, 1.45], [0, 0, -4.05, 0, 2.35], null];
function tahta() {
  const s = sekil().kutu(0, -0.17, 0, 4.56, 0.3, 4.56, 0.12, 0x9a5c30).kutu(0, -0.03, 0, 4.24, 0.06, 4.24, 0.02, 0x7a431f); for (let i = 0; i < 16; i++) { const [x, z] = yer(i); s.kutu(x, 0, z, 0.95, 0.04, 0.95, 0.02, (i + (i >> 2)) % 2 ? 0xc08a58 : 0xb57f4d); }
  return s.bitir();
}
function oda() {
  const s = sekil().kutu(0, -0.45, -1, 16, 0.3, 14, 0, 0x9a8a78).kutu(0, 2.6, -5.1, 16, 6, 0.3, 0, 0x5d8b88).kutu(0, 0.35, -4.92, 16, 1.2, 0.08, 0, 0xb87a48).kutu(0, 0.98, -4.88, 16, 0.08, 0.14, 0.02, 0x8a5230);
  s.ekle(sekil().torna([[1, 0], [0.98, 0.03], [0.86, 0.03], [0.8, 0.031], [0.3, 0.031], [0, 0.031]], [0xb5482f, 0xfff3d6, 0xb5482f, 0xd9643f, 0xf4b52a], 48).bitir(), yerlestir(0, -0.3, -3.3, 0, 0, 0, [2.6, 1, 1.25])).kutu(0, 0.36, -2.95, 2.1, 0.1, 0.66, 0.04, 0x9a5a2a); for (const x of [-0.92, 0.92]) for (const z of [-3.18, -2.72]) s.kutu(x, 0.02, z, 0.09, 0.62, 0.09, 0.02, 0x7a431f);
  for (const [x, y, w, h, c] of [[-2.6, 2.1, 0.7, 0.9, 0x245366], [2.7, 2.2, 0.8, 0.62, 0x6b3f7a]]) s.kutu(x, y, -4.92, w + 0.12, h + 0.12, 0.08, 0.02, 0x472816).kutu(x, y, -4.87, w, h, 0.02, 0, 0xfff3d6).kutu(x, y, -4.85, w * 0.8, h * 0.8, 0.02, 0, c).kure(x + 0.08, y + 0.08, -4.84, 0.14, 0.14, 0.02, 0xffab46, 6, 12);
  s.kutu(0, 2.0, -4.9, 2.3, 1.0, 0.1, 0.03, 0x17161c).kutu(0, 2.0, -4.84, 2.14, 0.86, 0.02, 0, [0.16, 0.55, 0.34, 0.45]).kutu(0, 2.0, -4.82, 0.02, 0.86, 0.01, 0, [1, 1, 1, 0.5]); return s.bitir();
}

/** Sahneyi kurar; 3B yoksa null. guncelle(taşlar, gidenler, yeniler, enUst) her hamlede çağrılır. */
export function parcaSahne(tuval) {
  const m = motorKur(tuval); if (!m) return null; const A = { tahta: m.ag(tahta()), oda: m.ag(oda()), karo: m.ag(sekil().kutu(0, 0.07, 0, 0.92, 0.14, 0.92, 0.06, 0xffffff).bitir()), yazi: m.ag(levhaModeli()), kure: m.ag(sekil().kure(0, 0, 0, 1, 1, 1, 0xffffff, 6, 9).bitir()) }; const model = DOSEME_MODEL.map((f) => m.ag(f())); const yazi = yaziDokusu(m, PARCALAR, { renk: (i) => YAZI[i], punto: 50 });
  const t = new Map(); let no = 0; let bitis = 0; let ust = 0; let ustAn = 0; const goz = [0, 13.2, 11.6]; const bak = [0, 0.35, -1.05];
  const guncelle = (taslar, giden = [], yeni = [], enUst = 0) => {
    const n = performance.now(); if (enUst !== ust) { ustAn = enUst > ust && ust ? n + 180 : 0; ust = enUst; uyan(1400); }
    const l = new Set(); const koy = (x, son) => { const e = t.get(x.id); const [hx, hz] = yer(x.yer); l.add(x.id); if (!e) { const p = yeni.includes(x.id); t.set(x.id, { k: x.k, x: hx, z: hz, bx: hx, bz: hz, hx, hz, bas: n, dogus: n + SURE * (p ? 0.75 : 0.9), pat: p }); return; } const [sx, sz] = konum(e, n); Object.assign(e, { bx: sx, bz: sz, hx, hz, bas: n, son }); };
    for (const x of giden) if (t.has(x.id)) koy(x, n + SURE); for (const x of taslar) koy(x); for (const id of t.keys()) if (!l.has(id)) t.delete(id); uyan(900);
  };
  // Kayan karo hızlanıp durur; dururken eşya eylemsizlikle öne eğilir, sönümlü salınır
  const konum = (e, n) => { const o = Math.min(1, (n - e.bas) / SURE); const y = 1 - (1 - o) ** 2.4; return [e.bx + (e.hx - e.bx) * y, e.bz + (e.hz - e.bz) * y]; };
  const salinim = (e, n) => { const u = (n - e.bas) / 1000 - SURE / 1000; if (u < 0) return -Math.min(1, (n - e.bas) / 90) * 0.2; return u > 0.8 ? 0 : 0.34 * Math.exp(-u * 7) * Math.sin(u * 26 + 0.5); };
  const ciz = () => {
    const n = performance.now(); const l = [{ a: A.oda, m: yerlestir(0, 0, 0), p: 0.15 }, { a: A.tahta, m: yerlestir(0, 0, 0), p: 0.4 }];
    ODA.forEach((o, i) => { if (!o) return; const var_ = i < ust; const y = i === ust - 1 && ustAn ? Math.max(0, Math.min(1, (n - ustAn) / 520)) : 1; const b = var_ ? (y < 1 ? 1 - Math.exp(-y * 6) * Math.cos(y * 15) : 1) : 1; const M = yerlestir(o[0], o[1] - (i > 4 ? 0.28 : i === 4 ? 0.28 : 0), o[2], 0, o[3], 0, o[4] * Math.max(0.01, b)); if (var_) l.push({ a: model[i], m: M, p: 0.4 }); else if (i > 4) l.push({ a: model[i], m: M, r: 0xffffff, s: 0.13, g: false }); });
    const isik = ust >= HEDEF ? 1 : 0.35 + 0.05 * ust; for (let i = 0; i < 19; i++) { const u = i / 18; l.push({ a: A.kure, m: yerlestir((u - 0.5) * 8, 2.95 - Math.abs(Math.sin(u * PI * 3)) * 0.32, -4.6, 0, 0, 0, 0.07), r: [0xffd98a, 0xff9d7a, 0xa9e0c0][i % 3], i: isik, g: false }); }
    for (const [id, e] of t) {
      if (e.son && n >= e.son) { t.delete(id); continue; } if (e.dogus && n < e.dogus) continue; const o = e.dogus ? Math.min(1, (n - e.dogus) / (e.pat ? 340 : 220)) : 1; const b = e.pat ? 1 + 0.2 * Math.sin(o * PI) * (1 - o * 0.5) : 1 - (1 - o) ** 3; const zip = e.pat ? Math.max(0, 4 * o * (1 - o)) * 0.42 : 0; const [x, z] = konum(e, n); const i = Math.min(e.k, HEDEF) - 1; const dx = Math.sign(e.hx - e.bx); const dz = Math.sign(e.hz - e.bz); const sal = dx || dz ? salinim(e, n) : 0;
      const q = yerlestir(x, zip * 0.35 + 0.02, z, 0, 0, 0, b); l.push({ a: A.karo, m: q, r: KARO[i], p: 0.45 }, { a: model[i], m: carp4(q, yerlestir(0, 0.14 + zip, -0.1, dz * sal, (e.pat ? (1 - o) ** 2 * 4 : 0) + (i === 8 || i === 9 || i === 10 ? 0.25 : -0.3), -dx * sal, 0.74)), p: 0.5 }, { a: A.yazi, m: carp4(q, yerlestir(0, 0.146, 0.33, -PI / 2, 0, 0, [0.43, 0.108, 1])), d: yazi.doku, dk: yazi.bolge(i), dm: 2, p: 0, i: 0.62 });
      if (e.pat && o < 1) for (let j = 0; j < 9; j++) { const a = (j / 9) * 2 * PI; const r = 0.3 + (1 - (1 - o) ** 2) * 0.55; l.push({ a: A.kure, m: yerlestir(x + Math.cos(a) * r, 0.25 + Math.sin(o * PI) * 0.35, z + Math.sin(a) * r, 0, 0, 0, 0.055 * (1 - o)), r: j % 2 ? 0xffd23f : 0xfff6e0, i: 0.9, g: false }); }
    }
    const en = tuval.clientWidth / Math.max(1, tuval.clientHeight); m.ciz({ ...GARAJ_ISIK, gun: [-0.5, 1, 0.5], gunR: [1.7, 1.5, 1.25], pv: carp4(perspektif(0.405, en, 2, 60), bakis(goz, bak)), goz, golge: { m: [0, 0, -1.2], r: 5 }, zemin: 0x3c5a58, l });
  };
  const kare = () => { no = 0; ciz(); if (performance.now() < bitis) no = requestAnimationFrame(kare); }; const uyan = (ms) => { bitis = Math.max(bitis, performance.now() + ms); if (no !== -1) no ||= requestAnimationFrame(kare); };
  const go = new ResizeObserver(() => uyan(200)); go.observe(tuval); document.fonts?.ready?.then(() => uyan(200)); const geri = () => uyan(300); tuval.addEventListener('webglcontextrestored', geri);
  return { guncelle, kapat: () => { cancelAnimationFrame(no); no = -1; go.disconnect(); m.kapat(); } };
}
