// Garaj Ligi — bir kulübün sezon takvimi (saf): lig haftaları ve kupa geceleri, oynandıkları sırayla.
import { FIKSTUR } from './sezon.js';
import { KUPA_HAFTA, LIG_GECE, geceMaclari, kupasi, kupaYeri } from './kupa.js';

/** Sezonun günleri: [{gun, hafta} | {gun, gece}], hafta ve gece 0'dan sayılır. */
export const GUNLER = (() => { const l = []; FIKSTUR.forEach((_, h) => { KUPA_HAFTA.forEach((x, gece) => { if (x === h) l.push({ gece }); }); l.push({ hafta: h }); }); return l.map((x, gun) => ({ gun, ...x })); })();
/** Kulübün maçları: [{gun, e, d, skor, pen?, hafta | gece+kupa}]. Eleme maçı, eşleşmesi belli olunca görünür. */
export function takvim(s, k) {
  const c = kupasi(s.kupa, k); return GUNLER.flatMap((x) => {
    if (x.hafta !== undefined) { const m = FIKSTUR[x.hafta].find((y) => y.e === k || y.d === k); if (!m) return []; const o = s.sonuc[x.hafta]?.find(([e]) => e === m.e); return [{ ...x, ...m, skor: o ? [o[2], o[3]] : null }]; }
    if (!c) return []; const K = s.kupa[c]; if (x.gece >= LIG_GECE && x.gece > K.m.length) return []; const m = geceMaclari(K, x.gece).find((y) => y.e === k || y.d === k); if (!m) return []; const o = K.m[x.gece]?.find(([e]) => e === m.e);
    return [{ ...x, ...m, kupa: c, skor: o ? [o[2], o[3]] : null, ...(o?.length > 4 ? { pen: [o[4], o[5]] } : {}) }];
  });
}
/** Kulübün hâlâ çıkabileceği, eşleşmesi belli olmayan eleme geceleri: [{gun, gece, kupa}]. */
export function bekleyen(s, k) { const c = kupasi(s.kupa, k); if (!c) return []; const K = s.kupa[c]; const y = kupaYeri(K, k); if (y.elendi) return []; return GUNLER.filter((x) => x.gece >= LIG_GECE && x.gece > K.m.length && !(x.gece === LIG_GECE && y.bitti && y.sira <= 8)).map((x) => ({ ...x, kupa: c })); }
/** Bir haftanın bütün Süper Lig maçları: {gun, l: [{e, d, skor}]}; oynanmayanın skoru null. */
export function haftaMaclari(s, h) { return { gun: GUNLER.find((x) => x.hafta === h).gun, l: FIKSTUR[h].map((m) => { const o = s.sonuc[h]?.find(([e]) => e === m.e); return { ...m, skor: o ? [o[2], o[3]] : null }; }) }; }
