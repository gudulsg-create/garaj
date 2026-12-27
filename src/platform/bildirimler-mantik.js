// Garaj — bildirimler sayfasının listesi (saf mantık): sana gelen her şey tek listede, acil olan üstte.
/** girdi: {duyuru: sabit duyuru ya da null, mac: {baslik, alt, acik}, davet: [{ad, oyun, oyunAdi, coin, yol}], anket: yazı, cark: bool, sohbet: sayı} → [{tur, simge, href, baslik, alt, dugme}] */
export function bildirimListesi({ duyuru = null, mac = null, davet = [], anket = '', cark = false, sohbet = 0 } = {}) {
  const m = mac ? [{ tur: 'mac', simge: 'sampiyonkupa', href: '#turnuva', baslik: mac.baslik, alt: mac.alt, dugme: mac.acik ? 'Maça git' : 'Bak' }] : [];
  const d = davet.map((x) => ({ tur: 'davet', simge: x.oyun, href: x.yol, baslik: `${x.ad} seni çağırıyor`, alt: `${x.oyunAdi}, ${x.coin ? `${x.coin.toLocaleString('tr-TR')} coin` : 'coinsiz'}`, dugme: 'Otur' }));
  const y = duyuru ? [{ tur: 'duyuru', simge: duyuru.simge, href: duyuru.href, baslik: duyuru.baslik, alt: duyuru.alt, dugme: duyuru.dugme }] : [];
  return [...y, ...(mac?.acik ? m : []), ...d, ...(mac?.acik ? [] : m), ...(anket ? [{ tur: 'anket', simge: 'bulusma', href: '#bulusma', baslik: anket, alt: 'Anket açık, oyun bekleniyor', dugme: 'Oy ver' }] : []),
    ...(cark ? [{ tur: 'cark', simge: 'cark', href: '#gunluk', baslik: 'Çark hakkın var!', alt: 'Üst üste 4 gün girdin', dugme: 'Çevir' }] : []), ...(sohbet ? [{ tur: 'sohbet', simge: 'sohbet', href: '#sohbet', baslik: `Sohbette ${sohbet} yeni mesaj`, alt: 'Grup sohbeti', dugme: 'Oku' }] : [])];
}
