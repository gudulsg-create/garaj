// Garaj — sabit duyuru (saf): herkesin görmesi gereken haber. Ana sayfada sohbetin tepesinde ve Bildirimler'in ilk satırında durur, süresi dolunca kendiliğinden iner.
// Yeni duyuru için DUYURULAR listesine satır eklenir. Bu dosya herkese açıktır: kişi adı yazılmaz.
const duyuruAni = (s) => Date.parse(`${s}+03:00`);
/** bas: duyurunun çıkacağı an, yoksa hemen. asama: sırayla gösterilen yazılar; her biri kendi "bit" anına kadar durur, sonuncusu bitince duyuru iner. */
export const DUYURULAR = [
  { id: 'lig-1-ilk-mac', simge: 'lig', href: '#lig', dugme: 'Lige git', asama: [
    { bit: duyuruAni('2026-12-27T18:00:00'), baslik: 'Garaj Ligi’nde ilk maçlar bu akşam 20.30’da', alt: 'Bir gün öne çekildi. Takım seçimi bugün 18.00’de kapanıyor.' },
    { bit: duyuruAni('2026-12-27T20:30:00'), baslik: 'Garaj Ligi’nde ilk maçlar bu akşam 20.30’da', alt: 'Bir gün öne çekildi. Takımlar belli oldu, kadronu ve taktiğini kur.' },
  ] },
  { id: 'lig-1-altyapi', simge: 'lig', href: '#lig', dugme: 'Lige git', bas: duyuruAni('2026-12-28T23:45:00'), asama: [
    { bit: duyuruAni('2026-12-30T20:30:00'), baslik: 'Altyapı oyuncuları geldi', alt: 'Her takıma üç genç düştü, aralarında Garaj üyeleri de var. Kime kim geldi, Lig sekmesinin altında.' },
  ] },
];
/** z anında gösterilecek duyuru ya da null. → {id, simge, href, dugme, baslik, alt} */
export function sabitDuyuru(z) {
  for (const { asama, bas = 0, ...d } of DUYURULAR) { if (z < bas) continue; const a = asama.find((x) => z < x.bit); if (a) return { ...d, baslik: a.baslik, alt: a.alt }; }
  return null;
}
