// Garaj 3B — yılbaşı ağacının altındaki hediye paketleri: her üyenin adı yazılı bir paketi vardır; açılan paketin kapağı uçar, içinden coin saçılır.
import { sekil } from '../uc/sekil.js';
import { yerlestir } from '../uc/matris.js';
import { carp4 } from '../oyunlar/gece/motor.js';
import { birim, huzme, konfeti, kutucuk, sigan } from '../parti/sahne.js';
import { sigdir } from '../parti/figur.js';
import { agacKoy, kar, havaiFisek } from './gun-uc.js';
import { kardanAdam } from './gun-model.js';
import { paraModeli } from './cark-uc.js';

const PI = Math.PI; const ACI = 0.5; const BEN = [0, 0, 2.05]; const BUYUK = 0.92; const KUCUK = 0.56;
/** Paket ve kurdele renkleri. */
const RENK = [[0xd8302f, 0xf6c433], [0x2f7fd6, 0xffffff], [0x2f9e64, 0xf6c433], [0xf4efe2, 0xd8302f], [0x7a45b8, 0xf7c3d2], [0xf2a72b, 0x7a1f1a]];
/** Kapağın açılma anları (saniye). */
const SARSINTI = 0.9; const YAZI = 1.15;
/** Üstü açık kutu, kenarı 1 birim; içi görünür. */
function govdeModeli(r, k) {
  const s = sekil().kutu(0, 0.03, 0, 0.94, 0.06, 0.94, 0.01, r); for (const y of [-1, 1]) { s.kutu(y * 0.45, 0.36, 0, 0.05, 0.72, 0.94, 0.01, r).kutu(0, 0.36, y * 0.45, 0.94, 0.72, 0.05, 0.01, r).kutu(y * 0.479, 0.36, 0, 0.012, 0.72, 0.17, 0.004, k).kutu(0, 0.36, y * 0.479, 0.17, 0.72, 0.012, 0.004, k); } return s.bitir();
}
/** Kapak: tabanı y = 0'da, fiyonklu. */
function kapakModeli(r, k) {
  const s = sekil().kutu(0, 0.09, 0, 1.03, 0.18, 1.03, 0.03, r).kutu(0, 0.095, 0, 0.18, 0.19, 1.05, 0.01, k).kutu(0, 0.095, 0, 1.05, 0.19, 0.18, 0.01, k).kure(0, 0.23, 0, 0.09, 0.08, 0.09, k, 10, 14);
  for (const x of [-1, 1]) s.ekle(sekil().simit(0, 0, 0, 0.17, 0.05, k).bitir(), yerlestir(x * 0.2, 0.3, 0, 0, 0, x * 0.35, [1, 0.72, 1])).kutu(x * 0.13, 0.2, 0.13, 0.1, 0.03, 0.26, 0.01, k); return s.bitir();
}
const zeminModeli = () => sekil().torna([[0, 0], [4.6, 0], [5.4, -0.12], [6.4, -0.5]], [0xf6fbff, 0xf6fbff, 0xdfeaf6], 48).bitir();
const haliModeli = () => sekil().torna([[0, 0.012], [2.5, 0.012], [2.56, 0]], [0xb8322a, 0xb8322a, 0xf6c433], 56).torna([[2.3, 0.02], [2.4, 0.02]], 0xf6c433, 56).bitir();

