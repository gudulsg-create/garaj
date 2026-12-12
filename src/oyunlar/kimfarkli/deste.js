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
Yiyecek|Mercimek çorbası|Ezogelin
Yiyecek|Karnıyarık|İmam bayıldı
Yiyecek|Sarma|Dolma
Yiyecek|Cacık|Haydari
Yiyecek|Hummus|Babagannuş
Yiyecek|Şiş kebap|Adana kebap
Yiyecek|Cheesecake|Tiramisu
Yiyecek|Brownie|Kek
Yiyecek|Kruvasan|Açma
Yiyecek|Makarna|Erişte
Yiyecek|Pilav|Bulgur pilavı
Yiyecek|Mısır|Patlamış mısır
Yiyecek|Çikolata|Gofret
Yiyecek|Cips|Kraker
Yiyecek|Elma|Armut
Yiyecek|Çilek|Ahududu
Yiyecek|Karpuz|Kavun
Yiyecek|Portakal|Mandalina
Yiyecek|Fındık|Badem
Yiyecek|Kuru üzüm|Kuru kayısı
Yiyecek|Tereyağı|Margarin
Yiyecek|Yoğurt|Kaymak
Yiyecek|İrmik helvası|Revani
Yiyecek|Aşure|Güllaç
Yiyecek|Lokma|Tulumba
Yiyecek|Ekmek|Lavaş
Yiyecek|Tavuk şiş|Tavuk kanat
Yiyecek|Hamsi|Sardalya
Yiyecek|Levrek|Çipura
Yiyecek|Midye|İstiridye
Yiyecek|Sushi|Onigiri
Yiyecek|Nugget|Çıtır tavuk
Yiyecek|Taco|Burrito
Yiyecek|Granola|Müsli
Yiyecek|Reçel|Marmelat
İçecek|Maden suyu|Soda
İçecek|Bira|Şarap
İçecek|Votka|Cin
İçecek|Viski|Konyak
İçecek|Nescafe|Filtre kahve
İçecek|Latte|Cappuccino
İçecek|Ihlamur|Adaçayı
İçecek|Meyve suyu|Smoothie
İçecek|Frappe|Iced latte
İçecek|Enerji içeceği|Protein shake
İçecek|Süt|Çikolatalı süt
İçecek|Vişne suyu|Şerbet
Hayvan|Aslan|Puma
Hayvan|Kedi|Vaşak
Hayvan|Zürafa|Deve
Hayvan|Fil|Gergedan
Hayvan|Su aygırı|Manda
Hayvan|Ayı|Panda
Hayvan|Maymun|Goril
Hayvan|Şempanze|Orangutan
Hayvan|Tilki|Çakal
Hayvan|Sincap|Fare
Hayvan|Güvercin|Martı
Hayvan|Serçe|Saka kuşu
Hayvan|Papağan|Muhabbet kuşu
Hayvan|Horoz|Tavuk
Hayvan|Ördek|Kaz
Hayvan|Flamingo|Leylek
Hayvan|Baykuş|Yarasa
Hayvan|Yılan|Engerek
Hayvan|Kurbağa|Semender
Hayvan|Karınca|Termit
Hayvan|Sivrisinek|Karasinek
Hayvan|Örümcek|Akrep
Hayvan|Köpekbalığı|Orka
Hayvan|Ton balığı|Somon
Hayvan|Yengeç|Istakoz
Hayvan|İnek|Boğa
Hayvan|Geyik|Ceylan
Hayvan|At|Zebra
Mekan|Cami|Kilise
Mekan|Müze|Sanat galerisi
Mekan|Park|Bahçe
Mekan|Restoran|Lokanta
Mekan|Meyhane|Pub
Mekan|Gece kulübü|Karaoke
Mekan|Büfe|Kantin
Mekan|Çarşı|Pazar
Mekan|AVM|Outlet
Mekan|Banka|PTT
Mekan|Belediye|Valilik
Mekan|Mahkeme|Karakol
Mekan|Üniversite|Lise
Mekan|Anaokulu|Kreş
Mekan|Yurt|Kışla
Mekan|Villa|Apartman
Mekan|Yayla|Köy
Mekan|Göl|Nehir
Mekan|Dağ|Tepe
Mekan|Mağara|Tünel
Mekan|Çöl|Bozkır
Mekan|Kale|Saray
Mekan|Çeşme|Şadırvan
Mekan|Köprü|İskele
Mekan|Metro|Tramvay
Mekan|Benzinlik|Oto yıkama
Mekan|Çiftlik|Ahır
Mekan|Mezarlık|Türbe
Mekan|Bowling salonu|Bilardo salonu
Mekan|Konser salonu|Opera
Eşya|Tarak|Fırça
Eşya|Diş fırçası|Misvak
Eşya|Şampuan|Duş jeli
Eşya|Sabun|Deterjan
Eşya|Havlu|Bornoz
Eşya|Çarşaf|Nevresim
Eşya|Battaniye|Pike
Eşya|Halı|Kilim
Eşya|Perde|Jaluzi
Eşya|Vazo|Saksı
Eşya|Tabak|Kase
Eşya|Tencere|Tava
Eşya|Bıçak|Makas
Eşya|Tornavida|Pense
Eşya|Silgi|Düzeltme kalemi
Eşya|Defter|Ajanda
Eşya|Mendil|Peçete
Eşya|Anahtar|Kilit
Eşya|Şarj aleti|Powerbank
Eşya|Fotoğraf makinesi|Polaroid
Eşya|Kolye|Küpe
Eşya|Yüzük|Alyans
Eşya|Şapka|Kasket
Eşya|Kemer|Kravat
Eşya|Eldiven|Çorap
Eşya|Mont|Kaban
Eşya|Gömlek|Tişört
Eşya|Ütü|Saç kurutma makinesi
Eşya|Süpürge|Paspas
Eşya|Çaydanlık|Cezve
Teknoloji|Android|iPhone
Teknoloji|Windows|macOS
Teknoloji|Wi-Fi|Bluetooth
Teknoloji|Twitter|Facebook
Teknoloji|Discord|Twitch
Teknoloji|Trendyol|Hepsiburada
Teknoloji|Yemeksepeti|Getir
Teknoloji|Zoom|Google Meet
Teknoloji|Apple Watch|Akıllı bileklik
Teknoloji|Gmail|Outlook
Teknoloji|PUBG|Fortnite
Teknoloji|Minecraft|Roblox
Teknoloji|Hotspot|Modem
Teknoloji|Excel|Google Sheets
Teknoloji|Shazam|Google Lens
Teknoloji|QR kod|Barkod
Teknoloji|Emoji|Sticker
Teknoloji|Telefon kılıfı|Ekran koruyucu
Teknoloji|Podcast|Sesli kitap
Spor|Badminton|Squash
Spor|Hentbol|Futsal
Spor|Maraton|Yarı maraton
Spor|Pilates|Yoga
Spor|Halter|Vücut geliştirme
Spor|Okçuluk|Atıcılık
Spor|Karate|Taekwondo
Spor|Judo|Aikido
Spor|Golf|Kriket
Spor|Formula 1|MotoGP
Spor|Ofsayt|Faul
Spor|Korner|Taç atışı
Spor|Hat-trick|Asist
Spor|Şampiyonlar Ligi|Avrupa Ligi
Spor|Dünya Kupası|Avrupa Şampiyonası
Spor|Olimpiyat|Paralimpik
Spor|Anadolu Efes|Fenerbahçe Beko
Spor|Filenin Sultanları|Potanın Perileri
Spor|Kobe Bryant|Michael Jordan
Spor|Neymar|Mbappé
Spor|Nadal|Federer
Spor|Usain Bolt|Michael Phelps
Spor|Arda Turan|Hakan Şükür
Spor|Naim Süleymanoğlu|Taha Akgül
Spor|Dalış|Sörf
Meslek|Savcı|Noter
Meslek|Eczacı|Kimyager
Meslek|Veteriner|Hayvan bakıcısı
Meslek|Muhasebeci|Bankacı
Meslek|Tesisatçı|Elektrikçi
Meslek|Marangoz|Doğramacı
Meslek|Taksici|Dolmuş şoförü
Meslek|Kasap|Manav
Meslek|Terzi|Modacı
Meslek|Psikolog|Psikiyatrist
Meslek|Gazeteci|Muhabir
Meslek|Yazılımcı|Hacker
Meslek|Astronot|Astronom
Meslek|Futbolcu|Teknik direktör
Meslek|Oyuncu|Sunucu
Meslek|Yazar|Şair
Meslek|Ressam|Heykeltıraş
Meslek|Pazarlamacı|Satış temsilcisi
Meslek|Kaymakam|Vali
Meslek|Belediye başkanı|Muhtar
Meslek|Kurye|Kargocu
Meslek|Cerrah|Anestezi uzmanı
Hayat|Mezuniyet|Karne günü
Hayat|Kına gecesi|Bekarlığa veda
Hayat|Baby shower|Cinsiyet partisi
Hayat|Piknik|Mangal
Hayat|Kamp|Karavan
Hayat|Her şey dahil|Yarım pansiyon
Hayat|Sevgililer Günü|Anneler Günü
Hayat|Cuma namazı|Bayram namazı
Hayat|Ev partisi|Kulüp gecesi
Hayat|Kara Cuma|Yaz indirimi
Hayat|Trafik cezası|Park cezası
Hayat|Kredi kartı|Banka kartı
Hayat|Kira|Aidat
Hayat|Uykusuzluk|Yorgunluk
Hayat|Gün batımı|Gün doğumu
Hayat|Sis|Duman
Hayat|Sıcak hava dalgası|Kuraklık
Hayat|Deprem|Sel
Hayat|Fırtına|Hortum
Hayat|Hapşırık|Öksürük
Hayat|Alerji|Astım
Hayat|Diyet|Oruç
Hayat|Hırsızlık|Dolandırıcılık
Hayat|Mesai|Nöbet
Hayat|Randevu|Flört
Hayat|Alışkanlık|Hobi
Hayat|Pişmanlık|Utanç
Hayat|Sır|İtiraf
Kültür|Tom ve Jerry|Silvester ve Tweety
Kültür|Kırmızı Başlıklı Kız|Pamuk Prenses
Kültür|Külkedisi|Uyuyan Güzel
Kültür|Hansel ve Gretel|Parmak Çocuk
Kültür|Aslan Kral|Madagaskar
Kültür|Elsa|Rapunzel
Kültür|Game of Thrones|The Witcher
Kültür|Squid Game|La Casa de Papel
Kültür|Friends|How I Met Your Mother
Kültür|Behzat Ç|Arka Sokaklar
Kültür|Aşk-ı Memnu|Binbir Gece
Kültür|Muhteşem Yüzyıl|Diriliş Ertuğrul
Kültür|Recep İvedik|Eyyvah Eyvah
Kültür|Kemal Sunal|Şener Şen
Kültür|Barış Manço|Cem Karaca
Kültür|Müslüm Gürses|İbrahim Tatlıses
Kültür|Sertab Erener|Hadise
Kültür|Beatles|Rolling Stones
Kültür|Michael Jackson|Elvis Presley
Kültür|Taylor Swift|Beyoncé
Kültür|Shakespeare|Dostoyevski
Kültür|Kral Arthur|Robin Hood
Kültür|Joker|Darth Vader
Kültür|Superman|Iron Man
Şehir|Ankara|Konya
Şehir|Trabzon|Rize
Şehir|Gaziantep|Hatay
Şehir|Kapadokya|Pamukkale
Şehir|Bodrum|Marmaris
Şehir|Çanakkale|Gelibolu
Şehir|Mardin|Şanlıurfa
Şehir|Edirne|Kırklareli
Şehir|Berlin|Münih
Şehir|Barselona|Madrid
Şehir|New York|Los Angeles
Şehir|Tokyo|Seul
Şehir|Venedik|Floransa
Şehir|Viyana|Prag
Şehir|Kahire|İskenderiye
`;

export const CIFTLER = HAM.trim().split('\n').map((s) => {
  const [kategori, a, b] = s.split('|').map((x) => x.trim());
  return { kategori, cift: [a, b] };
});

export const KATEGORILER = [...new Set(CIFTLER.map((c) => c.kategori))];
