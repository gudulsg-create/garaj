// Garaj için yazılmış, absürt sohbet havasında özgün replikler (hiçbir diziden alıntı değildir). Aynı Türkiye gününde tüm cihazlar aynı sözü görür.
const SOZLER = [
  'Ben küsmedim. Sadece konuşmama kararımı sana sözlü olarak bildiriyorum.',
  '– Beş dakikaya oradayım.\n– Evden çıktın mı?\n– Beş dakika dediğim o zaten.',
  'Bu masada haklı olmak yetmiyor, bir de sesinin çıkması lazım.',
  '– Çay koyayım mı?\n– Yok, kalkıyorum.\n– Üç saattir kalkıyorsun.\n– Koy o zaman.',
  'Hesabı bölüşelim demedim, hesabı konuşalım dedim.',
  '– Kaybettin.\n– Kaybetmedim, oyun erken bitti.',
  'Benim bir prensibim var ama şu an yanımda değil.',
  'Ben bu işin uzmanı değilim ama uzmanı da burada değil.',
  '– Neden geç kaldın?\n– Erken çıkmaya geç başladım.',
  'Plan şu: önce plan yapacağız.',
  '– Bu sandalye benimdi.\n– Üstünde adın mı yazıyor?\n– Yazıyor.\n– Kötü yazmışsın, okunmuyor.',
  'Kimseye söyleme dedim, ona da kimseye söyleme demişsin.',
  'Sinirli değilim. Yüzümün boş hâli bu.',
  '– Bir şey mi oldu?\n– Yok.\n– Tamam.\n– Sormayacak mısın?',
  'Tost dediğin iki kişilik olmaz, o anlaşmazlıktır.',
  'Ben o fotoğrafta varım, sadece çeken benim.',
  '– Kuralı biliyor musun?\n– Kuralı değil, ruhunu biliyorum.',
  'Bu saatten sonra bana yakışmaz dedim, saat daha dörttü.',
  'Ona kızgın değilim ama selamımı biraz kısalttım.',
  '– Yardım lazım mı?\n– Bitti.\n– Tam geliyordum.',
  'Bana güven demiyorum, güvenmeme sebebini yaz diyorum.',
  'Arabayı uzağa park etmedim, sizi yakına topladım.',
  '– Kaç şeker?\n– Bıraktım ben şekeri.\n– Kaç?\n– İki.',
  'Haklısın ama bunu söyleyiş saatini beğenmedim.',
  'Herkes sussun, bir şey unutacağım.',
  'Üç kişi karar aldık, ikimizin haberi yok.',
  '– Açılışı kim yapacak?\n– Neyin açılışını?\n– Konunun.',
  'Ben kazanmak için oynamıyorum. Kaybedince söylüyorum bunu.',
  'O laf bana değildi biliyorum, yine de üstüme oturdu.',
  '– Telefonun niye kapalı?\n– Arayan olmuyordu, dinlendirdim.',
  'Bir şey diyeceğim ama ortam buna hazır değil. Işığı biraz kısın.',
  'Kahvaltıya çağırıp ekmeği bana aldırmak nedir?',
  '– Sen kimin tarafındasın?\n– Cam kenarının.',
  'Bunu büyütmeyelim dedik, şimdi toplantısı var.',
  'Eşyayı taşımadım ama taşınırken çok üzüldüm.',
  '– Şaka yaptım.\n– Kime?\n– İşte onu ayarlayamadım.',
  'Son kez söylüyorum. Bundan sonrakiler tekrar.',
  'Alınmadım, not aldım.',
  '– Bu ne kokusu?\n– Fikir pişiyor.\n– Altını kıs.',
  'Ben geldim diye kalkmayın, ben de oturmaya gelmedim. Neyse, oturayım.',
  'Zar bana karşı bir tavır içinde, bunu konuşmamız lazım.',
  '– Yolu biliyor musun?\n– Dönüşünü biliyorum.',
  'Emanet verdiğim tornavidayı değil, o günkü bakışını unutmam.',
  '– Tamam mıyız?\n– Tamamız.\n– Eksik kim o zaman?',
  'Garajda toplanalım dedik, garaj da bizi bekliyormuş gibi yaptı.',
];
const GUN = 86400000;
const TR = 3 * 3600000;
const tarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' });

export function gununSozu(an = Date.now()) {
  const gun = Math.floor((an + TR) / GUN);
  const metin = SOZLER[((gun % SOZLER.length) + SOZLER.length) % SOZLER.length];
  return { metin, tarih: tarih.format(an), yenile: (gun + 1) * GUN - TR };
}

export function sozKartiniKur(kart) {
  if (!kart) return;
  const alinti = kart.querySelector('blockquote');
  const dugme = kart.querySelector('button');
  const bilgi = kart.querySelector('[role=status]');
  let saat, uyari;
  function goster() {
    clearTimeout(saat);
    const soz = gununSozu();
    alinti.textContent = soz.metin;
    kart.querySelector('time').textContent = soz.tarih;
    saat = setTimeout(goster, Math.max(1, soz.yenile - Date.now()));
  }
  dugme.onclick = async () => {
    try {
      await navigator.clipboard.writeText(alinti.textContent);
      bilgi.textContent = 'Kopyalandı';
    } catch { bilgi.textContent = 'Sözü seçerek kopyalayabilirsin.'; }
    clearTimeout(uyari);
    uyari = setTimeout(() => { bilgi.textContent = ''; }, 2500);
  };
  goster();
  document.addEventListener('visibilitychange', goster);
  window.addEventListener('pageshow', goster);
  return () => {
    clearTimeout(saat); clearTimeout(uyari);
    document.removeEventListener('visibilitychange', goster);
    window.removeEventListener('pageshow', goster);
  };
}
