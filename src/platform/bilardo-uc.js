// Garaj — bilardonun 3B sahnesi: çuhalı masa, ahşap kenar, delikler, numaralı toplar, ıstaka, lamba ve garajın eşyaları.
import { EN, BOY, R, DELIK, KOSE, ORTA, CENE } from '../masa/bilardo-fizik.js';
import { motorKur } from '../uc/motor.js';
import { sekil, sakli, levhaModeli, silindirModeli } from '../uc/sekil.js';
import { yerlestir, arasi } from '../uc/matris.js';
import { salonParcasi, sarkit, puf, koltukAgi } from '../uc/garaj-esya.js';
import { BANT, KENAR, YUK, masaKamera, istakaKamera, don3, yuvarlan } from './bilardo-kamera.js';
import { CUHA_PAY, cizgiDokusu, topDokusu } from './bilardo-doku.js';
import { GOLGE_YARI, LAMBA, LAMBALAR, YUZEY, ZEMIN_Y as YER, bilardoIsik } from './bilardo-isik.js';

const PI = Math.PI; const yz = (r, ad) => [(r >> 16 & 255) / 255, (r >> 8 & 255) / 255, (r & 255) / 255, YUZEY[ad]]; const AHSAP = yz(0x6b3216, 'ceviz'); const PIRINC = yz(0xe0ab4c, 'pirinc'); const DERI = yz(0x2a1a12, 'delik'); const SEDEF = [0.98, 0.95, 0.86, 0]; const KARA = yz(0x1a1210, 'istaka');
/** Ağın bütün köşelerine yüzey numarası yazar. */
const yuzeyli = (veri, ad) => { const v = veri.slice(); for (let i = 9; i < v.length; i += 10) v[i] = YUZEY[ad]; return v; };
const D = BANT + KENAR; const X = EN / 2; const Z = BOY / 2;
export const ISTAKA = 145;
/** Masa yerindeki dışbükey çokgeni [[x, y]…] alttan üste kalınlaştırır. */
const plan = (s, l, alt, ust, c) => { const k = l.map(([x, y]) => [x - X, Z - y]); let a = 0; k.forEach((p, i) => { const q = k[(i + 1) % k.length]; a += p[0] * q[1] - q[0] * p[1]; }); return s.levha(a < 0 ? k.reverse() : k, (alt + ust) / 2, ust - alt, c); };
const aynala = (l, sx, sy) => l.map(([x, y]) => [sx < 0 ? EN - x : x, sy < 0 ? BOY - y : y]);
/** Bantlar: uçları fizikteki gibi yuvarlak; delikli masada deliklerde kesilir. */
const bantlar = sakli((delikli, renk) => {
  const s = sekil(); const H = 3.7; const yay = (cx, cy, a, b) => Array.from({ length: 5 }, (_, i) => { const t = a + ((b - a) * i) / 4; return [cx + CENE * Math.cos(t), cy + CENE * Math.sin(t)]; });
  if (!delikli) { for (const k of [1, -1]) { plan(s, aynala([[0, 0], [0, BOY], [-BANT, BOY + BANT], [-BANT, -BANT]], k, 1), 0, H, renk); plan(s, aynala([[0, 0], [EN, 0], [EN + BANT, -BANT], [-BANT, -BANT]], 1, k), 0, H, renk); } return s.bitir(); }
  for (const sx of [1, -1]) for (const sy of [1, -1]) plan(s, aynala([...yay(-CENE, KOSE, -PI / 2, 0), ...yay(-CENE, Z - ORTA, 0, PI / 2), [-BANT, Z - ORTA + 2.2], [-BANT, KOSE - 4.6]], sx, sy), 0, H, renk);
  for (const sy of [1, -1]) plan(s, aynala([...yay(KOSE, -CENE, PI, PI / 2), ...yay(EN - KOSE, -CENE, PI / 2, 0), [EN - KOSE + 4.6, -BANT], [KOSE - 4.6, -BANT]], 1, sy), 0, H, renk); return s.bitir();
});
/** Ahşap kenar, delik halkaları, işaretler, gövde ve ayaklar. */
const kasa = sakli((delikli) => {
  const s = sekil(); const P = (l, a, b, c) => plan(s, l, a, b, c); const B = BANT; const uc = delikli ? 3.5 : -B; const ara = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  if (!delikli) for (const k of [1, -1]) { P(aynala([[-D, -D], [-B, -B], [-B, BOY + B], [-D, BOY + D]], k, 1), -3, YUK, AHSAP); P(aynala([[-D, -D], [EN + D, -D], [EN + B, -B], [-B, -B]], 1, k), -3, YUK, AHSAP); }
  else {
    for (const k of [1, -1]) { for (const m of [1, -1]) P(aynala([[-D, uc], [-B, uc], [-B, Z - 5.5], [-D, Z - 5.5]], k, m), -3, YUK, AHSAP); P(aynala([[uc, -D], [EN - uc, -D], [EN - uc, -B], [uc, -B]], 1, k), -3, YUK, AHSAP); }
    // köşe ve orta delikler: ahşap, deliğin çevresinden dolanır; içi deri kaplıdır
    const r = 6.3; const [cx, cy] = DELIK[0]; const t0 = Math.acos((uc - cx) / r); const n = 14; const w = 5; const ic = (q) => ara(-t0, t0 - PI * 1.5, n).map((t) => [cx + q * Math.cos(t), cy + q * Math.sin(t)]);
    const dis = ara(0, 1, n).map((u) => { const t = u * 2 - 1; const boy = D + uc - w; const yay = (PI / 2) * w; const top = 2 * boy + yay; const k = ((t + 1) / 2) * top; if (k < boy) return [uc - k, -D]; if (k > boy + yay) return [-D, -D + w + (k - boy - yay)]; const a = -PI / 2 - (k - boy) / w; return [-D + w + w * Math.cos(a), -D + w + w * Math.sin(a)]; });
    for (const sx of [1, -1]) for (const sy of [1, -1]) { const I = ic(r); const J = ic(r - 0.9); const L = ic(r + 0.75); for (let i = 0; i < n; i++) { P(aynala([I[i], dis[i], dis[i + 1], I[i + 1]], sx, sy), -3, YUK, AHSAP); P(aynala([J[i], I[i], I[i + 1], J[i + 1]], sx, sy), -3, YUK + 0.2, DERI); P(aynala([I[i], L[i], L[i + 1], I[i + 1]], sx, sy), YUK - 0.5, YUK + 0.35, PIRINC); } }
    const q = 5.8; const [ox] = DELIK[2]; const a0 = Math.asin(5.5 / q); const I = ara(-a0, a0, 8).map((t) => [ox - q * Math.cos(t), Z + q * Math.sin(t)]); const J = ara(-a0, a0, 8).map((t) => [ox - (q - 0.9) * Math.cos(t), Z + (q - 0.9) * Math.sin(t)]); const L = ara(-a0, a0, 8).map((t) => [ox - (q + 0.75) * Math.cos(t), Z + (q + 0.75) * Math.sin(t)]); for (const sx of [1, -1]) for (let i = 0; i < 8; i++) { P(aynala([I[i], [-D, I[i][1]], [-D, I[i + 1][1]], I[i + 1]], sx, 1), -3, YUK, AHSAP); P(aynala([J[i], I[i], I[i + 1], J[i + 1]], sx, 1), -3, YUK + 0.2, DERI); P(aynala([I[i], L[i], L[i + 1], I[i + 1]], sx, 1), YUK - 0.5, YUK + 0.35, PIRINC); }
  }
  const isaret = (x, y) => P([[x - 0.9, y], [x, y - 1.3], [x + 0.9, y], [x, y + 1.3]], YUK - 0.2, YUK + 0.08, SEDEF); const o = BANT + KENAR * 0.5; for (let i = 1; i < 8; i++) if (i !== 4 || !delikli) for (const x of [-o, EN + o]) isaret(x, (i * BOY) / 8); for (let i = 1; i < 4; i++) for (const y of [-o, BOY + o]) isaret((i * EN) / 4, y);
  // pirinç kakma şerit, delik ağızlarında kesilir; dışta yuvarlak pervaz
  const e = D - 1.5; const serit = (a, b) => P(a[0] === b[0] ? [[a[0] - 0.17, a[1]], [a[0] + 0.17, a[1]], [b[0] + 0.17, b[1]], [b[0] - 0.17, b[1]]] : [[a[0], a[1] - 0.17], [a[0], a[1] + 0.17], [b[0], b[1] + 0.17], [b[0], b[1] - 0.17]], YUK - 0.2, YUK + 0.06, PIRINC); const bas = delikli ? 7 : -e; for (const x of [-e, EN + e]) { if (delikli) { serit([x, bas], [x, Z - 8]); serit([x, Z + 8], [x, BOY - bas]); } else serit([x, bas], [x, BOY - bas]); } for (const y of [-e, BOY + e]) serit([bas, y], [EN - bas, y]);
  const g = sekil(); if (delikli) for (const [x, y, w] of DELIK) g.torna([[0, -13], [w * 0.62, -12.6], [w * 0.8, -9], [w * 0.97, -2], [w + 0.35, 0.3]], [DERI, DERI, DERI, DERI], 26, x - X, 0, y - Z); const A = EN + 2 * D; const C = BOY + 2 * D; for (const k of [-1, 1]) { g.kutu(k * (A / 2 - 2.6), -8.4, 0, 4.2, 12, C - 9, 0.6, AHSAP).kutu(0, -8.4, k * (C / 2 - 2.6), A - 9, 12, 4.2, 0.6, AHSAP).kutu(k * (A / 2 - 1.5), -3.1, 0, 3, 0.8, C - 9, 0.3, PIRINC).kutu(0, -3.1, k * (C / 2 - 1.5), A - 9, 0.8, 3, 0.3, PIRINC).kutu(k * (A / 2 - 1.1), 1.6, 0, 3, 4.4, C - 9, 1.4, AHSAP).kutu(0, 1.6, k * (C / 2 - 1.1), A - 9, 4.4, 3, 1.4, AHSAP); for (const q of [-1, 1]) g.silindir(k * (A / 2 - 5), -14.4, q * (C / 2 - 5), 4.5, 12, AHSAP, 24).silindir(k * (A / 2 - 5), -3.5, q * (C / 2 - 5), 5, 0.8, PIRINC, 24); } g.kutu(0, -21, 0, A - 12, 13, C - 12, 2, AHSAP);
  for (const x of [-1, 1]) for (const y of [-1, 1]) g.torna([[0, 0], [7, 0], [8, 3], [5.5, 8], [6.5, 24], [9.5, 40], [7, 46], [9, 52], [9, 60], [0, 60]], [PIRINC, PIRINC, AHSAP, AHSAP, AHSAP, AHSAP, PIRINC, AHSAP, AHSAP], 20, x * (X - 2), YER, y * (Z - 4)); return s.ekle(g.bitir(), yerlestir(0, 0, 0, PI / 2)).bitir();
});
/** Istaka: ucu y = 0'da, sapı y = 1'de; yarıçap 1 sapın en kalın yeri. */
const istakaModeli = sakli(() => sekil().torna([[0, 0], [0.34, 0.0015], [0.42, 0.005], [0.42, 0.009], [0.43, 0.009], [0.45, 0.026], [0.66, 0.6], [0.7, 0.6], [0.7, 0.612], [0.74, 0.612], [0.9, 0.82], [0.9, 0.825], [1, 0.985], [0.92, 1], [0, 1]], [0x2f6f9e, 0x2f6f9e, 0x2f6f9e, 0xfff8e8, 0xfff8e8, 0xe8c68c, PIRINC, PIRINC, PIRINC, 0x5c1a12, PIRINC, 0x1a1210, 0x1a1210, 0x1a1210].map((r) => (typeof r === 'number' ? yz(r, 'istaka') : r)), 18).bitir());
/** Yarım top, +z'ye bakar; boyası önden düz giydirilir. */
const yarimTop = sakli(() => sekil().yuzey(10, 28, (u, w) => { const a = (u * PI) / 2; const b = w * 2 * PI; return [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; }, 0xffffff).bitir());
const matrisi = (m, x, y, z, o, arka) => { const k = arka ? -1 : 1; return new Float32Array([k * m[0] * o, k * m[1] * o, k * m[2] * o, 0, m[3] * o, m[4] * o, m[5] * o, 0, k * m[6] * o, k * m[7] * o, k * m[8] * o, 0, x, y, z, 1]); };

/** Sahneyi kurar; 3B yoksa null. boslukAl(): yazılara ayrılan {ust, alt, sol, sag} pikseli. */
export function bilardoSahne(tuval, tur, boslukAl = () => ({})) {
  const delikli = tur === 8; const RENK = delikli ? 0x126244 : 0x1a5486; const isik = bilardoIsik(delikli, RENK); const m = motorKur(tuval, null, false, isik); if (!m) return null; const A = { levha: m.ag(levhaModeli()), cuha: m.ag(yuzeyli(levhaModeli(), 'cuha')), yer: m.ag(yuzeyli(levhaModeli(), 'parke')), golge: m.ag(yuzeyli(levhaModeli(), 'golge')), bant: m.ag(yuzeyli(bantlar(delikli, RENK), 'cuha')), kasa: m.ag(kasa(delikli)), top: m.ag(yuzeyli(yarimTop(), 'top')), boru: m.ag(silindirModeli()), istaka: m.ag(istakaModeli()), halka: m.ag(sekil().simit(0, 0, 0, 1, 0.09, 0xffffff).bitir()), duvar: m.ag(salonParcasi({ zemin: false })), lamba: m.ag(sarkit()), puf: m.ag(puf()), koltuk: m.ag(koltukAgi(2.4, 0x2f2622, 0x9a5c32, [0x7d4824])) };
  const cizgiler = isik.keskin(m.doku(cizgiDokusu(delikli))); const yuz = Array.from({ length: delikli ? 16 : 3 }, (_, n) => isik.keskin(m.doku(topDokusu(n, tur)))); const don = yuz.map((_, i) => don3(-1.15 + ((i * 7) % 5) * 0.12, ((i * 11) % 7) * 0.16 - 0.45)); const S = 82; const W = 12 * S; const yere = yerlestir(0, 0, 0, -PI / 2);
  const sabit = [{ a: A.cuha, m: yerlestir(0, 0, 0, -PI / 2, 0, 0, [X + CUHA_PAY, Z + CUHA_PAY, 1]), d: cizgiler, r: RENK }, { a: A.bant, m: yere, p: 0.06 }, { a: A.kasa, m: yere, p: 0.5 }, { a: A.yer, m: yerlestir(0, YER, 0, -PI / 2, 0, 0, 560), g: false }, { a: A.puf, m: yerlestir(-150, YER, 120, 0, 0.3, 0, 95), p: 0.15 }, { a: A.puf, m: yerlestir(158, YER, -60, 0, 1.2, 0, 90), p: 0.15 }, { a: A.koltuk, m: yerlestir(-215, YER, -30, 0, PI / 2, 0, 95), p: 0.15 }];
  const oda = [[-W / 2, -W / 2, 0], [-W / 2, W / 2, PI / 2], [W / 2, W / 2, PI], [W / 2, -W / 2, -PI / 2]].map(([x, z, a]) => ({ a: A.duvar, m: yerlestir(x, YER, z, 0, a, 0, S), p: 0.2, g: false })); oda.push({ a: A.levha, m: yerlestir(0, YER + 560, 0, PI / 2, 0, 0, W / 2), r: 0x2b2320, g: false }); for (const [, , z] of LAMBALAR) oda.push({ a: A.lamba, m: yerlestir(0, LAMBA, z, 0, 0, 0, [21, 19, 21]), p: 0.4, g: false }, { a: A.boru, m: arasi([0, LAMBA + 20, z], [0, YER + 560, z], 0.5), r: 0x1b1612, g: false });
  let kamera = null; let ad = ''; const kam = (d) => { const en = tuval.clientWidth || 2; const boy = tuval.clientHeight || 2; const b = boslukAl(); const yakin = d?.bakis === 'istaka' && d.yon; const a = [en, boy, b.ust, b.alt, b.sol, b.sag, yakin ? [...d.yon, ...d.yer[d.i]].slice(0, 4).join() : ''].join('|'); if (d && a !== ad) { ad = a; kamera = yakin ? istakaKamera({ en, boy, x: d.yer[d.i][0], y: d.yer[d.i][1], dx: d.yon[0], dy: d.yon[1] }) : masaKamera({ en, boy, ...b }); } return kamera; };

  /** d: {yer, i: vuran top, dt: geçen süre (sn), dusen, n: adım, bakis, yon: [dx, dy], istaka: {cek, ex, ey}, nisan, dogru: hedef doğru mu, el: {olur}, vurgu: [top]} */
  function ciz(d) {
    isik.toplar(d.yer); const k = kam(d); const an = performance.now(); const l = [...sabit, ...(d.bakis === 'istaka' ? oda : [])]; const topla = (i, x, y, yuk = R, o = R) => { for (const arka of [false, true]) l.push({ a: A.top, m: matrisi(don[i], x - X, yuk, y - Z, o, arka), d: yuz[i], g: false }); };
    for (const p of d.yer) if (p) l.push({ a: A.golge, m: yerlestir(p[0] - X, 0.06, p[1] - Z, -PI / 2, 0, 0, [GOLGE_YARI, GOLGE_YARI, 1]), s: 1, g: false });
    d.yer.forEach((p, i) => { if (!p) return; if (d.dt && p.length > 2) don[i] = yuvarlan(don[i], p[4], p[5], p[6], d.dt); topla(i, p[0], p[1], R + (d.el && i === d.i ? 1.4 : 0)); });
    for (const [i, [q, x, y, , , n]] of Object.entries(d.dusen ?? {})) { const t = (d.n - n) / 300; if (t > 0.45) continue; const u = Math.min(1, t / 0.14); topla(+i, x + (DELIK[q][0] - x) * u, y + (DELIK[q][1] - y) * u, R - 62 * t * t - 6 * t); }
    const halka = (x, y, r, renk, i, yuk = 0.25) => l.push({ a: A.halka, m: yerlestir(x - X, yuk, y - Z, -PI / 2, 0, 0, [r, r, r]), r: renk, i: 1, s: i, g: false }); const cizgi = (a, b, renk, kalin = 0.2) => l.push({ a: A.boru, m: arasi([a[0] - X, R, a[1] - Z], [b[0] - X, R, b[1] - Z], kalin), r: renk, i: 1, s: 0.85, g: false });
    for (const i of d.vurgu ?? []) if (d.yer[i]) halka(d.yer[i][0], d.yer[i][1], R + 0.8, 0xfff0c2, 0.55);
    const b = d.yer[d.i]; if (d.el && b) halka(b[0], b[1], R + 1.8 + Math.sin(an / 220) * 0.4, d.el.olur ? 0xffd23f : 0xff4a36, 0.95);
    if (d.nisan && b) {
      const { yer, yon, sap, dolu } = d.nisan; const renk = yon && !d.dogru ? 0xff5a46 : 0xffffff; const u = Math.hypot(yer[0] - b[0], yer[1] - b[1]); if (u > R) cizgi([b[0] + ((yer[0] - b[0]) / u) * R, b[1] + ((yer[1] - b[1]) / u) * R], yer, renk); halka(yer[0], yer[1], R * 0.92, renk, 0.9, R);
      if (yon) { const h = [yer[0] + yon[0] * 2 * R, yer[1] + yon[1] * 2 * R]; const g = 6 + 20 * dolu; if (d.dogru) cizgi([h[0] + yon[0] * R, h[1] + yon[1] * R], [h[0] + yon[0] * (R + g), h[1] + yon[1] * (R + g)], 0xffd23f); if (sap) { const q = R + 12 * (1 - dolu); cizgi([yer[0] + sap[0] * R, yer[1] + sap[1] * R], [yer[0] + sap[0] * q, yer[1] + sap[1] * q], renk); } }
    }
    if (d.istaka && b) { const u = Math.hypot(...d.yon); const ax = d.yon[0] / u; const ay = d.yon[1] / u; const { cek, ex, ey } = d.istaka; const c = R + 0.5 + cek; const yx = (-ay * ex * R) / 16; const yy = (ax * ex * R) / 16; const h = R + (ey * R) / 16; const uc = [b[0] - ax * c + yx - X, h + c * 0.075, b[1] - ay * c + yy - Z]; l.push({ a: A.istaka, m: arasi(uc, [uc[0] - ax * ISTAKA, uc[1] + ISTAKA * 0.075, uc[2] - ay * ISTAKA], 1.5), p: 0.75 }); }
    m.ciz({ gun: [-0.1, 1, 0.06], gunR: [1, 1, 1], ust: [0, 0, 0], alt: [0, 0, 0], pv: k.pv, goz: k.goz, golge: { m: [0, 0, 0], r: 136 }, zemin: 0x0d0907, l });
  }
  return { ciz, masa: (x, y) => kamera?.masa(x, y) ?? null, ekran: (p) => kamera?.ekran(p) ?? null, kapat: m.kapat };
}
