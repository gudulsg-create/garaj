// Garaj Ligi — bir kulübün sezon takvimi (saf): lig haftaları ve kupa geceleri, oynandıkları sırayla.
import { FIKSTUR } from './sezon.js';
import { tkTuru, tkMaci, tkKaybi, TK_GECE } from './turkiye.js';
import { LIG_N } from './kadro.js';
import { KUPA, KUPA_HAFTA, LIG_GECE, geceMaclari, kupasi, kupaYeri } from './kupa.js';

/** Sezonun günleri: [{gun, hafta} | {gun, gece}], hafta ve gece 0'dan sayılır. */
export const GUNLER = (() => { const l = []; FIKSTUR.forEach((_, h) => { KUPA_HAFTA.forEach((x, gece) => { if (x === h) l.push({ gece }); }); l.push({ hafta: h }); }); return l.map((x, gun) => ({ gun, ...x })); })();
/** Kulübün bir kupa kaydından maçı. */
const kupaSatiri = (x, m, kupa, l) => { const o = l?.find(([e]) => e === m.e); return { ...x, ...m, kupa, skor: o ? [o[2], o[3]] : null, ...(o?.length > 4 ? { pen: [o[4], o[5]] } : {}) }; };
/** Kulübün maçları: [{gun, e, d, skor, pen?, hafta | gece+kupa}]. Eleme maçı, eşleşmesi belli olunca görünür. Türkiye Kupası'nda (kupa: 'tk') gece, turun numarasıdır; aynı gecedeki Avrupa maçından sonra gelir. */
export function takvim(s, k) {
  const c = kupasi(s.kupa, k); return GUNLER.flatMap((x) => {
    if (x.hafta !== undefined) { const m = FIKSTUR[x.hafta].find((y) => y.e === k || y.d === k); if (!m) return []; const o = s.sonuc[x.hafta]?.find(([e]) => e === m.e); return [{ ...x, ...m, skor: o ? [o[2], o[3]] : null }]; }
    const l = []; const K = c && s.kupa[c]; const m = K && !(x.gece >= LIG_GECE && x.gece > K.m.length) && geceMaclari(K, x.gece).find((y) => y.e === k || y.d === k); if (m) l.push(kupaSatiri(x, m, c, K.m[x.gece]));
    const tur = tkTuru(x.gece); const t = tkMaci(s.tk, k, tur); if (t) l.push(kupaSatiri({ ...x, gece: tur }, t, 'tk', s.tk.m[tur])); return l;
  });
}
/** Kulübün hâlâ çıkabileceği, eşleşmesi belli olmayan eleme geceleri: [{gun, gece, kupa}]. */
export function bekleyen(s, k) { return [...avrupaBekleyen(s, k), ...(s.tk && tkKaybi(s.tk, k) < 0 ? GUNLER.filter((x) => tkTuru(x.gece) > s.tk.m.length).map((x) => ({ ...x, gece: TK_GECE.indexOf(x.gece), kupa: 'tk' })) : [])]; }
function avrupaBekleyen(s, k) { const c = kupasi(s.kupa, k); if (!c) return []; const K = s.kupa[c]; const y = kupaYeri(K, k); if (y.elendi) return []; return GUNLER.filter((x) => x.gece >= LIG_GECE && x.gece > K.m.length && !(x.gece === LIG_GECE && y.bitti && y.sira <= 8)).map((x) => ({ ...x, kupa: c })); }
/** Bir haftanın bütün Süper Lig maçları: {gun, l: [{e, d, skor}]}; oynanmayanın skoru null. */
export function haftaMaclari(s, h) { return { gun: GUNLER.find((x) => x.hafta === h).gun, l: FIKSTUR[h].map((m) => { const o = s.sonuc[h]?.find(([e]) => e === m.e); return { ...m, skor: o ? [o[2], o[3]] : null }; }) }; }
/** Bir Avrupa gecesinin üç kupadaki bütün maçları: {gun, l: [{c, m: [{e, d, gece, kupa, skor, pen?, turk}]}]}. Oynanmayanın skoru null; eşleşmesi belli olmayan ya da o gece maçı olmayan kupa listede yoktur. */
export function avrupaMaclari(s, g) {
  const x = GUNLER.find((y) => y.gece === g); return { gun: x.gun, l: Object.keys(KUPA).map((c) => { const K = s.kupa[c]; return { c, m: g >= LIG_GECE && g > K.m.length ? [] : geceMaclari(K, g).map((m) => ({ ...kupaSatiri({ gece: g }, { e: m.e, d: m.d }, c, K.m[g]), turk: m.e < LIG_N || m.d < LIG_N })) }; }).filter((y) => y.m.length) };
}
