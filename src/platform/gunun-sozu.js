// Gerçek atasözleri, anonim türküler ve eski ozanların sözleri (telif süresi dolmuş): [söz, kimin]. Uydurma söz eklenmez.
// Aynı Türkiye gününde tüm cihazlar aynı sözü görür.
const SOZLER = [
  ['Dönen dönsün, ben dönmezem yolumdan.', 'Pir Sultan Abdal'],
  ['İyilik yap denize at, balık bilmezse Hâlik bilir.', 'Atasözü'],
  ['Selam verdim, rüşvet değildir deyü almadılar.', 'Fuzûlî'],
  ['Aslan yattığı yerden belli olur.', 'Atasözü'],
  ['Üç derdim var birbirinden seçilmez: bir ayrılık, bir yoksulluk, bir ölüm.', 'Karacaoğlan'],
  ['Bir elin nesi var, iki elin sesi var.', 'Atasözü'],
  ['Ya olduğun gibi görün, ya göründüğün gibi ol.', 'Mevlânâ'],
  ['Öfkeyle kalkan zararla oturur.', 'Atasözü'],
  ['Ben gelmedim dava için, benim işim sevi için. Dostun evi gönüllerdir, gönüller yapmaya geldim.', 'Yunus Emre'],
  ['Ateş düştüğü yeri yakar.', 'Atasözü'],
  ['Eline, diline, beline sahip ol.', 'Hacı Bektaş Veli'],
  ['Nerede birlik, orada dirlik.', 'Atasözü'],
  ['Söz ola kese savaşı, söz ola kestire başı.', 'Yunus Emre'],
  ['Su uyur, düşman uyumaz.', 'Atasözü'],
  ['Nush ile uslanmayanı etmeli tekdir, tekdir ile uslanmayanın hakkı kötektir.', 'Ziya Paşa'],
  ['Davul bile dengi dengine çalar.', 'Atasözü'],
  ['İlim ilim bilmektir, ilim kendin bilmektir.', 'Yunus Emre'],
  ['Sabreden derviş muradına ermiş.', 'Atasözü'],
  ['İncecikten bir kar yağar, tozar Elif Elif deyi.', 'Karacaoğlan'],
  ['Gülme komşuna, gelir başına.', 'Atasözü'],
  ['Sahipsiz olan memleketin batması haktır, sen sahip olursan bu vatan batmayacaktır.', 'Mehmet Âkif Ersoy'],
  ['Ava giden avlanır.', 'Atasözü'],
  ['Yahşi günde yâr yahşidir, yaman günde yetiş gardaş.', 'Atasözü'],
  ['Dost kara günde belli olur.', 'Atasözü'],
  ['Gelin tanış olalım, işi kolay kılalım, sevelim sevilelim, dünya kimseye kalmaz.', 'Yunus Emre'],
  ['Ferman padişahın, dağlar bizimdir.', 'Dadaloğlu'],
  ['Bir fincan kahvenin kırk yıl hatırı vardır.', 'Atasözü'],
  ['Şu dağlar kömürdendir, geçen gün ömürdendir.', 'Türkü'],
  ['Tüfek icat oldu, mertlik bozuldu.', 'Köroğlu'],
  ['Dost acı söyler.', 'Atasözü'],
  ['Dağ dağa kavuşmaz, insan insana kavuşur.', 'Atasözü'],
  ['Şu ellerin taşı hiç bana değmez, ille dostun gülü yaralar beni.', 'Pir Sultan Abdal'],
  ['Mal sahibi, mülk sahibi, hani bunun ilk sahibi? Mal da yalan, mülk de yalan, var biraz da sen oyalan.', 'Yunus Emre'],
  ['Kurt kışı geçirir ama yediği ayazı unutmaz.', 'Atasözü'],
  ['Üryan geldim, gene üryan giderim.', 'Karacaoğlan'],
  ['Bin dost az, bir düşman çok.', 'Atasözü'],
  ['Kara bahtım, kem talihim, taşa bassam iz olur.', 'Türkü'],
  ['Olmaya devlet cihanda bir nefes sıhhat gibi.', 'Kanuni Sultan Süleyman (Muhibbî)'],
  ['Yiğit düştüğü yerden kalkar.', 'Atasözü'],
  ['Ayinesi iştir kişinin, lafa bakılmaz.', 'Ziya Paşa'],
  ['Yalnız taş duvar olmaz.', 'Atasözü'],
  ['Bir kez gönül yıktın ise, bu kıldığın namaz değil.', 'Yunus Emre'],
  ['Arkadaşını söyle, sana kim olduğunu söyleyeyim.', 'Atasözü'],
  ['İncinsen de incitme.', 'Hacı Bektaş Veli'],
  ['Az veren candan, çok veren maldan.', 'Atasözü'],
];
const GUN = 86400000;
const TR = 3 * 3600000;
const tarih = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' });

export function gununSozu(an = Date.now()) {
  const gun = Math.floor((an + TR) / GUN);
  const [metin, kimin] = SOZLER[((gun % SOZLER.length) + SOZLER.length) % SOZLER.length];
  return { metin, kimin, tarih: tarih.format(an), yenile: (gun + 1) * GUN - TR };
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
    alinti.textContent = soz.metin; kart.querySelector('cite').textContent = soz.kimin;
    kart.querySelector('time').textContent = soz.tarih;
    saat = setTimeout(goster, Math.max(1, soz.yenile - Date.now()));
  }
  dugme.onclick = async () => {
    try {
      await navigator.clipboard.writeText(`${alinti.textContent} (${kart.querySelector('cite').textContent})`);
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
