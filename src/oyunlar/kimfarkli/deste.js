// Kim Farklı? ve Ajan Sensin — hazır kelime çiftleri. Komik ve tanıdık anlar; ilk ipuçları ikisine de uyar, sohbet ilerledikçe fark çıkar.
// Satır biçimi: kategori|kelime1|kelime2

const HAM = `
Garaj|Sahte okey|Gösterge taşı
Garaj|Kural uydurmak|Kural kitabına bakmak
Garaj|Mangal ustası|Mangal danışmanı
Garaj|Mangal kömürü|Torba buz
Garaj|Katlanır sandalye|Plastik tabure
Garaj|Garaj kanepesi|Balkon sediri
Garaj|Halı saha grubu|Okey grubu
Garaj|Penaltı beklemek|Ofsayt itirazı
Garaj|Mağlubiyet bahanesi|Rövanş talebi
Garaj|Hesabı bölüşmek|Kaybedene ödetmek
Garaj|İskambil karıştırmak|Okey taşı dizmek
Garaj|Kumarhane|Borsa
Garaj|Kötü kaybeden|Kötü kazanan
Garaj|Halı saha kalecisi|Halı saha forveti
Garaj|Karaoke|Konser
Garaj|Tavla|Evlilik
Garaj|Mangal|Nargile
Garaj|Süper kahraman|Anne
Garaj|Uzaylı|Turist
Garaj|Gizli ajan|Meraklı komşu
Garaj|Korsan|Balıkçı
Garaj|Sihirbaz|Dolandırıcı
Garaj|Hapishane|Yatılı okul
Garaj|Okey masası|Grup terapisi
Garaj|Halı saha maçı|Düğün
Garaj|Mangal dumanı|Dedikodu
Bahane|Şarjım bitti|Telefonum sessizdeydi
Bahane|Trafik vardı|Park bulamadım
Bahane|Yarın spordayım|Pazartesi kursa başlıyorum
Bahane|Bir çay içelim|İki dakika konuşalım
Bahane|Üşendim|Uyuyakalmışım
Bahane|Şifremi unuttum|Hesabım kilitlendi
Bahane|Televizyonu kapatma|Ben uyumuyorum
Bahane|Beş dakika gecikeceğim|Bensiz başlayın
Bahane|Sadece tadına bakacağım|Yarısını yerim
Bahane|Alarm|Horoz
Bahane|Spor salonu üyeliği|Gitar kursu
Ev hâli|Yer yatağı|Açılır kanepe
Ev hâli|Tek kalan çorap|Kaybolan terlik
Ev hâli|Kumandayı aramak|Gözlüğü aramak
Ev hâli|Alarmı ertelemek|Beş dakika kestirmek
Ev hâli|Ütüyü kontrol etmek|Ocağı kontrol etmek
Ev hâli|Dondurma kutusunda sarma|Yoğurt kabında çorba
Ev hâli|Bisküvi kutusunda dikiş seti|Poşet dolu poşet
Ev hâli|Robot süpürge|Şarjlı süpürge
Ev hâli|Matkap sesi|Mobilya sürükleme sesi
Ev hâli|Topuklu komşu|Evde ip atlayan komşu
Ev hâli|Duşta şarkı söylemek|Aynada konser vermek
Ev hâli|Kombi derecesi|Klima ayarı
Ev hâli|Sandalye dolusu kıyafet|Koşu bandında çamaşır
Ev hâli|Pijama|Eşofman
Ev hâli|Ev sahibi|Apartman yöneticisi
Ev hâli|Asansör|Deneme kabini
Ev hâli|Elektrik kesintisi|Su kesintisi
Ev hâli|Hamam böceği|Fare
Ev hâli|Sivrisinek|Üst komşu
Ev hâli|Robot süpürge|Acemi şoför
Ev hâli|Çamaşır makinesi|Gece kulübü
Ev hâli|Düdüklü tencere|Maç hakemi
Ev hâli|Şemsiye|Yağmurluk
Ev hâli|Yastık|Yorgan
Ev hâli|Gözlük|Lens
Ev hâli|Saat|Bileklik
Ev hâli|Cüzdan|Kartlık
Ev hâli|Sırt çantası|Bavul
Ev hâli|Mum|Fener
Ev hâli|Çatal|Kaşık
Ev hâli|Kulaklık|Hoparlör
Ev hâli|Kumanda|Joystick
Ev hâli|Terlik|Sandalet
Ev hâli|Atkı|Bere
Ev hâli|Şampuan|Duş jeli
Ev hâli|Havlu|Bornoz
Ev hâli|Battaniye|Pike
Ev hâli|Halı|Kilim
Ev hâli|Tencere|Tava
Ev hâli|Bıçak|Makas
Ev hâli|Anahtar|Kilit
Ev hâli|Şarj aleti|Powerbank
Ev hâli|Eldiven|Çorap
Ev hâli|Ütü|Saç kurutma makinesi
Ev hâli|Süpürge|Paspas
Ev hâli|Çaydanlık|Cezve
Telefon|Yanlış gruba yazmak|Yanlış kişiyi aramak
Telefon|Sesli mesaj|Cepten yanlışlıkla arama
Telefon|Grubu sessize almak|Gruptan çıkmak
Telefon|Tek tik|Çift mavi tik
Telefon|Random atmak|Gülücük koymak
Telefon|Yazıyor bildirimi|Çevrim içi durumu
Telefon|Ön kamera|Boy aynası
Telefon|Eski sevgili|Platonik aşk
Telefon|Stalk|Dedikodu
Telefon|Selfie|Vesikalık
Telefon|Aile grubu|Apartman grubu
Telefon|Görüldü atmak|Meşgule atmak
Telefon|İlk mesaj|İlk buluşma
Telefon|Selfie çubuğu|Olta
Telefon|Navigasyon|Arkadaki kayınvalide
Telefon|Instagram|TikTok
Telefon|WhatsApp|Telegram
Telefon|Netflix|YouTube
Telefon|Spotify|Radyo
Telefon|ChatGPT|Google
Telefon|PlayStation|Xbox
Telefon|Selfie|Story
Telefon|Android|iPhone
Telefon|Wi-Fi|Bluetooth
Telefon|Trendyol|Hepsiburada
Telefon|Yemeksepeti|Getir
Telefon|PUBG|Fortnite
Telefon|Minecraft|Roblox
Telefon|QR kod|Barkod
Telefon|Emoji|Sticker
Telefon|Podcast|Sesli kitap
Misafirlik|Misafir terliği|Otel terliği
Misafirlik|Altın günü|Beş çayı
Misafirlik|Düğün konvoyu|Maç konvoyu
Misafirlik|Düğün pilavı|Düğün pastası
Misafirlik|Aile fotoğrafı|Sınıf fotoğrafı
Misafirlik|Akraba sorgusu|Mezunlar buluşması
Misafirlik|Kolonya ikramı|Çikolata ikramı
Misafirlik|Kına gecesi|Bekârlığa veda
Misafirlik|Enişte|Dayı
Misafirlik|Kaynana|Görümce
Misafirlik|Halay|Horon
Misafirlik|Çeyrek altın|Bilezik
Misafirlik|Kolonya|Islak mendil
Yiyecek|Son dilim pizza|Son köfte
Yiyecek|Lahmacun|Çiğ köfte dürüm
Yiyecek|Sanayi tostu|Okul tostu
Yiyecek|Islak hamburger|Kumru
Yiyecek|Ekmek arası döner|Pilav üstü döner
Yiyecek|Seyyar pilavcı|Seyyar midyeci
Yiyecek|Köfte ekmek|Balık ekmek
Yiyecek|Açık büfe kahvaltı|Serpme kahvaltı
Yiyecek|Menemene soğan|Pizzaya ananas
Yiyecek|Tencere dibi|Tepsi köşesi
Yiyecek|Dubai çikolatası|Fıstıklı soğuk baklava
Yiyecek|Ketçap lekesi|Çay lekesi
Yiyecek|Cips|Çekirdek
Yiyecek|Turşu suyu|Şalgam
Yiyecek|Islak kek|Mozaik pasta
Yiyecek|Patlamış mısır|Havai fişek
Yiyecek|Simit|Poğaça
Yiyecek|Lahmacun|Pide
Yiyecek|Baklava|Künefe
Yiyecek|Mantı|Ravioli
Yiyecek|Sucuk|Pastırma
Yiyecek|Menemen|Omlet
Yiyecek|İskender|Hünkar beğendi
Yiyecek|Köfte|Hamburger
Yiyecek|Lokum|Pişmaniye
Yiyecek|Kumpir|Patates kızartması
Yiyecek|Çiğ köfte|İçli köfte
Yiyecek|Waffle|Krep
Yiyecek|Bal|Pekmez
Yiyecek|Zeytin|Turşu
Yiyecek|Ayran|Kefir
Yiyecek|Çay|Kahve
Yiyecek|Türk kahvesi|Espresso
Yiyecek|Salep|Sıcak çikolata
Yiyecek|Boza|Şalgam
Yiyecek|Limonata|Ice tea
Yiyecek|Kola|Gazoz
Yiyecek|Sarma|Dolma
Yiyecek|Cheesecake|Tiramisu
Yiyecek|Makarna|Erişte
Yiyecek|Çikolata|Gofret
Yiyecek|Karpuz|Kavun
Yiyecek|Aşure|Güllaç
Yiyecek|Hamsi|Sardalya
Yiyecek|Midye|İstiridye
Yiyecek|Nugget|Çıtır tavuk
Yiyecek|Bira|Şarap
Yiyecek|Meyve suyu|Smoothie
Yiyecek|Enerji içeceği|Protein shake
İş|Açık unutulan mikrofon|Açık unutulan kamera
İş|İzin istemek|Zam istemek
İş|Patronla asansör|Patronla öğle yemeği
İş|Stajyerin ilk günü|Müdürün ilk günü
İş|Sunumda donmak|Sözlüde tutulmak
İş|Uzayan toplantı|Bitmeyen eğitim
İş|İş görüşmesi|Vize görüşmesi
İş|Masada uyuklamak|Serviste uyuklamak
İş|Patron|Müstakbel kayınvalide
İş|Toplantı|Terapi
İş|İstifa|Ayrılık
İş|Stajyer|Ofis yazıcısı
İş|Kartvizit|Düğün davetiyesi
İş|Fotokopi makinesi|Papağan
İş|İş görüşmesi|İlk buluşma
İş|Doktor|Hemşire
İş|Polis|Bekçi
İş|Avukat|Hakim
İş|Pilot|Hostes
İş|Aşçı|Garson
İş|Öğretmen|Müdür
İş|Fotoğrafçı|Kameraman
İş|Youtuber|Influencer
İş|DJ|Şarkıcı
İş|İtfaiyeci|Ambulans şoförü
İş|Veteriner|Hayvan bakıcısı
İş|Tesisatçı|Elektrikçi
İş|Taksici|Dolmuş şoförü
İş|Kasap|Manav
İş|Terzi|Modacı
İş|Yazılımcı|Hacker
İş|Astronot|Astronom
İş|Futbolcu|Teknik direktör
İş|Oyuncu|Sunucu
İş|Kurye|Kargocu
Alışveriş|Kargoyu takip etmek|Kuryeyi haritada izlemek
Alışveriş|En kısa kuyruk|Yeni açılan kasa
Alışveriş|Tadım standı|Parfüm standı
Alışveriş|Son fiyat sormak|Takas teklif etmek
Alışveriş|Artan vida|Eksik parça
Alışveriş|Kurulum kılavuzu|Montaj videosu
Alışveriş|Semt pazarı|Bit pazarı
Alışveriş|Kasiyer|Garson
Alışveriş|Berber|Taksi şoförü
Alışveriş|Çakma çanta|Taklit parfüm
Gezme|Yanlış otobüse binmek|Yanlış durakta inmek
Gezme|Dolmuşta para uzatmak|Dolmuşta para üstü istemek
Gezme|Cam kenarı kavgası|Ön koltuk kavgası
Gezme|Taksimetreyi izlemek|Benzin göstergesini izlemek
Gezme|Park yeri tutmak|Masa kapmak
Gezme|Yokuşta kalkış|Dar sokakta dönüş
Gezme|Uzun far yakmak|Selektör yapmak
Gezme|Otoyol gişesi|Otopark çıkışı
Gezme|Sabah uçuşu|Gece otobüsü
Gezme|Bavula oturmak|Bavulu tartmak
Gezme|Açık büfe kuyruğu|Mangal sırası
Gezme|Havluyla yer tutmak|Sahile çadır kurmak
Gezme|Denize yavaş girmek|Denize koşarak girmek
Gezme|Deniz yatağı|Şişme simit
Gezme|Çadır kurmak|Şemsiye dikmek
Gezme|Magnet koleksiyonu|Deniz kabuğu koleksiyonu
Gezme|Tekne turu|Vapur gezisi
Gezme|Muavin|Hostes
Gezme|Trafik polisi|Zabıta
Gezme|Ehliyet sınavı|Üniversite sınavı
Gezme|Tofaş Şahin|Vosvos
Gezme|Şezlong|Hamak
Gezme|Tatil aşkı|Yaz dizisi
Gezme|Hostel|Öğrenci evi
Gezme|Her şey dahil otel|Anne evi
Gezme|Kafe|Pastane
Gezme|Hastane|Eczane
Gezme|Kütüphane|Kitapçı
Gezme|Sinema|Tiyatro
Gezme|Plaj|Havuz
Gezme|Otel|Pansiyon
Gezme|Havalimanı|Otogar
Gezme|Market|Bakkal
Gezme|Düğün salonu|Balo salonu
Gezme|Spor salonu|Halı saha
Gezme|Kuaför|Berber
Gezme|Hamam|Sauna
Gezme|Lunapark|Su parkı
Gezme|Kamp alanı|Mesire yeri
Gezme|İstanbul|İzmir
Gezme|Antalya|Muğla
Gezme|Eskişehir|Bursa
Gezme|Paris|Roma
Gezme|Müze|Sanat galerisi
Gezme|Meyhane|Pub
Gezme|Gece kulübü|Karaoke
Gezme|AVM|Outlet
Gezme|Banka|PTT
Gezme|Mahkeme|Karakol
Gezme|Yurt|Kışla
Gezme|Mağara|Tünel
Gezme|Benzinlik|Oto yıkama
Gezme|Çiftlik|Ahır
Gezme|Bowling salonu|Bilardo salonu
Gezme|Ankara|Konya
Gezme|Trabzon|Rize
Gezme|Gaziantep|Hatay
Gezme|Kapadokya|Pamukkale
Gezme|Bodrum|Marmaris
Gezme|New York|Los Angeles
Gezme|Tokyo|Seul
Gezme|Venedik|Floransa
Ekran|Dublaj seçmek|Altyazı açmak
Ekran|Reklam müziği|Dizi müziği
Ekran|Viral dans|Şarkı taklidi
Ekran|Kedi videosu|Bebek videosu
Ekran|Yapay zekâya sormak|Foruma yazmak
Ekran|Finali söylemek|Fragmanı anlatmak
Ekran|Canlı yayın kazası|Kamera arkası şakası
Ekran|Korku filmi|Kredi kartı ekstresi
Ekran|Türk dizisi|Komşu kavgası
Ekran|Magazin programı|Akraba ziyareti
Ekran|Hava durumu|Maç tahmini
Ekran|Influencer|Pazarcı
Ekran|Survivor|Askerlik
Ekran|Kamera şakası|Sürpriz parti
Ekran|Harry Potter|Yüzüklerin Efendisi
Ekran|Batman|Örümcek Adam
Ekran|Kurtlar Vadisi|Ezel
Ekran|Şahan Gökbakar|Cem Yılmaz
Ekran|Tarkan|Kenan Doğulu
Ekran|Sezen Aksu|Ajda Pekkan
Ekran|Eurovision|O Ses Türkiye
Ekran|Survivor|MasterChef
Ekran|Keloğlan|Nasreddin Hoca
Ekran|Noel Baba|Kardan adam
Ekran|Vampir|Zombi
Ekran|Şövalye|Samuray
Ekran|Sihirbaz|Palyaço
Ekran|Tom ve Jerry|Silvester ve Tweety
Ekran|Kırmızı Başlıklı Kız|Pamuk Prenses
Ekran|Külkedisi|Uyuyan Güzel
Ekran|Aslan Kral|Madagaskar
Ekran|Squid Game|La Casa de Papel
Ekran|Friends|How I Met Your Mother
Ekran|Behzat Ç|Arka Sokaklar
Ekran|Aşk-ı Memnu|Binbir Gece
Ekran|Recep İvedik|Eyyvah Eyvah
Ekran|Kemal Sunal|Şener Şen
Ekran|Barış Manço|Cem Karaca
Ekran|Joker|Darth Vader
Ekran|Superman|Iron Man
Hayat|Düğün takısı|Karne hediyesi
Hayat|Kopya kâğıdı|Aşk mektubu
Hayat|Veli toplantısı|Mahkeme
Hayat|Karne|Kredi notu
Hayat|Düğün salonu|Spor salonu
Hayat|Pazar günü|Emeklilik
Hayat|Bebek|Otel müşterisi
Hayat|Düğün fotoğrafçısı|Teknik direktör
Hayat|Okul müdürü|Maç hakemi
Hayat|Düğün|Nişan
Hayat|Doğum günü|Yılbaşı
Hayat|Sınav|Mülakat
Hayat|Taşınma|Ev tadilatı
Hayat|Kahvaltı|Brunch
Hayat|Kar|Dolu
Hayat|Rüya|Kabus
Hayat|Ayrılık|Kavga
Hayat|Hediye|Sürpriz
Hayat|Mezuniyet|Karne günü
Hayat|Piknik|Mangal
Hayat|Kamp|Karavan
Hayat|Her şey dahil|Yarım pansiyon
Hayat|Ev partisi|Kulüp gecesi
Hayat|Kredi kartı|Banka kartı
Hayat|Kira|Aidat
Hayat|Gün batımı|Gün doğumu
Hayat|Mesai|Nöbet
Hayat|Randevu|Flört
Hayat|Alışkanlık|Hobi
Hayat|Pişmanlık|Utanç
Hayat|Sır|İtiraf
Hayvan|Penguen|Damat
Hayvan|Tavus kuşu|Gelin
Hayvan|Koala|Yeni sevgili
Hayvan|Baykuş|Gece bekçisi
Hayvan|Papağan|Küçük kardeş
Hayvan|Köstebek|Metro
Hayvan|Kurt|Köpek
Hayvan|Timsah|Kertenkele
Hayvan|Yunus|Balina
Hayvan|Eşek|Katır
Hayvan|Koyun|Keçi
Hayvan|Kelebek|Güve
Hayvan|Arı|Eşek arısı
Hayvan|Penguen|Fok
Hayvan|Ahtapot|Kalamar
Hayvan|Kaplumbağa|Salyangoz
Hayvan|Zürafa|Deve
Hayvan|Fil|Gergedan
Hayvan|Ayı|Panda
Hayvan|Maymun|Goril
Hayvan|Tilki|Çakal
Hayvan|Sincap|Fare
Hayvan|Güvercin|Martı
Hayvan|Papağan|Muhabbet kuşu
Hayvan|Horoz|Tavuk
Hayvan|Flamingo|Leylek
Hayvan|Sivrisinek|Karasinek
Hayvan|Örümcek|Akrep
Hayvan|Yengeç|Istakoz
Hayvan|At|Zebra
Spor|Basketbol|Voleybol
Spor|Tenis|Masa tenisi
Spor|Yüzme|Su topu
Spor|Boks|Güreş
Spor|Kayak|Snowboard
Spor|Penaltı|Serbest vuruş
Spor|Kaleci|Defans
Spor|Derbi|Final
Spor|Galatasaray|Fenerbahçe
Spor|Messi|Ronaldo
Spor|Pilates|Yoga
Spor|Okçuluk|Atıcılık
Spor|Formula 1|MotoGP
Spor|Ofsayt|Faul
Spor|Korner|Taç atışı
Spor|Olimpiyat|Paralimpik
Spor|Kobe Bryant|Michael Jordan
Spor|Dalış|Sörf
`;

export const CIFTLER = HAM.trim().split('\n').map((s) => {
  const [kategori, a, b] = s.split('|').map((x) => x.trim());
  return { kategori, cift: [a, b] };
});

export const KATEGORILER = [...new Set(CIFTLER.map((c) => c.kategori))];
