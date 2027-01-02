// Garaj Ligi — genç oyuncuların gelişimi (saf): 20 yaşından küçükler maç günleri geçtikçe güçlenir. Hangi kulüpte oldukları fark etmez, transferde kazandıkları güç onlarla gider.
// Süren sezonda oynanmış maçlar değişmesin diye ilk sezonda GENC_GUN'den sayılır: gün 8'in maçı 4 Ocak 2027 20.30'dadır, ilk artış 14 Ocak maçındadır. Bu sayılar yayından sonra, sezon bitene kadar değiştirilmez.
export const GENC_YAS = 20;
export const GENC_GUN = 8;
/** Bu kadar maç gününde bir +1 güç. */
export const GENC_ARA = 10;
/** Bir sezonda en çok bu kadar. */
export const GENC_EN = 3;
const GENC_TAVAN = 90;
/** Sezonun o gününe kadar her gencin kazandığı güç. Yalnız grup sezonunda işler. */
export const gencBasamagi = (s) => (s.grup ? Math.max(0, Math.min(GENC_EN, Math.floor((s.gun - ((s.no ?? 1) === 1 ? GENC_GUN : 0)) / GENC_ARA))) : 0);
/** Bu yaşta ve güçte bir oyuncuya n basamağın eklediği güç; 90 aşılmaz. */
export const gencArtisi = (yas, guc, n) => (yas && yas < GENC_YAS ? Math.max(0, Math.min(n, GENC_TAVAN - guc)) : 0);
