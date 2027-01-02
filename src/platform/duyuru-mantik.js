// Garaj — sabit duyuru (saf): herkesin görmesi gereken haber. Ana sayfada sohbetin tepesinde ve Bildirimler'in ilk satırında durur, süresi dolunca kendiliğinden iner.
// Yeni duyuru için DUYURULAR listesine satır eklenir. Bu dosya herkese açıktır: kişi adı yazılmaz.
const duyuruAni = (s) => Date.parse(`${s}+03:00`);
/** bas: duyurunun çıkacağı an, yoksa hemen. asama: sırayla gösterilen yazılar; her biri kendi "bit" anına kadar durur, sonuncusu bitince duyuru iner. */
export const DUYURULAR = [
  { id: 'lig-1-yilbasi', simge: 'lig', href: '#lig', dugme: 'Lige git', bas: duyuruAni('2027-01-02T02:30:00'), asama: [
    { bit: duyuruAni('2027-01-02T20:30:00'), baslik: 'Garaj Ligi’nden yılbaşı hediyesi: 15 milyon €', alt: 'Her menajerin kulüp kasasına girdi.' },
  ] },
  { id: 'yilbasi-hediye', simge: 'yilbasi', href: '#hediye', dugme: 'Paketime git', bas: duyuruAni('2026-12-31T00:00:00'), asama: [
    { bit: duyuruAni('2027-01-01T00:00:00'), baslik: 'Ağacın altında adına bir paket var', alt: 'Bütün paketler bu gece 00.00’da açılır. Birinde 10.000 coin saklı.' },
    { bit: duyuruAni('2027-01-03T00:00:00'), baslik: 'Mutlu yıllar! Paketini aç', alt: 'En az 1.000 coin seni bekliyor. Bir pakette 10.000 coin var.' },
  ] },
  { id: 'lig-1-ilk-mac', simge: 'lig', href: '#lig', dugme: 'Lige git', asama: [
    { bit: duyuruAni('2026-12-27T18:00:00'), baslik: 'Garaj Ligi’nde ilk maçlar bu akşam 20.30’da', alt: 'Bir gün öne çekildi. Takım seçimi bugün 18.00’de kapanıyor.' },
    { bit: duyuruAni('2026-12-27T20:30:00'), baslik: 'Garaj Ligi’nde ilk maçlar bu akşam 20.30’da', alt: 'Bir gün öne çekildi. Takımlar belli oldu, kadronu ve taktiğini kur.' },
  ] },
  { id: 'lig-1-altyapi', simge: 'lig', href: '#lig', dugme: 'Lige git', bas: duyuruAni('2026-12-28T23:45:00'), asama: [
    { bit: duyuruAni('2026-12-30T20:30:00'), baslik: 'Altyapı oyuncuları geldi', alt: 'Her takıma üç genç düştü, aralarında Garaj üyeleri de var. Kime kim geldi, Lig sekmesinin altında.' },
  ] },
  { id: 'lig-1-antrenman', simge: 'lig', href: '#lig', dugme: 'Lige git', bas: duyuruAni('2027-01-03T00:00:00'), asama: [
    { bit: duyuruAni('2027-01-04T18:00:00'), baslik: 'Garaj Ligi’nde antrenman günde üç kez', alt: '4 Ocak’ta başlıyor. Saatlerini Taktik’te seç, saatinde gir, sonunda Garaj Haber’in beş sorusunu yanıtla.' },
  ] },
  { id: 'lig-1-kupa', simge: 'sampiyonkupa', href: '#lig', dugme: 'Lige git', bas: duyuruAni('2026-12-30T20:30:00'), asama: [
    { bit: duyuruAni('2027-01-04T20:30:00'), baslik: 'Garaj Ligi’ne Türkiye Kupası geliyor', alt: 'Ön eleme 4 Ocak 20.30’da. Tek maç, kaybeden elenir. Galibiyet 5.000, kupa 20.000 coin.' },
  ] },
  { id: 'lig-1-kupa-son-16', simge: 'sampiyonkupa', href: '#lig', dugme: 'Lige git', bas: duyuruAni('2027-01-04T20:30:00'), asama: [{ bit: duyuruAni('2027-01-06T20:30:00'), baslik: 'Türkiye Kupası: Son 16 kurası çekildi', alt: 'Kim kiminle eşleşti, Lig sekmesinde Kupalar bölümünde. Maçlar 12 Ocak 20.30’da.' }] },
  { id: 'lig-1-kupa-ceyrek', simge: 'sampiyonkupa', href: '#lig', dugme: 'Lige git', bas: duyuruAni('2027-01-12T20:30:00'), asama: [{ bit: duyuruAni('2027-01-14T20:30:00'), baslik: 'Türkiye Kupası: Çeyrek final kurası çekildi', alt: 'Eşleşmeler Lig sekmesinde, Kupalar bölümünde. Maçlar 21 Ocak 20.30’da.' }] },
  { id: 'lig-1-kupa-yari', simge: 'sampiyonkupa', href: '#lig', dugme: 'Lige git', bas: duyuruAni('2027-01-21T20:30:00'), asama: [{ bit: duyuruAni('2027-01-23T20:30:00'), baslik: 'Türkiye Kupası: Yarı final kurası çekildi', alt: 'Kalan dört takım Lig sekmesinde, Kupalar bölümünde. Maçlar 29 Ocak 20.30’da.' }] },
  { id: 'lig-1-kupa-finalistler', simge: 'sampiyonkupa', href: '#lig', dugme: 'Lige git', bas: duyuruAni('2027-01-29T20:30:00'), asama: [{ bit: duyuruAni('2027-01-31T20:30:00'), baslik: 'Türkiye Kupası: Finalistler belli oldu', alt: 'Kupanın iki finalisti Lig sekmesinde, Kupalar bölümünde. Final 6 Şubat 20.30’da.' }] },
  { id: 'lig-1-kupa-final', simge: 'sampiyonkupa', href: '#lig', dugme: 'Lige git', bas: duyuruAni('2027-02-06T00:00:00'), asama: [{ bit: duyuruAni('2027-02-06T20:30:00'), baslik: 'Türkiye Kupası finali bu akşam 20.30’da', alt: 'Kazanana 20.000 coin ve gelecek sezon için Avrupa Ligi bileti var.' }] },
];
/** z anında gösterilecek duyuru ya da null. → {id, simge, href, dugme, baslik, alt} */
export function sabitDuyuru(z) {
  for (const { asama, bas = 0, ...d } of DUYURULAR) { if (z < bas) continue; const a = asama.find((x) => z < x.bit); if (a) return { ...d, baslik: a.baslik, alt: a.alt }; }
  return null;
}
/** Garaj TV'nin akışında en başta duran haber kartları. oyun: kartın 3B modeli; buyuk: levhadaki kısa yazı. */
const TV_HABER = [
  { id: 'h-antrenman', oyun: 'antrenman', buyuk: 'GÜNDE 3 ANTRENMAN', bas: duyuruAni('2027-01-02T12:00:00'), asama: [
    { bit: duyuruAni('2027-01-04T08:00:00'), baslik: 'Antrenman günde 3’e çıkıyor', alt: '4 Ocak’ta başlıyor. Üç saatini 08.00’e kadar Taktik’te seç, seçmezsen 10.00, 14.00 ve 18.00 olur.' },
    { bit: duyuruAni('2027-01-07T00:00:00'), baslik: 'Antrenman artık günde 3', alt: 'Saatlerini Taktik’te görürsün. Her antrenman bir saat açık kalır.' },
  ] },
  { id: 'h-roportaj', oyun: 'roportaj', buyuk: 'RÖPORTAJ ZORUNLU', bas: duyuruAni('2027-01-02T12:00:00'), asama: [
    { bit: duyuruAni('2027-01-07T00:00:00'), baslik: 'Röportaj yoksa antrenman da yok', alt: 'Her antrenmanda Garaj Haber beş soru sorar. Hepsini yanıtlamazsan antrenman yapılmamış sayılır.' },
  ] },
  { id: 'h-gencler', oyun: 'gencler', buyuk: 'GENÇLER GÜÇLENİYOR', bas: duyuruAni('2027-01-02T12:00:00'), asama: [
    { bit: duyuruAni('2027-01-07T00:00:00'), baslik: 'Gençler artık gelişiyor', alt: '4 Ocak’tan sonra 20 yaşından küçük oyuncular her 10 maç gününde +1 güç kazanır, sezonda en çok 3.' },
  ] },
];
/** z anındaki TV haberleri: [{id, oyun, buyuk, z, baslik, alt}] */
export const tvHaberleri = (z) => TV_HABER.flatMap(({ asama, bas, ...d }) => { const a = z >= bas && asama.find((x) => z < x.bit); return a ? [{ ...d, z: bas, baslik: a.baslik, alt: a.alt }] : []; });
