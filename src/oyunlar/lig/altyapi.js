// Garaj Ligi — altyapı (saf): her kulübe 16 yaşında üç yerli genç gelir, toplam 54. Garaj üyeleri bu gençlerin arasına rastgele dağılır.
// Kimin hangi kulübe, hangi güçle düştüğünü yalnız sezonun tohumu belirler; kulübün gücüne, üyenin sırasına ya da kulübüne bakılmaz. Üye adları kodda durmaz, kimlikten okunur.
import { zar, karistir } from './ortak.js';
import { gencArtisi } from './genc-gelisim.js';

/** İlk grup sezonu sürerken eklendi: gençler 28 Aralık gecesi, üçüncü maçın günü açıkken bu saatte gelir. O ana kadarki maçlar ve transferler aynı kalır, sonrakiler gençlerin ardına yazılır. Sezon sürerken ikisi de değiştirilmez. Sonraki sezonlarda gençler ilk günden vardır. */
export const ALTYAPI_GUN = 2;
export const ALTYAPI_AN = Date.parse('2026-12-28T23:45:00+03:00');
export const GENC_N = 3;
/** İlk 11'inde en az bir altyapı oyuncusu başlatan takımın o maçtan kazandığı para (milyon €). */
export const ALTYAPI_PRIM = 5;
const KULUP_N = 18; const SON_GUN = 46; const EN_COK = 90;
const YER = { KL: 'K', STP: 'D', SĞB: 'D', SLB: 'D', DOS: 'O', MO: 'O', OK: 'O', SĞK: 'OF', SLK: 'OF', SNT: 'F' };
const SAYI = { KL: 5, STP: 8, SĞB: 5, SLB: 5, DOS: 5, MO: 6, OK: 5, SĞK: 5, SLK: 5, SNT: 5 };
/** Uydurma adlar: ad ve soyadlar ayrı ayrı karıştırılıp eşlenir. */
const ADLAR = 'Alperen Arda Atlas Aras Ayaz Baran Batu Berke Berat Boran Bora Burak Çağan Çınar Deniz Doruk Demir Ediz Efe Ege Emir Emre Enes Eren Ertuğ Eymen Furkan Görkem Güney Kaan Kayra Kerem Koray Kuzey Mert Meriç Metehan Miraç Mirza Oğuz Onat Ozan Ömer Poyraz Rüzgar Sarp Selim Tuna Toprak Tolga Umut Ural Yağız Yiğit Utku Uras Volkan'.split(' ');
const SOYADLAR = 'Akarsu Akbulak Akçaoğlu Alaca Altınbaş Ardıç Arısoy Aydoğdu Bağcı Balaban Bayındır Bozdağ Bulutlu Candemir Ceviz Çakırca Çamlı Çeltik Çınaroğlu Dağlı Dalkılıç Demirhan Dereli Dumanlı Elmas Erdemli Ergün Eskici Fidan Gökçe Göktaş Gündoğdu Güneri Harman Ilgaz İncesu Kalender Karaca Kavak Kayalı Kılınç Korucu Köprülü Kumru Lale Menekşe Narin Ormancı Özgün Pınarlı Sakarya Sarıca Selvi Taşkın Tepeli Uluçay Yaylalı'.split(' ');
const temiz = (x) => (typeof x === 'string' ? x.replace(/[<>&"]/g, '').trim().slice(0, 28) : '');

/** 54 genç, kulüp sırasıyla üçer üçer: [{ad, mv, yer, yas, guc, form, alt, uye?, pot?}]. uyeler: Garaj üyelerinin kimlikleri. */
export function altyapiListesi(tohum, uyeler) {
  const n = KULUP_N * GENC_N; const r = zar(`${tohum}|altyapi`); const u = [...new Set(uyeler)].slice(0, n); const kim = karistir([...u, ...Array(n - u.length).fill(null)], r);
  const yer = karistir(Object.entries(SAYI).flatMap(([y, k]) => Array(k).fill(y)), r); const a = karistir(ADLAR, r); const b = karistir(SOYADLAR, r);
  return kim.map((uye, i) => ({ ad: `${a[i]} ${b[i]}`, mv: YER[yer[i]], yer: yer[i], yas: 16, guc: uye === null ? 60 + Math.floor(r() * 11) : 70 + Math.floor(r() * 14), form: 0, alt: 1, ...(uye === null ? {} : { uye, pot: 4 + Math.floor(r() * 4) }) }));
}
/** Üyenin o güne kadarki gelişimi: gücü geldiği günden son maç gününe düzenli artar, en çok 90 olur. */
const artis = (o, bas, g) => (o.uye ? Math.min(EN_COK - o.guc, Math.round((o.pot * Math.max(0, Math.min(1, (g - bas) / (SON_GUN - bas)))))) : 0);
/** Gösterilen ad. Üye silindiyse uydurma adıyla kalır, üye sayılmaz: {ad, uyeMi}. */
const gorunen = (o, alt) => { const x = o.uye ? temiz(alt.ad?.[o.uye]) : ''; return { ad: x || o.ad, uyeMi: !!x }; };
/** Geldikleri günkü dağılım, sonraki transfer ve gelişimden bağımsız: kulüp başına üç genç. */
export const altyapiGelenler = (alt) => { const l = altyapiListesi(alt.t, alt.u).map((o) => ({ ...o, ...gorunen(o, alt) })); return Array.from({ length: KULUP_N }, (_, k) => l.slice(k * GENC_N, (k + 1) * GENC_N)); };
/** Gençleri kadroların sonuna ekler. alt: {n, bas, g, t, u, ad}: kaçıncı transferden sonra ve hangi gün geldikleri, bugün, tohum, üye kimlikleri ve adları. yas: bütün gençlerin kazandığı ek güç. */
export function altyapiEkle(kulupler, alt, yas = 0) {
  altyapiListesi(alt.t, alt.u).forEach((o, n) => {
    const l = kulupler[Math.floor(n / GENC_N)].oyuncular; const dolu = new Set(l.filter((x) => !x.gitti).map((x) => x.no)); let no = 41; while (dolu.has(no)) no++;
    const kendi = artis(o, alt.bas, alt.g); const art = kendi + gencArtisi(o.yas, o.guc + kendi, yas); l.push({ ...o, i: l.length, no, ...gorunen(o, alt), guc: o.guc + art, art, gitti: false });
  });
}
export const altyapiGunu = (no) => (no === 1 ? ALTYAPI_GUN : 0);
