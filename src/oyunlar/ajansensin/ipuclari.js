// Ajan Sensin — ajanlara verilen uzak ipuçları. Her çift için 2 ipucu: kelimeyi ele vermez ama ajanın söyleyecek bir şeyi olur.
// Satır biçimi: kelime1|kelime2|ipucu1|ipucu2 (kelimeler Kim Farklı? destesindeki çiftle aynı)

const HAM = `
Simit|Poğaça|Sabah|Vapur
Lahmacun|Pide|Fırın|Akşam
Baklava|Künefe|Bayram|Şerbet
Döner|Dürüm|Gece|Büfe
Mantı|Ravioli|Hamur|Sos
Sucuk|Pastırma|Kayseri|Kahvaltı
Kokoreç|Uykuluk|Mangal|Gece
Menemen|Omlet|Tava|Sabah
İskender|Hünkar beğendi|Bursa|Tereyağı
Köfte|Hamburger|Mangal|Ekmek
Börek|Gözleme|Hamur|Anneanne
Sütlaç|Kazandibi|Tarçın|Muhallebici
Lokum|Pişmaniye|Hediye|Tatlı
Kumpir|Patates kızartması|Ortaköy|Ketçap
Çiğ köfte|İçli köfte|Bulgur|Acı
Tost|Sandviç|Kantin|Peynir
Pizza|Calzone|İtalya|Fırın
Waffle|Krep|Çikolata|Kafe
Dondurma|Milkshake|Yaz|Külah
Kaşar|Beyaz peynir|Kahvaltı|Süt
Bal|Pekmez|Kahvaltı|Kavanoz
Zeytin|Turşu|Kahvaltı|Kavanoz
Ayran|Kefir|Bardak|Yoğurt
Çay|Kahve|Sohbet|Fincan
Türk kahvesi|Espresso|Köpük|Sabah
Salep|Sıcak çikolata|Kış|Tarçın
Boza|Şalgam|Kış|Leblebi
Limonata|Ice tea|Yaz|Buz
Rakı|Uzo|Meze|Akşam
Kola|Gazoz|Şişe|Buz
Kurt|Köpek|Ay|Havlamak
Kaplan|Leopar|Orman|Benek
Timsah|Kertenkele|Pul|Güneş
Yunus|Balina|Deniz|Okyanus
Tavşan|Hamster|Havuç|Kafes
Kartal|Şahin|Dağ|Pençe
Eşek|Katır|Köy|Yük
Koyun|Keçi|Çoban|Yayla
Kelebek|Güve|Kanat|Işık
Arı|Eşek arısı|Çiçek|Vızıltı
Penguen|Fok|Buz|Kutup
Ahtapot|Kalamar|Mürekkep|Deniz
Kaplumbağa|Salyangoz|Kabuk|Yavaş
Kafe|Pastane|Masa|Sohbet
Hastane|Eczane|Reçete|Beyaz
Kütüphane|Kitapçı|Raf|Sessizlik
Sinema|Tiyatro|Perde|Bilet
Plaj|Havuz|Havlu|Güneş
Otel|Pansiyon|Resepsiyon|Anahtar
Havalimanı|Otogar|Bavul|Bekleme
Market|Bakkal|Poşet|Kasa
Okul|Dershane|Teneffüs|Sıra
Düğün salonu|Balo salonu|Dans|Takım elbise
Spor salonu|Halı saha|Ter|Ayakkabı
Kuaför|Berber|Makas|Ayna
Hamam|Sauna|Buhar|Havlu
Lunapark|Su parkı|Kaydırak|Bilet
Kamp alanı|Mesire yeri|Ağaç|Mangal
Şemsiye|Yağmurluk|Bulut|Islak
Yastık|Yorgan|Uyku|Pamuk
Kalem|Pastel boya|Kağıt|Okul
Gözlük|Lens|Göz|Doktor
Saat|Bileklik|Kol|Hediye
Cüzdan|Kartlık|Cep|Para
Sırt çantası|Bavul|Yolculuk|Fermuar
Ayna|Makyaj aynası|Yansıma|Banyo
Mum|Fener|Elektrik|Karanlık
Bardak|Fincan|Mutfak|Tabak
Çatal|Kaşık|Tabak|Mutfak
Kulaklık|Hoparlör|Ses|Müzik
Kumanda|Joystick|Pil|Tuş
Terlik|Sandalet|Yaz|Ayak
Atkı|Bere|Kış|Yün
Instagram|TikTok|Telefon|Takipçi
WhatsApp|Telegram|Grup|Bildirim
Netflix|YouTube|Ekran|Abonelik
Tablet|Laptop|Şarj|Ekran
Spotify|Radyo|Şarkı|Yol
ChatGPT|Google|Soru|İnternet
PlayStation|Xbox|Gece|Kol
Selfie|Story|Telefon|Filtre
Futbol|Rugby|Çim|Top
Basketbol|Voleybol|Salon|Smaç
Tenis|Masa tenisi|Raket|File
Yüzme|Su topu|Havuz|Bone
Boks|Güreş|Ring|Kemer
Kayak|Snowboard|Dağ|Kış
Bisiklet|Spinning|Pedal|Kask
Penaltı|Serbest vuruş|Hakem|Duvar
Kaleci|Defans|Saha|Eldiven
Derbi|Final|Tribün|Gerginlik
Galatasaray|Fenerbahçe|İstanbul|Tribün
Beşiktaş|Trabzonspor|Forma|Taraftar
Messi|Ronaldo|Altın Top|Forma
Doktor|Hemşire|Önlük|Nöbet
Diş hekimi|Göz doktoru|Muayene|Randevu
Polis|Bekçi|Gece|Düdük
Avukat|Hakim|Adliye|Dosya
Pilot|Hostes|Uçak|Üniforma
Aşçı|Garson|Restoran|Önlük
Öğretmen|Müdür|Okul|Toplantı
Mimar|Mühendis|Proje|Bina
Fotoğrafçı|Kameraman|Düğün|Lens
Youtuber|Influencer|Takipçi|Video
DJ|Şarkıcı|Gece|Sahne
İtfaiyeci|Ambulans şoförü|Siren|Acil
Düğün|Nişan|Yüzük|Aile
Doğum günü|Yılbaşı|Pasta|Kutlama
Bayram|Tatil|Aile|Yol
Ramazan Bayramı|Kurban Bayramı|Ziyaret|Harçlık
Sınav|Mülakat|Stres|Hazırlık
Askerlik|Yatılı okul|Koğuş|Disiplin
Taşınma|Ev tadilatı|Koli|Boya
Kahvaltı|Brunch|Pazar|Yumurta
Sahur|İftar|Davul|Oruç
Kar|Dolu|Kış|Bulut
Şimşek|Yıldırım|Fırtına|Gök
Rüya|Kabus|Gece|Uyku
Ayrılık|Kavga|Gözyaşı|Sinir
Dedikodu|Yalan|Fısıltı|Arkadaş
Hediye|Sürpriz|Paket|Kurdele
Harry Potter|Yüzüklerin Efendisi|Büyü|Kitap
Batman|Örümcek Adam|Pelerin|Şehir
Kurtlar Vadisi|Ezel|Dizi|İntikam
Şahan Gökbakar|Cem Yılmaz|Sinema|Gülmek
Tarkan|Kenan Doğulu|Sahne|Şarkı
Sezen Aksu|Ajda Pekkan|Diva|Plak
Eurovision|O Ses Türkiye|Jüri|Şarkı
Survivor|MasterChef|Yarışma|Elenmek
Keloğlan|Nasreddin Hoca|Masal|Eşek
Noel Baba|Kardan adam|Kış|Kar
Vampir|Zombi|Korku|Gece
Şövalye|Samuray|Kılıç|Onur
Sihirbaz|Palyaço|Gösteri|Çocuk
Mona Lisa|Çığlık|Müze|Tablo
İstanbul|İzmir|Deniz|Vapur
Antalya|Muğla|Tatil|Sahil
Eskişehir|Bursa|Öğrenci|Tren
Paris|Roma|Avrupa|Aşk
Londra|Amsterdam|Kanal|Bisiklet
Dubai|Doha|Çöl|Gökdelen
Mercimek çorbası|Ezogelin|Kış|Lokanta
Karnıyarık|İmam bayıldı|Patlıcan|Tencere
Sarma|Dolma|Bayram|Yaprak
Cacık|Haydari|Meze|Salatalık
Hummus|Babagannuş|Nohut|Ortadoğu
Şiş kebap|Adana kebap|Mangal|Kıyma
Cheesecake|Tiramisu|Tatlı|İtalya
Brownie|Kek|Çikolata|Fırın
Kruvasan|Açma|Kahvaltı|Tereyağı
Makarna|Erişte|Haşlama|Sos
Pilav|Bulgur pilavı|Yan|Tavuk
Mısır|Patlamış mısır|Sinema|Tane
Çikolata|Gofret|Paket|Atıştırmalık
Cips|Kraker|Tuzlu|Film
Elma|Armut|Meyve|Ağaç
Çilek|Ahududu|Kırmızı|Reçel
Karpuz|Kavun|Yaz|Plaj
Portakal|Mandalina|Kış|Vitamin
Fındık|Badem|Çerez|Kabuk
Kuru üzüm|Kuru kayısı|Hoşaf|Kurutma
Tereyağı|Margarin|Kahvaltı|Sürmek
Yoğurt|Kaymak|Süt|Kahvaltı
İrmik helvası|Revani|Dilim|Misafir
Aşure|Güllaç|Ramazan|Muharrem
Lokma|Tulumba|Şerbet|Kızartma
Ekmek|Lavaş|Fırın|Sofra
Tavuk şiş|Tavuk kanat|Mangal|Izgara
Hamsi|Sardalya|Karadeniz|Tava
Levrek|Çipura|Izgara|Meyhane
Midye|İstiridye|Limon|Deniz
Sushi|Onigiri|Japonya|Pirinç
Nugget|Çıtır tavuk|Fast food|Menü
Taco|Burrito|Meksika|Sos
Granola|Müsli|Yulaf|Sabah
Reçel|Marmelat|Kavanoz|Kahvaltı
Maden suyu|Soda|Baloncuk|Limon
Bira|Şarap|Akşam|Kadeh
Votka|Cin|Kokteyl|Şişe
Viski|Konyak|Buz|Şömine
Nescafe|Filtre kahve|Sabah|Termos
Latte|Cappuccino|Süt|Köpük
Ihlamur|Adaçayı|Hasta|Şifa
Meyve suyu|Smoothie|Vitamin|Blender
Frappe|Iced latte|Buz|Yaz
Enerji içeceği|Protein shake|Spor|Kutu
Süt|Çikolatalı süt|Kahvaltı|Çocuk
Vişne suyu|Şerbet|Ramazan|Kırmızı
Aslan|Puma|Yırtıcı|Kedigil
Kedi|Vaşak|Pati|Orman
Zürafa|Deve|Boyun|Hörgüç
Fil|Gergedan|Safari|Dev
Su aygırı|Manda|Nehir|Çamur
Ayı|Panda|Kürk|Çin
Maymun|Goril|Muz|Orman
Şempanze|Orangutan|Zeki|Tropik
Tilki|Çakal|Kurnaz|Kuyruk
Sincap|Fare|Kemirgen|Fındık
Güvercin|Martı|Meydan|Simit
Serçe|Saka kuşu|Cıvıltı|Pencere
Papağan|Muhabbet kuşu|Kafes|Konuşmak
Horoz|Tavuk|Çiftlik|Sabah
Ördek|Kaz|Göl|Tüy
Flamingo|Leylek|Uzun bacak|Göç
Baykuş|Yarasa|Gece|Karanlık
Yılan|Engerek|Sürüngen|Ot
Kurbağa|Semender|Bataklık|Yağmur
Karınca|Termit|Koloni|Yuva
Sivrisinek|Karasinek|Yaz|Vızıltı
Örümcek|Akrep|Ağ|Çöl
Köpekbalığı|Orka|Deniz|Yüzgeç
Ton balığı|Somon|Sushi|Konserve
Yengeç|Istakoz|Kıskaç|Kırmızı
İnek|Boğa|Süt|Boynuz
Geyik|Ceylan|Orman|Hızlı
At|Zebra|Çizgi|Nal
Cami|Kilise|İbadet|Kubbe
Müze|Sanat galerisi|Sergi|Bilet
Park|Bahçe|Bank|Çimen
Restoran|Lokanta|Menü|Rezervasyon
Meyhane|Pub|Akşam|Müzik
Gece kulübü|Karaoke|Dans|Eğlence
Büfe|Kantin|Okul|Tost
Çarşı|Pazar|Pazarlık|Kalabalık
AVM|Outlet|İndirim|Mağaza
Banka|PTT|Sıra|Para
Belediye|Valilik|Resmi|Dilekçe
Mahkeme|Karakol|Dosya|İfade
Üniversite|Lise|Sınav|Kampüs
Anaokulu|Kreş|Çocuk|Oyuncak
Yurt|Kışla|Koğuş|Nöbet
Villa|Apartman|Havuz|Asansör
Yayla|Köy|Dağ|İnek
Göl|Nehir|Su|Balık
Dağ|Tepe|Zirve|Yürüyüş
Mağara|Tünel|Karanlık|Yankı
Çöl|Bozkır|Kum|Kurak
Kale|Saray|Tarih|Kral
Çeşme|Şadırvan|Su|Avlu
Köprü|İskele|Boğaz|Vapur
Metro|Tramvay|Ray|Durak
Benzinlik|Oto yıkama|Araba|Depo
Çiftlik|Ahır|Hayvan|Saman
Mezarlık|Türbe|Ziyaret|Fatiha
Bowling salonu|Bilardo salonu|Top|Oyun
Konser salonu|Opera|Bilet|Sahne
Tarak|Fırça|Saç|Banyo
Diş fırçası|Misvak|Ağız|Sabah
Şampuan|Duş jeli|Banyo|Köpük
Sabun|Deterjan|Köpük|Temizlik
Havlu|Bornoz|Banyo|Pamuk
Çarşaf|Nevresim|Yatak|Ütü
Battaniye|Pike|Koltuk|Kış
Halı|Kilim|Zemin|Dokuma
Perde|Jaluzi|Pencere|Güneş
Vazo|Saksı|Çiçek|Dekor
Tabak|Kase|Sofra|Çorba
Tencere|Tava|Ocak|Mutfak
Bıçak|Makas|Kesmek|Keskin
Tornavida|Pense|Alet|Tamir
Silgi|Düzeltme kalemi|Hata|Defter
Defter|Ajanda|Okul|Not
Mendil|Peçete|Cep|Sofra
Anahtar|Kilit|Kapı|Cep
Şarj aleti|Powerbank|Kablo|Priz
Fotoğraf makinesi|Polaroid|Anı|Flaş
Kolye|Küpe|Takı|Altın
Yüzük|Alyans|Parmak|Taş
Şapka|Kasket|Güneş|Başlık
Kemer|Kravat|Pantolon|Takım
Eldiven|Çorap|Kış|Çift
Mont|Kaban|Kış|Fermuar
Gömlek|Tişört|Yaka|Pamuk
Ütü|Saç kurutma makinesi|Elektrik|Sıcak
Süpürge|Paspas|Temizlik|Ev
Çaydanlık|Cezve|Ocak|Demlemek
Android|iPhone|Cep telefonu|Şarj
Windows|macOS|Güncelleme|Masaüstü
Wi-Fi|Bluetooth|Kablosuz|Bağlantı
Twitter|Facebook|Hesap|Beğeni
Discord|Twitch|Yayın|Oyuncu
Trendyol|Hepsiburada|Kargo|Sepet
Yemeksepeti|Getir|Moto|Sipariş
Zoom|Google Meet|Toplantı|Kamera
Apple Watch|Akıllı bileklik|Adım|Kol
Gmail|Outlook|Mesaj|Kutu
PUBG|Fortnite|Silah|Son kalan
Minecraft|Roblox|Blok|Çocuk
Hotspot|Modem|İnternet|Paket
Excel|Google Sheets|Tablo|Formül
Shazam|Google Lens|Tanıma|Arama
QR kod|Barkod|Tarama|Kare
Emoji|Sticker|Mesajlaşma|Yüz
Telefon kılıfı|Ekran koruyucu|Çizik|Cam
Podcast|Sesli kitap|Dinleme|Bölüm
Badminton|Squash|Raket|Salon
Hentbol|Futsal|Top|Kale
Maraton|Yarı maraton|Koşu|Kilometre
Pilates|Yoga|Esneme|Mat
Halter|Vücut geliştirme|Ağırlık|Protein
Okçuluk|Atıcılık|Hedef|Nişan
Karate|Taekwondo|Kuşak|Dövüş
Judo|Aikido|Kimono|Tatami
Golf|Kriket|Sopa|Çim
Formula 1|MotoGP|Pist|Yarış
Ofsayt|Faul|Hakem|VAR
Korner|Taç atışı|Kenar|Orta
Hat-trick|Asist|Gol|Forvet
Şampiyonlar Ligi|Avrupa Ligi|Kupa|Avrupa
Dünya Kupası|Avrupa Şampiyonası|Milli takım|Dört yıl
Olimpiyat|Paralimpik|Madalya|Meşale
Anadolu Efes|Fenerbahçe Beko|Pota|Euroleague
Filenin Sultanları|Potanın Perileri|Kadın sporcu|Milli
Kobe Bryant|Michael Jordan|Basket|Efsane
Neymar|Mbappé|Paris|Dribling
Nadal|Federer|Raket|Kort
Usain Bolt|Michael Phelps|Rekor|Altın
Arda Turan|Hakan Şükür|Milli forma|Efsane
Naim Süleymanoğlu|Taha Akgül|Türk sporcu|Şampiyon
Dalış|Sörf|Deniz|Dalga
Savcı|Noter|Mahkeme|Evrak
Eczacı|Kimyager|Önlük|Formül
Veteriner|Hayvan bakıcısı|Pati|Aşı
Muhasebeci|Bankacı|Rakam|Maaş
Tesisatçı|Elektrikçi|Usta|Tamir
Marangoz|Doğramacı|Ahşap|Atölye
Taksici|Dolmuş şoförü|Yolcu|Ücret
Kasap|Manav|Tezgah|Hal
Terzi|Modacı|Kumaş|Dikiş
Psikolog|Psikiyatrist|Terapi|Seans
Gazeteci|Muhabir|Haber|Mikrofon
Yazılımcı|Hacker|Kod|Klavye
Astronot|Astronom|Gökyüzü|Bilim
Futbolcu|Teknik direktör|Saha|Transfer
Oyuncu|Sunucu|Set|Ekran
Yazar|Şair|Kalem|Kitap
Ressam|Heykeltıraş|Sergi|Fırça
Pazarlamacı|Satış temsilcisi|Müşteri|Hedef
Kaymakam|Vali|Devlet|İl
Belediye başkanı|Muhtar|Mahalle|Seçim
Kurye|Kargocu|Paket|Motor
Cerrah|Anestezi uzmanı|Ameliyat|Ekip
Mezuniyet|Karne günü|Okul|Tören
Kına gecesi|Bekarlığa veda|Gelin|Eğlence
Baby shower|Cinsiyet partisi|Bebek|Balon
Piknik|Mangal|Çim|Ateş
Kamp|Karavan|Çadır|Doğa
Her şey dahil|Yarım pansiyon|Büfe|Rezervasyon
Sevgililer Günü|Anneler Günü|Çiçek|Kutlama
Cuma namazı|Bayram namazı|Cami|Hutbe
Ev partisi|Kulüp gecesi|Müzik|Davet
Kara Cuma|Yaz indirimi|Etiket|Kampanya
Trafik cezası|Park cezası|Radar|Makbuz
Kredi kartı|Banka kartı|Limit|Ödeme
Kira|Aidat|Ev sahibi|Fatura
Uykusuzluk|Yorgunluk|Gece|Göz altı
Gün batımı|Gün doğumu|Güneş|Manzara
Sis|Duman|Görüş|Gri
Sıcak hava dalgası|Kuraklık|Yaz|Su
Deprem|Sel|Afet|Hazırlık
Fırtına|Hortum|Rüzgar|Bulut
Hapşırık|Öksürük|Grip|Mendil
Alerji|Astım|Nefes|Mevsim
Diyet|Oruç|Kilo|Açlık
Hırsızlık|Dolandırıcılık|Mağdur|Şikayet
Mesai|Nöbet|İş|Vardiya
Randevu|Flört|Akşam|Heyecan
Alışkanlık|Hobi|Zaman|Tekrar
Pişmanlık|Utanç|Keşke|Vicdan
Sır|İtiraf|Saklamak|Arkadaş
Tom ve Jerry|Silvester ve Tweety|Kedi|Kovalamaca
Kırmızı Başlıklı Kız|Pamuk Prenses|Masal|Orman
Külkedisi|Uyuyan Güzel|Prenses|Prens
Hansel ve Gretel|Parmak Çocuk|Cadı|Kardeş
Aslan Kral|Madagaskar|Hayvan|Animasyon
Elsa|Rapunzel|Disney|Kız
Game of Thrones|The Witcher|Ejderha|Kılıç
Squid Game|La Casa de Papel|Dizi|Kırmızı
Friends|How I Met Your Mother|Sitcom|Apartman
Behzat Ç|Arka Sokaklar|Komiser|Suç
Aşk-ı Memnu|Binbir Gece|Aşk|Konak
Muhteşem Yüzyıl|Diriliş Ertuğrul|Tarih|Kostüm
Recep İvedik|Eyyvah Eyvah|Film|Komedi
Kemal Sunal|Şener Şen|Yeşilçam|Kült
Barış Manço|Cem Karaca|Anadolu rock|Efsane
Müslüm Gürses|İbrahim Tatlıses|Arabesk|Ses
Sertab Erener|Hadise|Pop|Sahne
Beatles|Rolling Stones|Grup|Plak
Michael Jackson|Elvis Presley|Kral|Dans
Taylor Swift|Beyoncé|Pop yıldızı|Turne
Shakespeare|Dostoyevski|Klasik|Edebiyat
Kral Arthur|Robin Hood|Orta çağ|Efsane
Joker|Darth Vader|Kötü|Film
Superman|Iron Man|Süper güç|Marvel
Ankara|Konya|Başkent|Bozkır
Trabzon|Rize|Karadeniz|Çay
Gaziantep|Hatay|Güneydoğu|Lezzet
Kapadokya|Pamukkale|Turist|Doğal güzellik
Bodrum|Marmaris|Yat|Yaz
Çanakkale|Gelibolu|Boğaz|Tarih
Mardin|Şanlıurfa|Taş ev|Tarihi
Edirne|Kırklareli|Trakya|Sınır
Berlin|Münih|Almanya|Bira
Barselona|Madrid|İspanya|Meydan
New York|Los Angeles|Amerika|Gökdelen
Tokyo|Seul|Asya|Neon
Venedik|Floransa|İtalya|Gondol
Viyana|Prag|Avrupa|Eski şehir
Kahire|İskenderiye|Mısır|Nil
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
