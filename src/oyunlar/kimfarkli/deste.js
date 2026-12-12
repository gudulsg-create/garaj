// Kim Farklı? — hazır kelime çiftleri. Kolay olmasın diye birbirine çok yakın, ipucuları büyük ölçüde örtüşen çiftler.
// Satır biçimi: kategori|kelime1|kelime2

const HAM = `
Yiyecek|Simit|Poğaça
Yiyecek|Lahmacun|Pide
Yiyecek|Baklava|Künefe
Yiyecek|Döner|Dürüm
Yiyecek|Mantı|Ravioli
Yiyecek|Sucuk|Pastırma
Yiyecek|Kokoreç|Uykuluk
Yiyecek|Menemen|Omlet
Yiyecek|İskender|Hünkar beğendi
Yiyecek|Köfte|Hamburger
Yiyecek|Börek|Gözleme
Yiyecek|Sütlaç|Kazandibi
Yiyecek|Lokum|Pişmaniye
Yiyecek|Kumpir|Patates kızartması
Yiyecek|Çiğ köfte|İçli köfte
Yiyecek|Tost|Sandviç
Yiyecek|Pizza|Calzone
Yiyecek|Waffle|Krep
Yiyecek|Dondurma|Milkshake
Yiyecek|Kaşar|Beyaz peynir
Yiyecek|Bal|Pekmez
Yiyecek|Zeytin|Turşu
İçecek|Ayran|Kefir
İçecek|Çay|Kahve
İçecek|Türk kahvesi|Espresso
İçecek|Salep|Sıcak çikolata
İçecek|Boza|Şalgam
İçecek|Limonata|Ice tea
İçecek|Rakı|Uzo
İçecek|Kola|Gazoz
Hayvan|Kurt|Köpek
Hayvan|Kaplan|Leopar
Hayvan|Timsah|Kertenkele
Hayvan|Yunus|Balina
Hayvan|Tavşan|Hamster
Hayvan|Kartal|Şahin
Hayvan|Eşek|Katır
Hayvan|Koyun|Keçi
Hayvan|Kelebek|Güve
Hayvan|Arı|Eşek arısı
Hayvan|Penguen|Fok
Hayvan|Ahtapot|Kalamar
Hayvan|Kaplumbağa|Salyangoz
Mekan|Kafe|Pastane
Mekan|Hastane|Eczane
Mekan|Kütüphane|Kitapçı
Mekan|Sinema|Tiyatro
Mekan|Plaj|Havuz
Mekan|Otel|Pansiyon
Mekan|Havalimanı|Otogar
Mekan|Market|Bakkal
Mekan|Okul|Dershane
Mekan|Düğün salonu|Balo salonu
Mekan|Spor salonu|Halı saha
Mekan|Kuaför|Berber
Mekan|Hamam|Sauna
Mekan|Lunapark|Su parkı
Mekan|Kamp alanı|Mesire yeri
Eşya|Şemsiye|Yağmurluk
Eşya|Yastık|Yorgan
Eşya|Kalem|Pastel boya
Eşya|Gözlük|Lens
Eşya|Saat|Bileklik
Eşya|Cüzdan|Kartlık
Eşya|Sırt çantası|Bavul
Eşya|Ayna|Makyaj aynası
Eşya|Mum|Fener
Eşya|Bardak|Fincan
Eşya|Çatal|Kaşık
Eşya|Kulaklık|Hoparlör
Eşya|Kumanda|Joystick
Eşya|Terlik|Sandalet
Eşya|Atkı|Bere
Teknoloji|Instagram|TikTok
Teknoloji|WhatsApp|Telegram
Teknoloji|Netflix|YouTube
Teknoloji|Tablet|Laptop
Teknoloji|Spotify|Radyo
Teknoloji|ChatGPT|Google
Teknoloji|PlayStation|Xbox
Teknoloji|Selfie|Story
Spor|Futbol|Rugby
Spor|Basketbol|Voleybol
Spor|Tenis|Masa tenisi
Spor|Yüzme|Su topu
Spor|Boks|Güreş
Spor|Kayak|Snowboard
Spor|Bisiklet|Spinning
Spor|Penaltı|Serbest vuruş
Spor|Kaleci|Defans
Spor|Derbi|Final
Spor|Galatasaray|Fenerbahçe
Spor|Beşiktaş|Trabzonspor
Spor|Messi|Ronaldo
Meslek|Doktor|Hemşire
Meslek|Diş hekimi|Göz doktoru
Meslek|Polis|Bekçi
Meslek|Avukat|Hakim
Meslek|Pilot|Hostes
Meslek|Aşçı|Garson
Meslek|Öğretmen|Müdür
Meslek|Mimar|Mühendis
Meslek|Fotoğrafçı|Kameraman
Meslek|Youtuber|Influencer
Meslek|DJ|Şarkıcı
Meslek|İtfaiyeci|Ambulans şoförü
Hayat|Düğün|Nişan
Hayat|Doğum günü|Yılbaşı
Hayat|Bayram|Tatil
Hayat|Ramazan Bayramı|Kurban Bayramı
Hayat|Sınav|Mülakat
Hayat|Askerlik|Yatılı okul
Hayat|Taşınma|Ev tadilatı
Hayat|Kahvaltı|Brunch
Hayat|Sahur|İftar
Hayat|Kar|Dolu
Hayat|Şimşek|Yıldırım
Hayat|Rüya|Kabus
Hayat|Ayrılık|Kavga
Hayat|Dedikodu|Yalan
Hayat|Hediye|Sürpriz
Kültür|Harry Potter|Yüzüklerin Efendisi
Kültür|Batman|Örümcek Adam
Kültür|Kurtlar Vadisi|Ezel
Kültür|Şahan Gökbakar|Cem Yılmaz
Kültür|Tarkan|Kenan Doğulu
Kültür|Sezen Aksu|Ajda Pekkan
Kültür|Eurovision|O Ses Türkiye
Kültür|Survivor|MasterChef
Kültür|Keloğlan|Nasreddin Hoca
Kültür|Noel Baba|Kardan adam
Kültür|Vampir|Zombi
Kültür|Şövalye|Samuray
Kültür|Sihirbaz|Palyaço
Kültür|Mona Lisa|Çığlık
Şehir|İstanbul|İzmir
Şehir|Antalya|Muğla
Şehir|Eskişehir|Bursa
Şehir|Paris|Roma
Şehir|Londra|Amsterdam
Şehir|Dubai|Doha
`;

export const CIFTLER = HAM.trim().split('\n').map((s) => {
  const [kategori, a, b] = s.split('|').map((x) => x.trim());
  return { kategori, cift: [a, b] };
});

export const KATEGORILER = [...new Set(CIFTLER.map((c) => c.kategori))];
