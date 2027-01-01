// Garaj Ligi — yılbaşı hediyesi (saf): ilk sezonda bir kez her menajerin kasasına aynı para girer.
// Yayından sonra değişmez: her telefon sezonu bu andan yeniden hesaplar.
export const YILBASI_GUN = 6;
export const YILBASI_AN = Date.parse('2027-01-02T02:30:00+03:00');
export const YILBASI_MN = 15;
/** ac: günün açılış saati. Hediye yalnız o takvim gününde oynanan ilk sezonda vardır. */
export const yilbasiVar = (no, g, ac) => no === 1 && g === YILBASI_GUN && ac !== null && ac <= YILBASI_AN && YILBASI_AN < ac + 86400_000;
export function yilbasiVer(s) { if (s.yilbasi) return; s.yilbasi = { g: s.gun }; for (const k of s.insan) s.kasa[k] = Math.round((s.kasa[k] + YILBASI_MN) * 100) / 100; }
/** Ertesi maç gününün sonuna kadar haberlerde durur. */
export const yilbasiHaberleri = (s) => (!s.yilbasi || s.gun - s.yilbasi.g > 1 ? [] : [{ etiket: 'Yılbaşı', baslik: `Garaj Ligi’nden yılbaşı hediyesi: ${YILBASI_MN} milyon €`, ozet: `Garaj Ligi, ligdeki her menajerin kulüp kasasına ${YILBASI_MN} milyon € koydu.`, govde: [], k: s.kulup }]);
