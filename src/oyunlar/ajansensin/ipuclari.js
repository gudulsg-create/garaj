// Ajan Sensin — ajanlara verilen uzak ipuçları. Her çift için 2 ipucu: kelimeyi ele vermez ama ajanın söyleyecek bir şeyi olur.
// Satır biçimi: kelime1|kelime2|ipucu1|ipucu2 (kelimeler Kim Farklı? destesindeki çiftle aynı)

const HAM = `
Sahte okey|Gösterge taşı|Renk|Başlangıç
Kural uydurmak|Kural kitabına bakmak|İtiraz|Sayfa
Mangal ustası|Mangal danışmanı|Önlük|Yorum
Mangal kömürü|Torba buz|İs|Soğutucu
Katlanır sandalye|Plastik tabure|Bagaj|Yığın
Garaj kanepesi|Balkon sediri|Toz|Manzara
Halı saha grubu|Okey grubu|Eksik|Dördüncü
Penaltı beklemek|Ofsayt itirazı|Temas|Çizgi
Mağlubiyet bahanesi|Rövanş talebi|Zemin|İnat
Hesabı bölüşmek|Kaybedene ödetmek|Eşitlik|İddia
İskambil karıştırmak|Okey taşı dizmek|Kesmek|Renk
Kumarhane|Borsa|Fiş|Ekran
Kötü kaybeden|Kötü kazanan|Bahane|Nispet
Halı saha kalecisi|Halı saha forveti|Gönüllü|Bencil
Karaoke|Konser|Cesaret|Bilet
Tavla|Evlilik|Kıraathane|İmza
Mangal|Nargile|Yelpaze|Hortum
Süper kahraman|Anne|Pelerin|Terlik
Uzaylı|Turist|Gemi|Harita
Gizli ajan|Meraklı komşu|Gözlük|Perde
Korsan|Balıkçı|Kanca|Sabır
Sihirbaz|Dolandırıcı|Sahne|Telefon
Hapishane|Yatılı okul|Avlu|Ranza
Okey masası|Grup terapisi|Çay|Seans
Halı saha maçı|Düğün|Yedek|Takı
Mangal dumanı|Dedikodu|Rüzgâr|Fısıltı
Şarjım bitti|Telefonum sessizdeydi|Priz|Titreşim
Trafik vardı|Park bulamadım|Köprü|Tur
Yarın spordayım|Pazartesi kursa başlıyorum|Antrenman|Kayıt
Bir çay içelim|İki dakika konuşalım|Demlik|Kapı
Üşendim|Uyuyakalmışım|Plan|Battaniye
Şifremi unuttum|Hesabım kilitlendi|Hafıza|Deneme
Televizyonu kapatma|Ben uyumuyorum|Kumanda|Horlama
Beş dakika gecikeceğim|Bensiz başlayın|Trafik|Sofra
Sadece tadına bakacağım|Yarısını yerim|Çatal|Pazarlık
Alarm|Horoz|Erteleme|Köy
Spor salonu üyeliği|Gitar kursu|Ocak|Akor
Yer yatağı|Açılır kanepe|Yüklük|Mekanizma
Tek kalan çorap|Kaybolan terlik|Makine|Koltuk
Kumandayı aramak|Gözlüğü aramak|Minder|Kılıf
Alarmı ertelemek|Beş dakika kestirmek|Tekrar|Kanepe
Ütüyü kontrol etmek|Ocağı kontrol etmek|Kablo|Düğme
Dondurma kutusunda sarma|Yoğurt kabında çorba|Hüsran|Kepçe
Bisküvi kutusunda dikiş seti|Poşet dolu poşet|Makara|Çekmece
Robot süpürge|Şarjlı süpürge|Engel|Kırıntı
Matkap sesi|Mobilya sürükleme sesi|Pazar|Gece
Topuklu komşu|Evde ip atlayan komşu|Parke|Tempo
Duşta şarkı söylemek|Aynada konser vermek|Yankı|Tarak
Kombi derecesi|Klima ayarı|Fatura|Kumanda
Sandalye dolusu kıyafet|Koşu bandında çamaşır|Yarın|Heves
Pijama|Eşofman|Rüya|Market
Ev sahibi|Apartman yöneticisi|Zam|Aidat
Asansör|Deneme kabini|Kat|Perde
Elektrik kesintisi|Su kesintisi|Mum|Bidon
Hamam böceği|Fare|Terlik|Kiler
Sivrisinek|Üst komşu|Pencere|Tıkırtı
Robot süpürge|Acemi şoför|Halı|Kurs
Çamaşır makinesi|Gece kulübü|Program|Liste
Düdüklü tencere|Maç hakemi|Nohut|Kart
Şemsiye|Yağmurluk|Bulut|Islak
Yastık|Yorgan|Uyku|Pamuk
Gözlük|Lens|Numara|Doktor
Saat|Bileklik|Kol|Hediye
Cüzdan|Kartlık|Cep|Para
Sırt çantası|Bavul|Yolculuk|Fermuar
Mum|Fener|Elektrik|Karanlık
Çatal|Kaşık|Tabak|Mutfak
Kulaklık|Hoparlör|Ses|Müzik
Kumanda|Joystick|Pil|Tuş
Terlik|Sandalet|Yaz|Ayak
Atkı|Bere|Kış|Yün
Şampuan|Duş jeli|Banyo|Köpük
Havlu|Bornoz|Banyo|Pamuk
Battaniye|Pike|Koltuk|Kış
Halı|Kilim|Zemin|Dokuma
Tencere|Tava|Ocak|Mutfak
Bıçak|Makas|Kesmek|Keskin
Anahtar|Kilit|Kapı|Cep
Şarj aleti|Powerbank|Kablo|Priz
Eldiven|Çorap|Kış|Çift
Ütü|Saç kurutma makinesi|Elektrik|Sıcak
Süpürge|Paspas|Temizlik|Ev
Çaydanlık|Cezve|Ocak|Demlemek
Yanlış gruba yazmak|Yanlış kişiyi aramak|Silmek|Rehber
Sesli mesaj|Cepten yanlışlıkla arama|Dinlemek|Hışırtı
Grubu sessize almak|Gruptan çıkmak|Huzur|Veda
Tek tik|Çift mavi tik|Şebeke|Bekleyiş
Random atmak|Gülücük koymak|Klavye|Sarı
Yazıyor bildirimi|Çevrim içi durumu|Sabır|Kontrol
Ön kamera|Boy aynası|Açı|Kıyafet
Eski sevgili|Platonik aşk|Arşiv|Hayal
Stalk|Dedikodu|Profil|Çekirdek
Selfie|Vesikalık|Filtre|Ciddiyet
Aile grubu|Apartman grubu|Çiçek|Duyuru
Görüldü atmak|Meşgule atmak|Sessizlik|Ton
İlk mesaj|İlk buluşma|Cesaret|Parfüm
Selfie çubuğu|Olta|Poz|Sabır
Navigasyon|Arkadaki kayınvalide|Uydu|Akraba
Instagram|TikTok|Telefon|Takipçi
WhatsApp|Telegram|Grup|Bildirim
Netflix|YouTube|Ekran|Abonelik
Spotify|Radyo|Şarkı|Yol
ChatGPT|Google|Soru|İnternet
PlayStation|Xbox|Gece|Kol
Selfie|Story|Telefon|Filtre
Android|iPhone|Cep telefonu|Şarj
Wi-Fi|Bluetooth|Kablosuz|Bağlantı
Trendyol|Hepsiburada|Kargo|Sepet
Yemeksepeti|Getir|Moto|Sipariş
PUBG|Fortnite|Silah|Son kalan
Minecraft|Roblox|Blok|Çocuk
QR kod|Barkod|Tarama|Kare
Emoji|Sticker|Mesajlaşma|Yüz
Podcast|Sesli kitap|Dinleme|Bölüm
Misafir terliği|Otel terliği|Antre|Bavul
Altın günü|Beş çayı|Sıra|Kek
Düğün konvoyu|Maç konvoyu|Kurdele|Bayrak
Düğün pilavı|Düğün pastası|Kazan|Kat
Aile fotoğrafı|Sınıf fotoğrafı|Albüm|Yıllık
Akraba sorgusu|Mezunlar buluşması|Gelecek|Geçmiş
Kolonya ikramı|Çikolata ikramı|Ferahlık|Tepsi
Kına gecesi|Bekârlığa veda|Mum|Taç
Enişte|Dayı|Mangal|Harçlık
Kaynana|Görümce|Tencere|Fısıltı
Halay|Horon|Düğün|Yayla
Çeyrek altın|Bilezik|İğne|Şıngırtı
Kolonya|Islak mendil|Limon|Paket
Son dilim pizza|Son köfte|Kutu|Maşa
Lahmacun|Çiğ köfte dürüm|Fırın|Yoğurma
Sanayi tostu|Okul tostu|Usta|Harçlık
Islak hamburger|Kumru|Gece|Sahil
Ekmek arası döner|Pilav üstü döner|Paket|Çatal
Seyyar pilavcı|Seyyar midyeci|Turşu|Saymak
Köfte ekmek|Balık ekmek|Tribün|Rıhtım
Açık büfe kahvaltı|Serpme kahvaltı|Tur|Kalabalık
Menemene soğan|Pizzaya ananas|Kavurma|Tropik
Tencere dibi|Tepsi köşesi|Kaşık|Kıtır
Dubai çikolatası|Fıstıklı soğuk baklava|Kırmak|Şerbet
Ketçap lekesi|Çay lekesi|Beyaz|Halı
Cips|Çekirdek|Sos|Tribün
Turşu suyu|Şalgam|Ekşi|Mor
Islak kek|Mozaik pasta|Sos|Kırık
Patlamış mısır|Havai fişek|Sinema|Kutlama
Simit|Poğaça|Sabah|Vapur
Lahmacun|Pide|Fırın|Akşam
Baklava|Künefe|Bayram|Şerbet
Mantı|Ravioli|Hamur|Sos
Sucuk|Pastırma|Kayseri|Kahvaltı
Menemen|Omlet|Tava|Sabah
İskender|Hünkar beğendi|Bursa|Tereyağı
Köfte|Hamburger|Mangal|Ekmek
Lokum|Pişmaniye|Hediye|Tatlı
Kumpir|Patates kızartması|Ortaköy|Ketçap
Çiğ köfte|İçli köfte|Bulgur|Acı
Waffle|Krep|Çikolata|Kafe
Bal|Pekmez|Kahvaltı|Kavanoz
Zeytin|Turşu|Kahvaltı|Kavanoz
Ayran|Kefir|Bardak|Yoğurt
Çay|Kahve|Sohbet|Fincan
Türk kahvesi|Espresso|Köpük|Sabah
Salep|Sıcak çikolata|Kış|Tarçın
Boza|Şalgam|Kış|Leblebi
Limonata|Ice tea|Yaz|Buz
Kola|Gazoz|Şişe|Buz
Sarma|Dolma|Bayram|Yaprak
Cheesecake|Tiramisu|Tatlı|İtalya
Makarna|Erişte|Haşlama|Sos
Çikolata|Gofret|Paket|Atıştırmalık
Karpuz|Kavun|Yaz|Plaj
Aşure|Güllaç|Ramazan|Muharrem
Hamsi|Sardalya|Karadeniz|Tava
Midye|İstiridye|Limon|Deniz
Nugget|Çıtır tavuk|Fast food|Menü
Bira|Şarap|Akşam|Kadeh
Meyve suyu|Smoothie|Vitamin|Blender
Enerji içeceği|Protein shake|Spor|Kutu
Açık unutulan mikrofon|Açık unutulan kamera|Dedikodu|Pijama
İzin istemek|Zam istemek|Takvim|Cesaret
Patronla asansör|Patronla öğle yemeği|Kat|Hesap
Stajyerin ilk günü|Müdürün ilk günü|Kart|Konuşma
Sunumda donmak|Sözlüde tutulmak|Slayt|Tahta
Uzayan toplantı|Bitmeyen eğitim|Gündem|Sertifika
İş görüşmesi|Vize görüşmesi|Tecrübe|Seyahat
Masada uyuklamak|Serviste uyuklamak|Ekran|Cam
Patron|Müstakbel kayınvalide|Mesai|Tanışma
Toplantı|Terapi|Defter|Koltuk
İstifa|Ayrılık|Kutu|Şarkı
Stajyer|Ofis yazıcısı|Fotokopi|Sıkışma
Kartvizit|Düğün davetiyesi|Cep|Zarf
Fotokopi makinesi|Papağan|Sıkışma|Kafes
İş görüşmesi|İlk buluşma|Referans|Parfüm
Doktor|Hemşire|Önlük|Nöbet
Polis|Bekçi|Gece|Düdük
Avukat|Hakim|Adliye|Dosya
Pilot|Hostes|Uçak|Üniforma
Aşçı|Garson|Restoran|Önlük
Öğretmen|Müdür|Okul|Toplantı
Fotoğrafçı|Kameraman|Düğün|Lens
Youtuber|Influencer|Takipçi|Video
DJ|Şarkıcı|Gece|Sahne
İtfaiyeci|Ambulans şoförü|Siren|Acil
Veteriner|Hayvan bakıcısı|Pati|Aşı
Tesisatçı|Elektrikçi|Usta|Tamir
Taksici|Dolmuş şoförü|Yolcu|Ücret
Kasap|Manav|Tezgah|Hal
Terzi|Modacı|Kumaş|Dikiş
Yazılımcı|Hacker|Kod|Klavye
Astronot|Astronom|Gökyüzü|Bilim
Futbolcu|Teknik direktör|Saha|Transfer
Oyuncu|Sunucu|Set|Ekran
Kurye|Kargocu|Paket|Motor
Kargoyu takip etmek|Kuryeyi haritada izlemek|Şube|Sokak
En kısa kuyruk|Yeni açılan kasa|Hesap|Koşu
Tadım standı|Parfüm standı|Kürdan|Numune
Son fiyat sormak|Takas teklif etmek|Nakit|Karşılık
Artan vida|Eksik parça|Şüphe|Arayış
Kurulum kılavuzu|Montaj videosu|Çizim|Duraklatma
Semt pazarı|Bit pazarı|Bağırmak|Toz
Kasiyer|Garson|Bant|Tepsi
Berber|Taksi şoförü|Ayna|Trafik
Çakma çanta|Taklit parfüm|Logo|Tester
Yanlış otobüse binmek|Yanlış durakta inmek|Hat|Yürüyüş
Dolmuşta para uzatmak|Dolmuşta para üstü istemek|Arka|Bozukluk
Cam kenarı kavgası|Ön koltuk kavgası|Manzara|Navigasyon
Taksimetreyi izlemek|Benzin göstergesini izlemek|Trafik|Menzil
Park yeri tutmak|Masa kapmak|Dörtlü|Çanta
Yokuşta kalkış|Dar sokakta dönüş|Debriyaj|Ayna
Uzun far yakmak|Selektör yapmak|Karanlık|Uyarı
Otoyol gişesi|Otopark çıkışı|Etiket|Bilet
Sabah uçuşu|Gece otobüsü|Alarm|Mola
Bavula oturmak|Bavulu tartmak|Fermuar|Kilo
Açık büfe kuyruğu|Mangal sırası|Tabak|Duman
Havluyla yer tutmak|Sahile çadır kurmak|Erkenci|Fermuar
Denize yavaş girmek|Denize koşarak girmek|Alışmak|Sıçrama
Deniz yatağı|Şişme simit|Keyif|Halka
Çadır kurmak|Şemsiye dikmek|Kazık|Gölge
Magnet koleksiyonu|Deniz kabuğu koleksiyonu|Dolap|Kum
Tekne turu|Vapur gezisi|Koy|Martı
Muavin|Hostes|Kolonya|Gülümseme
Trafik polisi|Zabıta|Düdük|Tezgâh
Ehliyet sınavı|Üniversite sınavı|Ayna|Kalem
Tofaş Şahin|Vosvos|Hoparlör|Çiçek
Şezlong|Hamak|Havlu|Ağaç
Tatil aşkı|Yaz dizisi|Ayrılık|Kumsal
Hostel|Öğrenci evi|Dolap|Bulaşık
Her şey dahil otel|Anne evi|Bileklik|Terlik
Kafe|Pastane|Masa|Sohbet
Hastane|Eczane|Reçete|Beyaz
Kütüphane|Kitapçı|Raf|Sessizlik
Sinema|Tiyatro|Perde|Bilet
Plaj|Havuz|Havlu|Güneş
Otel|Pansiyon|Resepsiyon|Anahtar
Havalimanı|Otogar|Bavul|Bekleme
Market|Bakkal|Poşet|Kasa
Düğün salonu|Balo salonu|Dans|Takım elbise
Spor salonu|Halı saha|Ter|Ayakkabı
Kuaför|Berber|Makas|Ayna
Hamam|Sauna|Buhar|Havlu
Lunapark|Su parkı|Kaydırak|Bilet
Kamp alanı|Mesire yeri|Ağaç|Mangal
İstanbul|İzmir|Deniz|Vapur
Antalya|Muğla|Tatil|Sahil
Eskişehir|Bursa|Öğrenci|Tren
Paris|Roma|Avrupa|Aşk
Müze|Sanat galerisi|Sergi|Bilet
Meyhane|Pub|Akşam|Müzik
Gece kulübü|Karaoke|Dans|Eğlence
AVM|Outlet|İndirim|Mağaza
Banka|PTT|Sıra|Para
Mahkeme|Karakol|Dosya|İfade
Yurt|Kışla|Koğuş|Nöbet
Mağara|Tünel|Karanlık|Yankı
Benzinlik|Oto yıkama|Araba|Depo
Çiftlik|Ahır|Hayvan|Saman
Bowling salonu|Bilardo salonu|Top|Oyun
Ankara|Konya|Başkent|Bozkır
Trabzon|Rize|Karadeniz|Çay
Gaziantep|Hatay|Güneydoğu|Lezzet
Kapadokya|Pamukkale|Turist|Doğal güzellik
Bodrum|Marmaris|Yat|Yaz
New York|Los Angeles|Amerika|Gökdelen
Tokyo|Seul|Asya|Neon
Venedik|Floransa|İtalya|Gondol
Dublaj seçmek|Altyazı açmak|Ses|Gözlük
Reklam müziği|Dizi müziği|Marka|Sahne
Viral dans|Şarkı taklidi|Akım|Playback
Kedi videosu|Bebek videosu|Kutu|Mama
Yapay zekâya sormak|Foruma yazmak|Saniye|Üye
Finali söylemek|Fragmanı anlatmak|Pişmanlık|Tahmin
Canlı yayın kazası|Kamera arkası şakası|Sessizlik|Kahkaha
Korku filmi|Kredi kartı ekstresi|Yastık|Rakam
Türk dizisi|Komşu kavgası|Bakışma|Balkon
Magazin programı|Akraba ziyareti|Flaş|Çay
Hava durumu|Maç tahmini|Harita|Kupon
Influencer|Pazarcı|Kod|Tezgâh
Survivor|Askerlik|Ödül|Nöbet
Kamera şakası|Sürpriz parti|Mikrofon|Pasta
Harry Potter|Yüzüklerin Efendisi|Büyü|Kitap
Batman|Örümcek Adam|Pelerin|Şehir
Kurtlar Vadisi|Ezel|Dizi|İntikam
Şahan Gökbakar|Cem Yılmaz|Sinema|Gülmek
Tarkan|Kenan Doğulu|Sahne|Şarkı
Sezen Aksu|Ajda Pekkan|Diva|Plak
Eurovision|O Ses Türkiye|Jüri|Şarkı
Survivor|MasterChef|Yarışma|Elenmek
Keloğlan|Nasreddin Hoca|Masal|Eşek
Noel Baba|Kardan adam|Kış|Havuç
Vampir|Zombi|Korku|Gece
Şövalye|Samuray|Kılıç|Onur
Sihirbaz|Palyaço|Gösteri|Çocuk
Tom ve Jerry|Silvester ve Tweety|Kedi|Kovalamaca
Kırmızı Başlıklı Kız|Pamuk Prenses|Masal|Orman
Külkedisi|Uyuyan Güzel|Prenses|Prens
Aslan Kral|Madagaskar|Hayvan|Animasyon
Squid Game|La Casa de Papel|Dizi|Kırmızı
Friends|How I Met Your Mother|Sitcom|Apartman
Behzat Ç|Arka Sokaklar|Komiser|Suç
Aşk-ı Memnu|Binbir Gece|Yasak|Konak
Recep İvedik|Eyyvah Eyvah|Film|Komedi
Kemal Sunal|Şener Şen|Yeşilçam|Kült
Barış Manço|Cem Karaca|Anadolu rock|Efsane
Joker|Darth Vader|Kötü|Film
Superman|Iron Man|Süper güç|Marvel
Düğün takısı|Karne hediyesi|Kurdele|Beklenti
Kopya kâğıdı|Aşk mektubu|Sınav|Zarf
Veli toplantısı|Mahkeme|Koridor|Tokmak
Karne|Kredi notu|Tatil|Banka
Düğün salonu|Spor salonu|Takı|Havlu
Pazar günü|Emeklilik|Kahvaltı|Bank
Bebek|Otel müşterisi|Ninni|Resepsiyon
Düğün fotoğrafçısı|Teknik direktör|Tripod|Taktik
Okul müdürü|Maç hakemi|Karne|Korner
Düğün|Nişan|Yüzük|Aile
Doğum günü|Yılbaşı|Pasta|Kutlama
Sınav|Mülakat|Stres|Hazırlık
Taşınma|Ev tadilatı|Koli|Boya
Kahvaltı|Brunch|Pazar|Yumurta
Kar|Dolu|Kış|Bulut
Rüya|Kabus|Gece|Uyku
Ayrılık|Kavga|Gözyaşı|Sinir
Hediye|Sürpriz|Paket|Kurdele
Mezuniyet|Karne günü|Okul|Tören
Piknik|Mangal|Çim|Ateş
Kamp|Karavan|Çadır|Doğa
Her şey dahil|Yarım pansiyon|Büfe|Rezervasyon
Ev partisi|Kulüp gecesi|Müzik|Davet
Kredi kartı|Banka kartı|Limit|Ödeme
Kira|Aidat|Ev sahibi|Fatura
Gün batımı|Gün doğumu|Güneş|Manzara
Mesai|Nöbet|İş|Vardiya
Randevu|Flört|Akşam|Heyecan
Alışkanlık|Hobi|Zaman|Tekrar
Pişmanlık|Utanç|Keşke|Vicdan
Sır|İtiraf|Saklamak|Arkadaş
Penguen|Damat|Buz|Ceket
Tavus kuşu|Gelin|Tüy|Pist
Koala|Yeni sevgili|Ağaç|Sarılmak
Baykuş|Gece bekçisi|Dal|Fener
Papağan|Küçük kardeş|Tekrar|Şikâyet
Köstebek|Metro|Bahçe|Kart
Kurt|Köpek|Ay|Havlamak
Timsah|Kertenkele|Pul|Güneş
Yunus|Balina|Deniz|Okyanus
Eşek|Katır|Köy|Yük
Koyun|Keçi|Çoban|Yayla
Kelebek|Güve|Kanat|Işık
Arı|Eşek arısı|Çiçek|Vızıltı
Penguen|Fok|Buz|Kutup
Ahtapot|Kalamar|Mürekkep|Deniz
Kaplumbağa|Salyangoz|Kabuk|Yavaş
Zürafa|Deve|Boyun|Hörgüç
Fil|Gergedan|Safari|Dev
Ayı|Panda|Kürk|Çin
Maymun|Goril|Muz|Orman
Tilki|Çakal|Kurnaz|Kuyruk
Sincap|Fare|Kemirgen|Fındık
Güvercin|Martı|Meydan|Simit
Papağan|Muhabbet kuşu|Kafes|Konuşmak
Horoz|Tavuk|Çiftlik|Sabah
Flamingo|Leylek|Uzun bacak|Göç
Sivrisinek|Karasinek|Yaz|Vızıltı
Örümcek|Akrep|Ağ|Çöl
Yengeç|Istakoz|Kıskaç|Kırmızı
At|Zebra|Çizgi|Nal
Basketbol|Voleybol|Salon|Smaç
Tenis|Masa tenisi|Raket|File
Yüzme|Su topu|Havuz|Bone
Boks|Güreş|Ring|Kemer
Kayak|Snowboard|Dağ|Kış
Penaltı|Serbest vuruş|Hakem|Duvar
Kaleci|Defans|Saha|Eldiven
Derbi|Final|Tribün|Gerginlik
Galatasaray|Fenerbahçe|İstanbul|Tribün
Messi|Ronaldo|Altın Top|Forma
Pilates|Yoga|Esneme|Mat
Okçuluk|Atıcılık|Hedef|Nişan
Formula 1|MotoGP|Pist|Yarış
Ofsayt|Faul|Hakem|VAR
Korner|Taç atışı|Kenar|Orta
Olimpiyat|Paralimpik|Madalya|Meşale
Kobe Bryant|Michael Jordan|Basket|Efsane
Dalış|Sörf|Deniz|Dalga
`;

const anahtar = (a, b) => [a, b].map((x) => x.trim().toLocaleLowerCase('tr')).sort().join('|');

const HARITA = new Map(HAM.trim().split('\n').map((s) => {
  const [a, b, i1, i2] = s.split('|').map((x) => x.trim());
  return [anahtar(a, b), [i1, i2]];
}));

/** Bir kelime çifti için 2 uzak ipucu; destede yoksa (Claude çiftleri) null. */
export function ipuclari(cift) {
  return HARITA.get(anahtar(cift[0], cift[1])) ?? null;
}

export const IPUCU_SAYISI = HARITA.size;
