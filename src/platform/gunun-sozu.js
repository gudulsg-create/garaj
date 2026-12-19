// Garaj için yazılmış sözler. Aynı Türkiye gününde tüm cihazlar aynı sözü görür.
const SOZLER = [
  'Bir dostun kapısını çalmak için kötü bir gün bekleme.',
  'Masaya bir sandalye daha çekmek de bir davettir.',
  'Kendine verdiğin küçük sözleri de tut.',
  'En iyi hamlen bazen elindeki taşı bir kez daha düşünmektir.',
  'Birlikte gülünce en uzun yolun bile bir kestirmesi olur.',
  'İyi bir soru, uzun bir sessizliğe değebilir.',
  'Bugün birine, onda sevdiğin bir şeyi söyle.',
  'Bir oyunun en güzel yanı, ertesi gün hâlâ anlatılan yeridir.',
  'Yarım saatini ayırdığın biri, o yarım saati yıllarca hatırlayabilir.',
  'Bir fikrin değiştiyse öğrendiğin şeyi de kutla.',
  'Sabır, sıra başkasındayken de oyunu görebilmektir.',
  'Bir masada herkes konuşuyorsa biraz da sen dinle.',
  'Özür dilerken son cümleyi kısa tut.',
  'Bazen iki arkadaşın arasındaki bütün mesafe bir telefon kadardır.',
  'Yanlışını ilk gören sen olursan ilk düzelten de sen olabilirsin.',
  'Oyuna yeni katılanın ilk elini sen kolaylaştır.',
  'Bir işi öğrenirken kendine acemi olma hakkı ver.',
  'Çayı tazelemek, bazen biraz daha kal demenin en güzel yoludur.',
  'Kazandığın gün rakibinin iyi oynadığı eli de hatırla.',
  'İyi bir arkadaş, anlattığın hikâyenin devamını haftalar sonra sorar.',
  'Bugün başlamanın ödülünü yarın bir gün ileride olarak alırsın.',
  'Birinin yükünü hafifletmek için bazen tek bir poşeti tutmak yeter.',
  'Sıra sana geldiğinde, senden öncekinin bıraktığı yeri de düşün.',
  'Hatır sormanın takvimi yoktur.',
  'Bir oyunu yeniden kurmak, kaybetmeyi öğrenmenin güzel bir yoludur.',
  'En küçük masada bile yeni bir hikâyeye yer açılır.',
  'Elindeki son taşı koymadan önce masanın keyfini çıkar.',
  'Birinin sözünü tamamlamadan dinlemek de inceliktir.',
  'Yapamadığın ilk denemeyi sakla. Bir gün ne kadar ilerlediğini gösterir.',
  'Dostluğun en güzel sesi, kapıdan girince adının sevinçle söylenmesidir.',
  'Aceleyle verdiğin cevabı, bazen bir nefes değiştirir.',
  'İyi bir takımda herkes birbirinin en iyi hamlesini bilir.',
  'Bugün bir işi, yarınki halin sana teşekkür edecek kadar ilerlet.',
  'Küçük bir iyiliğin kime kadar ulaşacağını önceden bilemezsin.',
  'Bir dostunla aynı masada yıllar sonra bile kaldığın yerden başlayabilirsin.',
  'İlk adımın küçük olması, gideceğin yeri küçültmez.',
  'Bir başkasına öğretirken kendi eksiklerini de görürsün.',
  'Güzel bir günü fark etmek için bitmesini bekleme.',
  'Herkesin bildiği bir oyunda bile her masa başka bir şey öğretir.',
  'Sana vakit ayıran birine, acele etmeden teşekkür et.',
  'Dinlenmek için her şeyi bitirmeyi beklersen kendine sıra gelmez.',
  'Kaybettiğin bir elden öğrendiğin şey, bir sonraki elde yanında oturur.',
  'İlk selamı veren, iki kişinin de çekingenliğini yenmiş olur.',
  'Dostlarla geçen bir akşamın skorunu kimse tutmaz.',
  'Küçük bir cesaret bazen bütün masayı güldüren ilk şakadır.',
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
