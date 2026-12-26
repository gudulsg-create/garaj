// Garaj Dövüşü — gerçekçi insan modelleri: dosyayı çözer, dövüş duruşlarını 20 kemikli iskelete taşır.
// Modeller: Microsoft Rocketbox (MIT lisansı, dovus/LISANS.txt). Ağ ve dokular dovus/ klasöründe, yalnız dövüş açılınca iner.
import { yerlestir } from '../../uc/matris.js';
import { carp4 } from '../gece/motor.js';
import { iskeletKur } from './beden.js';

export const KEMIK = ['Pelvis', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'L Clavicle', 'L UpperArm', 'L Forearm', 'L Hand', 'R Clavicle', 'R UpperArm', 'R Forearm', 'R Hand', 'L Thigh', 'L Calf', 'L Foot', 'R Thigh', 'R Calf', 'R Foot'];
/** Dosya: [başlık boyu u32][başlık JSON][köşeler ve sıralar]. Köşe 24 bayt: yer i16×4, normal i8×4, doku u16×2, kemik u8×4, ağırlık u8×4 */
export function insanCoz(buf) {
  const n = new DataView(buf).getUint32(0, true); const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); const b = 4 + n; const kisi = {};
  for (const k of h.kisi) kisi[k.ad] = { kose: k.kose, parca: k.parca, veri: new Uint8Array(buf, b + k.v, k.kose * 24), sira: new Uint16Array(buf, b + k.s, k.sira) };
  return { eklem: h.eklem, kisi };
}
const eksi = (p) => yerlestir(...p.map((x) => -x)); const yum = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** p noktasından geçen e ekseni çevresinde dönüş. */
export function eksende(p, e, a) {
  const u = Math.hypot(...e); const [x, y, z] = e.map((v) => v / u); const c = Math.cos(a); const s = Math.sin(a); const t = 1 - c; const R = [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c];
  const o = p.map((v, i) => v - R[i] * p[0] - R[3 + i] * p[1] - R[6 + i] * p[2]); return new Float32Array([R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, ...o, 1]);
}
/** → poz(duruş, x, yön, yükseklik, z, adım, destek): kemikler() ile aynı sonuç, ke alanı 20 kemik. */
export function insanIskeleti(E) {
  const J = { boyun: E.Neck }; for (const y of ['L', 'R']) Object.assign(J, { [`omuz${y}`]: E[`${y} UpperArm`], [`dirsek${y}`]: E[`${y} Forearm`], [`el${y}`]: E[`${y} Hand`], [`kalca${y}`]: E[`${y} Thigh`], [`diz${y}`]: E[`${y} Calf`], [`bilek${y}`]: E[`${y} Foot`] });
  const on = ['L', 'R'].map((y) => E[`${y} Hand`].map((v, i) => v - E[`${y} Forearm`][i])); const yumruk = ['L', 'R'].map((y, k) => { const u = Math.hypot(...on[k]); return E[`${y} Hand`].map((v, i) => v + (on[k][i] / u) * 0.075); });
  const kemikler = iskeletKur(J, yumruk); const C = [0, J.kalcaL[1], J.kalcaL[2]]; const BEL = [0, C[1] + 0.1, C[2]]; const bb = J.boyun.map((v, i) => v - BEL[i]);
  return function poz(p, ...a) {
    const s = kemikler(p, ...a); const e = s.ke; const al = (i) => e.subarray(i * 16, i * 16 + 16); const ke = new Float32Array(KEMIK.length * 16); const koy = (i, m) => ke.set(m, i * 16); const [, eg, , bur, , bx, by, bz] = p;
    const kok = carp4(al(0), yerlestir(...C)); const gog = carp4(al(1), yerlestir(...BEL)); koy(0, al(0));
    for (const [i, t] of [[1, 0.35], [2, 0.72]]) koy(i, carp4(carp4(kok, yerlestir(0, 0.1, 0, eg * t, bur * t)), eksi(BEL)));
    koy(3, al(1)); koy(4, carp4(carp4(gog, yerlestir(...bb, (bx - eg * 0.6) * 0.5, (by - bur * 0.7) * 0.5, bz * 0.5)), eksi(J.boyun))); koy(5, al(2));
    for (const k of [0, 1]) {
      const [k1, , k3] = p.slice(8 + k * 3); const [h1, , h3] = p.slice(14 + k * 3); const y = k ? 'R' : 'L'; const n = 6 + k * 4;
      koy(n, al(1)); koy(n + 1, al(3 + k * 4)); const ko = al(4 + k * 4); const don = (k ? 1 : -1) * 1.3 * yum(-1.5, -0.25, k3) * yum(-0.5, -1.35, k1); // düz yumrukta avuç aşağı döner
      koy(n + 2, carp4(ko, eksende(J[`dirsek${y}`], on[k], don * 0.55))); koy(n + 3, carp4(ko, eksende(J[`dirsek${y}`], on[k], don)));
      const b = 14 + k * 3; koy(b, al(5 + k * 4)); koy(b + 1, al(6 + k * 4)); const uc = 0.6 * yum(-0.7, -1.2, h1) * yum(0.9, 0.15, h3); // tekmede ayak ucu uzar
      koy(b + 2, uc ? carp4(s.bot[k], eksende(J[`bilek${y}`], [1, 0, 0], uc)) : s.bot[k]);
    }
    return { ...s, ke };
  };
}