/** Öteki üyelerin paketlerinin yeri: ağacın önünde yelpaze gibi sıralar; ortası benimki için boş kalır. */
export function paketYerleri(n) {
  const l = []; const sira = [[1.75, 4, 0.95, 0.62], [1.05, 6, 0.42, 0.62], [0.35, 6, 0.62, 0.62], [-0.4, 6, 1.05, 0.6], [-1.15, 6, 1.35, 0.58]];
  for (const [z, adet, ic, ara] of sira) { const m = Math.min(adet, n - l.length); for (let i = 0; i < m; i++) { const y = i % 2 ? 1 : -1; const k = Math.floor(i / 2); l.push({ x: y * (ic + k * ara), z: z - k * 0.12, ry: y * (0.12 + ((i * 7) % 5) * 0.09) }); } }
  for (let i = l.length; i < n; i++) l.push({ ...l[i % 28], y: KUCUK * 0.92 }); return l; // çok kalabalıkta üst üste durur
}
/** d: {paket: [{id, ad, i}] ötekiler, ben: {ad, i} | null, acildi, miktar, buyuk, vakit: açılma vakti geldi mi} */
export const HEDIYE_SAHNE = {
  kare(K, d) {
    const l = []; const dokun = []; const g = d.acildi ? K.gecen('ac', 1) : (K.gecen('ac', 0), -1); const t = K.az && d.acildi ? 99 : g; const acik = t >= SARSINTI; const u = Math.max(0, t - SARSINTI);
    l.push({ a: K.ag('yh:zemin', zeminModeli), m: yerlestir(0, -0.02, 0), p: 0.1 }, { a: K.ag('yh:hali', haliModeli), m: yerlestir(0, 0, 0.35), p: 0.1 }); agacKoy(K, l, [0, 0, -1.35], 3.9); l.push({ a: K.ag('gunkardan', kardanAdam), m: yerlestir(2.15, 0, -1.5, 0, -0.4, K.az ? 0 : Math.sin(K.t * 1.6) * 0.04, 1.05), p: 0.1 });
    const kutu = (i, M, kapak) => { const [r, k] = RENK[i % RENK.length]; const ad = i % RENK.length; l.push({ a: K.ag(`yh:g${ad}`, () => govdeModeli(r, k)), m: M, p: 0.45 }, { a: K.ag(`yh:k${ad}`, () => kapakModeli(r, k)), m: carp4(M, kapak), p: 0.5 }); };
    const kapali = yerlestir(0, 0.7, 0); const yer = paketYerleri(d.paket.length);
    d.paket.forEach((p, n) => { const y = yer[n]; const M = yerlestir(y.x, y.y ?? 0, y.z, 0, y.ry, 0, KUCUK); kutu(p.i, M, kapali); isim(K, l, `yh:a${n}`, p.ad, carp4(M, yerlestir(0, 0.34, 0.5)), 0.44, false); });
    if (d.ben) {
      const salla = t >= 0 && !acik ? Math.sin(t * 46) * 0.09 * (t / SARSINTI) : K.az || t >= 0 ? 0 : Math.sin(K.t * 5) * 0.035 * Math.max(0, Math.sin(K.t * 1.15)) ** 6 * (d.vakit ? 2.4 : 1); const zip = t >= 0 && !acik ? Math.abs(Math.sin(t * 22)) * 0.05 * (t / SARSINTI) : 0;
      const M = yerlestir(BEN[0], zip, BEN[2], 0, -0.32, salla, BUYUK); const v = Math.min(1, u / 0.85); const yay = Math.sin(v * PI); const kapak = !acik ? kapali : yerlestir(1.02 * v, 0.7 * (1 - v) + yay * 1.5 + 0.02, 0.35 * v, -v * PI * 2, v * 0.7, -v * 0.25 + (1 - v) * 0);
      if (!acik && d.vakit) huzme(K, l, BEN, 0.8 + 0.2 * Math.sin(K.t * 2.4), 0xffe08a, 0.86); kutu(d.ben.i, M, kapak); isim(K, l, 'yh:ben', d.ben.ad, carp4(M, yerlestir(0, 0.33, 0.5)), 0.6, true); dokun.push({ id: 'ben', p: [BEN[0], 0.5, BEN[2]], w: 0.7, h: 0.8, ust: true });
      if (acik) {
        const para = K.ag('yh:para', paraModeli); huzme(K, l, [BEN[0], 0.2, BEN[2]], 0.9, d.buyuk ? 0xffc531 : 0xffe9a8, 0.62);
        for (let i = 0; i < 12; i++) { const a = i * 2.4; const r = 0.09 + (i % 4) * 0.075; l.push({ a: para, m: carp4(M, yerlestir(Math.cos(a) * r, 0.5 + (i % 5) * 0.045, Math.sin(a) * r, 1.1 + (i % 3) * 0.3, a, 0.2, 1.25)), p: 0.9, k: 0.45 }); }
        const adet = d.buyuk ? 54 : 16 + Math.round(d.miktar / 400); if (u < 2.6 && !K.az) for (let i = 0; i < adet; i++) { const s = u - i * 0.012; if (s < 0) continue; const a = i * 2.399; const h = 0.5 + ((i * 7) % 11) / 10; const y0 = 0.7 + (3.1 + ((i * 5) % 9) / 5) * s - 3.1 * s * s; const y = y0 < 0.05 ? 0.05 : y0; l.push({ a: para, m: yerlestir(BEN[0] + Math.cos(a) * h * Math.min(s, 1.5), y, BEN[2] + Math.sin(a) * h * 0.6 * Math.min(s, 1.5), s * (3 + i % 4), s * (2 + i % 5), 0, 1.15 * Math.min(1, (2.6 - u) * 3)), p: 0.9, k: 0.45 }); }
        const w = Math.min(1, Math.max(0, t - YAZI) / 0.5); if (w > 0) { const o = K.az ? 1 : 1 - (1 - w) ** 3 * Math.cos(w * 9); const y = 1.5 + 0.35 * o + (K.az ? 0 : Math.sin(K.t * 1.7) * 0.03); const e = `+${d.miktar.toLocaleString('tr-TR')}`; l.push({ a: birim.levha(K), m: yerlestir(BEN[0], y, BEN[2] + 0.25, -0.2, 0, 0, [1.12 * o, 0.475 * o, 1]), d: K.yazi('yh:miktar', e, 760, 322, (c, en, boy) => { kutucuk(c, 6, 6, en - 12, boy - 12, 60, '#14161bdd'); c.fillStyle = '#ffe27a'; sigan(c, e, en / 2, 126, en - 80, 200, 176, { enAz: 60 }); c.fillStyle = '#ffffff'; sigan(c, 'COIN', en / 2, 254, en - 40, 80, 68); }), dm: 2, i: 0.85, g: false, p: 0 }); }
        if (d.buyuk) { konfeti(K, l, u, [0, 1.6, 1.4], 2.2, 60); havaiFisek(K, l, [0, 3.7, -0.9], 4.6, 2.2, 1); }
      }
    }
    kar(K, l, [0, 2.6, 0.6], 6, 5.6, 3, 46, 0.03);
    const yakin = K.y('yh:yakin', d.acildi && t < 90 ? 1 : 0, 2.2, 0); const W = 2.35 - 0.6 * yakin; const uz = sigdir(W, 2.25 - 0.65 * yakin, ACI, K.oran); const e = 0.36; const orta = [0, 1.5 - 0.35 * yakin, 0.6 + 0.8 * yakin];
    return { goz: [0, orta[1] + Math.sin(e) * uz, orta[2] + Math.cos(e) * uz], hedef: orta, aci: ACI, sal: 0.05, gun: [-0.4, 0.95, 0.8], gunR: [1.35, 1.24, 1.12], ust: [0.4, 0.5, 0.75], alt: [0.3, 0.3, 0.42], zemin: 0x132a5e, golge: { m: [0, 1, 0.6], r: 4.6 }, l, dokun };
  },
};
/** Paketin önündeki ad kartı. */
function isim(K, l, slot, ad, M, en, vurgu) {
  l.push({ a: birim.levha(K), m: carp4(M, yerlestir(0, 0, 0.012, 0, 0, 0, [en / (vurgu ? 1.35 : 1.05), en / (vurgu ? 3.6 : 2.8), 1])), d: K.yazi(slot, ad, 320, 120, (g, w, h) => { kutucuk(g, 4, 4, w - 8, h - 8, 26, vurgu ? '#ffd23f' : '#fffaf0'); g.fillStyle = '#1c1a17'; sigan(g, ad, w / 2, h / 2 + 2, w - 34, h - 24, 76, { enAz: 30 }); }), dm: 2, i: 0.35, g: false, p: 0.1 });
}
