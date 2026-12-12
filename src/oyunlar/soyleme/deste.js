// Söyleme! — hazır Türkçe deste. Satır biçimi: Kelime|yasak1|yasak2|yasak3|yasak4|yasak5
const HAM = `
Futbol|top|gol|maç|kale|oyuncu
Penaltı|gol|kaleci|vuruş|faul|hakem
Hakem|düdük|maç|kart|futbol|karar
Ofsayt|futbol|hakem|bayrak|çizgi|pozisyon
Derbi|maç|Galatasaray|Fenerbahçe|rakip|futbol
Basketbol|pota|top|smaç|NBA|sayı
Voleybol|file|smaç|top|servis|Filenin Sultanları
Tenis|raket|kort|top|Wimbledon|file
Yüzme|havuz|su|deniz|kulaç|mayo
Satranç|şah|mat|vezir|tahta|piyon
Tavla|zar|pul|kahve|mars|oyun
Okey|taş|istaka|gösterge|kahvehane|101
Bisiklet|pedal|tekerlek|zincir|binmek|sele
Maraton|koşu|kilometre|yarış|uzun|atlet
Olimpiyat|madalya|altın|oyun|sporcu|dört yıl
Kahvaltı|sabah|yumurta|peynir|çay|zeytin
Menemen|yumurta|domates|biber|soğan|tava
Simit|susam|halka|çay|fırın|açma
Baklava|şerbet|fıstık|tatlı|Gaziantep|yufka
Lahmacun|kıyma|hamur|limon|maydanoz|fırın
Döner|et|tavuk|ekmek|dürüm|şiş
Kokoreç|bağırsak|ekmek|baharat|kuzu|sokak
Mantı|hamur|yoğurt|kıyma|Kayseri|sarımsak
Pizza|İtalyan|peynir|hamur|dilim|sipariş
Hamburger|köfte|ekmek|patates|fast food|ketçap
Çay|demlik|bardak|şeker|Rize|içmek
Türk kahvesi|fincan|köpük|fal|cezve|telve
Ayran|yoğurt|tuz|içecek|köpük|su
Dondurma|soğuk|külah|Maraş|tatlı|yaz
Karpuz|yaz|kırmızı|çekirdek|meyve|kavun
Patlıcan|mor|sebze|karnıyarık|kebap|közlemek
Mangal|kömür|et|ateş|piknik|köfte
Piknik|örtü|mangal|çimen|park|hafta sonu
Düğün|gelin|damat|nikah|halay|takı
Nişan|yüzük|kurdele|söz|evlilik|aile
Doğum günü|pasta|mum|hediye|yaş|kutlama
Bayram|şeker|el öpmek|harçlık|tatil|kurban
Yılbaşı|çam|Noel Baba|hediye|gece yarısı|piyango
Tatil|deniz|otel|izin|yaz|plaj
Kamp|çadır|ateş|orman|uyku tulumu|doğa
Plaj|kum|deniz|şemsiye|güneş|havlu
Otel|oda|resepsiyon|tatil|anahtar|kahvaltı
Havalimanı|uçak|bilet|pasaport|bagaj|uçuş
Uçak|pilot|kanat|havalimanı|uçmak|hostes
Tren|ray|vagon|istasyon|lokomotif|bilet
Vapur|deniz|İstanbul|martı|iskele|simit
Taksi|sarı|şoför|taksimetre|yolcu|araba
Metrobüs|İstanbul|kalabalık|otobüs|durak|yol
Trafik|araba|sıkışık|ışık|yol|korna
Otopark|araba|park|yer|ücret|bekçi
Benzin|araba|depo|istasyon|yakıt|litre
Ehliyet|araba|sınav|sürücü|kurs|belge
Kaza|araba|trafik|sigorta|polis|çarpmak
Garaj|araba|kapı|park|ev|tamir
Tamirci|araba|usta|tamir|alet|sanayi
Polis|suç|karakol|üniforma|hırsız|düdük
İtfaiye|yangın|hortum|su|kırmızı|merdiven
Ambulans|hastane|siren|hasta|acil|sağlık
Hastane|doktor|hemşire|hasta|ameliyat|acil
Doktor|hastane|hasta|ilaç|muayene|tedavi
Diş hekimi|diş|dolgu|ağrı|çekmek|fırça
Eczane|ilaç|reçete|nöbetçi|eczacı|hap
Öğretmen|okul|ders|öğrenci|sınıf|tahta
Okul|öğrenci|öğretmen|ders|zil|teneffüs
Üniversite|kampüs|öğrenci|hoca|bölüm|sınav
Sınav|soru|test|not|çalışmak|kopya
Karne|not|okul|tatil|öğretmen|teşekkür
Kütüphane|kitap|okumak|sessiz|raf|ödünç
Kitap|okumak|sayfa|yazar|roman|kapak
Gazete|haber|kağıt|manşet|köşe yazısı|okumak
Telefon|aramak|cep|ekran|mesaj|şarj
Şarj aleti|telefon|pil|kablo|priz|batarya
Bilgisayar|ekran|klavye|fare|laptop|internet
İnternet|wifi|bağlantı|site|modem|online
Şifre|parola|giriş|gizli|hesap|unutmak
Selfie|fotoğraf|telefon|kendi|poz|kamera
Instagram|fotoğraf|beğeni|takipçi|hikaye|paylaşım
YouTube|video|kanal|abone|izlemek|reklam
Podcast|dinlemek|bölüm|konuşma|kulaklık|ses
Kulaklık|müzik|kulak|dinlemek|kablosuz|ses
Uzaktan kumanda|televizyon|kanal|tuş|pil|kanepe
Televizyon|kanal|dizi|ekran|kumanda|izlemek
Dizi|bölüm|sezon|oyuncu|televizyon|final
Sinema|film|bilet|perde|patlamış mısır|salon
Patlamış mısır|sinema|mısır|tuzlu|film|tane
Konser|müzik|sahne|şarkıcı|bilet|kalabalık
Gitar|tel|müzik|çalmak|akor|enstrüman
Davul|tokmak|ritim|müzik|vurmak|zurna
Karaoke|şarkı|mikrofon|ekran|söylemek|eğlence
Halay|düğün|mendil|dans|davul|el ele
Dans|müzik|ritim|pist|adım|eşlik
Sihirbaz|şapka|tavşan|numara|gösteri|kart
Palyaço|kırmızı burun|sirk|çocuk|güldürmek|makyaj
Sirk|palyaço|çadır|gösteri|akrobat|hayvan
Lunapark|dönme dolap|eğlence|çarpışan araba|bilet|oyuncak
Hayvanat bahçesi|hayvan|kafes|aslan|ziyaret|fil
Aslan|kral|orman|yele|kükremek|kedi
Zürafa|uzun|boyun|Afrika|benek|hayvan
Penguen|buz|kutup|kuş|siyah beyaz|yürümek
Köpek|havlamak|kemik|sadık|kuyruk|evcil
Kedi|miyav|tırmalamak|fare|sokak|patı
Arı|bal|sokmak|kovan|vız|çiçek
Sivrisinek|ısırmak|vızıltı|yaz|kaşıntı|kan
Martı|deniz|kuş|vapur|simit|çığlık
Horoz|sabah|ötmek|tavuk|kümes|ibik
Deve|hörgüç|çöl|güreş|sıcak|kervan
Kaplumbağa|kabuk|yavaş|deniz|sürüngen|yumurta
Kar|beyaz|kış|soğuk|kartopu|yağmak
Yağmur|şemsiye|bulut|ıslak|damla|yağmak
Şemsiye|yağmur|açmak|ıslanmak|sap|güneş
Gökkuşağı|renk|yağmur|güneş|yedi|gökyüzü
Deprem|sarsıntı|yer|bina|fay|büyüklük
Ay|gece|dolunay|uzay|yıldız|hilal
Güneş|sıcak|ışık|sabah|yaz|gökyüzü
Uzay|astronot|gezegen|roket|yıldız|NASA
Saat|zaman|akrep|yelkovan|dakika|kol
Alarm|sabah|uyanmak|saat|zil|erteleme
Uyku|yatak|rüya|gece|yorgun|horlamak
Rüya|uyku|gece|görmek|kabus|yorum
Yastık|uyku|yatak|kafa|kılıf|yumuşak
Pijama|uyku|gece|giymek|yatak|rahat
Bulaşık|tabak|yıkamak|makine|deterjan|mutfak
Çamaşır|yıkamak|makine|kirli|asmak|deterjan
Ütü|kırışık|gömlek|buhar|sıcak|masa
Süpürge|toz|temizlik|halı|elektrik|robot
Buzdolabı|soğuk|mutfak|yiyecek|kapak|dondurucu
Mikrodalga|ısıtmak|mutfak|fırın|dakika|yemek
Asansör|kat|bina|düğme|merdiven|inmek
Merdiven|basamak|kat|çıkmak|inmek|tırabzan
Komşu|kapı|apartman|yan|ev|gürültü
Kapıcı|apartman|ekmek|çöp|kalorifer|bina
Ev sahibi|kira|kiracı|daire|emlak|sözleşme
Kira|ev|ay|ödemek|ev sahibi|zam
Maaş|para|ay|iş|zam|banka
Banka|para|hesap|kart|faiz|kredi
Kredi kartı|banka|ödeme|limit|borç|şifre
Bahşiş|garson|para|restoran|hizmet|teşekkür
Garson|restoran|sipariş|menü|servis|bahşiş
Market|alışveriş|kasa|sepet|ürün|indirim
Pazar|sebze|meyve|tezgah|pazarcı|hafta
İndirim|fiyat|ucuz|kampanya|yüzde|alışveriş
Kargo|paket|teslimat|kurye|sipariş|takip
Hediye|paket|doğum günü|vermek|sürpriz|kurdele
Sürpriz|beklenmedik|parti|hediye|şaşırmak|gizli
Fal|kahve|gelecek|fincan|bakmak|tarot
Nazar boncuğu|mavi|göz|kem|takmak|uğur
Dedikodu|konuşmak|arkadan|haber|komşu|yaymak
Selam|merhaba|el|tanışmak|söylemek|vermek
Sarılmak|kucak|kol|sevgi|hasret|sıkmak
Kıskançlık|sevgili|duygu|başkası|kıskanmak|kalp
Aşk|sevgi|kalp|sevgili|romantik|âşık
Sevgililer günü|şubat|aşk|hediye|çiçek|romantik
Mektup|zarf|yazmak|posta|pul|kağıt
Bayrak|Türk|kırmızı|direk|ay yıldız|dalgalanmak
Harita|yön|ülke|şehir|kıta|kroki
Pusula|yön|kuzey|iğne|harita|kaybolmak
Ada|deniz|kara|tekne|Büyükada|çevre
Köprü|nehir|geçmek|Boğaz|araba|iki yaka
Kale|sur|tarih|savunma|taş|kuşatma
Müze|eser|tarih|sergi|bilet|antik
Hamam|kese|kurna|göbek taşı|terlemek|peştemal
Cami|minare|namaz|ezan|kubbe|cemaat
Robot|makine|yapay zeka|metal|program|insan
Yapay zeka|bilgisayar|robot|akıllı|ChatGPT|öğrenmek
Süper kahraman|güç|pelerin|kurtarmak|kötü|Marvel
Vampir|kan|diş|gece|Drakula|sarımsak
Hayalet|ruh|korku|görünmez|ev|beyaz
Zombi|ölü|yürümek|ısırmak|korku|beyin
Korsan|gemi|hazine|göz bandı|deniz|papağan
Hazine|altın|sandık|harita|kazmak|korsan
Peynir|süt|beyaz|kaşar|tost|kahvaltı
Zeytin|yağ|siyah|yeşil|ağaç|kahvaltı
Bal|arı|petek|tatlı|kaymak|reçel
Reçel|çilek|kavanoz|ekmek|meyve|tatlı
Çorba|kaşık|sıcak|mercimek|tuz|kase
Pilav|pirinç|tavuk|nohut|tane|yan
Makarna|spagetti|İtalyan|salça|haşlamak|erişte
Kebap|et|şiş|Adana|ızgara|acı
Köfte|kıyma|ızgara|ekmek|piyaz|yuvarlak
Pide|hamur|fırın|kayık|kıymalı|peynirli
Börek|yufka|peynir|kat|fırın|patatesli
Gözleme|yufka|sac|ıspanak|ince|hamur
Pasta|doğum günü|krema|dilim|mum|tatlı
Çikolata|kakao|tatlı|bitter|sütlü|kare
Şeker|tatlı|kesme|toz|çay|diyabet
Tuz|deniz|sofra|yemek|tat|beyaz
Biber|acı|kırmızı|yeşil|baharat|dolma
Soğan|ağlamak|kabuk|halka|kesmek|sarımsak
Domates|kırmızı|salça|salata|sebze|meyve
Elma|meyve|ağaç|Newton|yeşil|kırmızı
Muz|sarı|kabuk|maymun|meyve|soymak
Portakal|suyu|turuncu|narenciye|meyve|vitamin
Üzüm|bağ|şarap|salkım|kuru|meyve
Kavun|karpuz|sarı|yaz|meyve|dilim
Kahve|fincan|kafein|espresso|çekirdek|sabah
Su|içmek|şişe|bardak|musluk|susuzluk
Gazoz|kola|asitli|baloncuk|şişe|içecek
Milkshake|süt|dondurma|pipet|bardak|çilek
Salep|tarçın|sıcak|kış|süt|içecek
Boza|Vefa|kış|leblebi|mayalı|içecek
Şalgam|acı|havuç|Adana|kebap|mor
Turşu|salamura|lahana|kavanoz|ekşi|salatalık
Ekmek|fırın|buğday|somun|dilim|un
Un|buğday|hamur|değirmen|ekmek|toz
Yumurta|tavuk|kabuk|sarı|haşlama|sahan
Tavuk|piliç|kanatlı|et|kümes|but
Balık|deniz|olta|pul|ağ|ızgara
Yatak|uyku|yastık|çarşaf|oda|battaniye
Battaniye|örtmek|yün|yatak|sıcak|kış
Perde|pencere|tül|kumaş|güneş|asmak
Halı|yer|zemin|toz|yıkama|kilim
Koltuk|oturmak|salon|kanepe|rahat|minder
Masa|sandalye|yemek|ayak|mutfak|sofra
Sandalye|oturmak|masa|ayak|arka|tabure
Dolap|giysi|raf|kapı|elbise|mutfak
Ayna|yansıma|bakmak|cam|yüz|boy
Lamba|ışık|ampul|abajur|elektrik|aydınlatma
Ampul|ışık|lamba|elektrik|yanmak|patlamak
Priz|fiş|elektrik|şarj|duvar|uzatma
Anahtar|kapı|kilit|çilingir|deste|çevirmek
Kilit|anahtar|kapı|asma|şifre|açmak
Çekmece|masa|dolap|açmak|içi|gözü
Tencere|yemek|kapak|ocak|pişirmek|çelik
Tava|yağ|ocak|kızartmak|yapışmaz|yumurta
Çaydanlık|çay|demlik|ocak|su|kaynamak
Bardak|cam|su|içmek|çay|tabak
Kaşık|çatal|bıçak|yemek|çorba|sofra
Çatal|kaşık|bıçak|yemek|diş|sofra
Bıçak|kesmek|keskin|mutfak|çatal|ekmek
Tabak|yemek|çanak|sofra|porselen|yıkamak
Sabun|köpük|banyo|el|yıkamak|temiz
Şampuan|saç|köpük|banyo|yıkamak|kokulu
Havlu|banyo|kurulamak|ıslak|peştemal|plaj
Diş fırçası|macun|diş|ağız|sabah|temizlemek
Tarak|saç|taramak|düzeltmek|plastik|dişli
Tıraş|sakal|jilet|köpük|berber|makine
Berber|saç|kesmek|tıraş|makas|sakal
Kuaför|saç|boya|fön|kadın|makas
Parfüm|koku|sıkmak|şişe|esans|kokmak
Gözlük|göz|cam|numara|burun|miyop
Cüzdan|para|kart|cep|deri|kimlik
Çanta|omuz|taşımak|sırt|el|fermuar
Şapka|baş|güneş|kep|bere|takmak
Ayakkabı|ayak|bağcık|çift|numara|giymek
Çorap|ayak|çift|kokmak|pamuk|delik
Mont|kış|soğuk|giymek|kalın|fermuar
Kot|pantolon|mavi|jean|denim|cep
Fermuar|çekmek|diş|pantolon|çanta|kapatmak
Düğme|ilik|gömlek|iğne|dikmek|iliklemek
Terzi|dikmek|kumaş|iğne|elbise|ölçü
Bavul|valiz|seyahat|tatil|tekerlek|eşya
Fener|ışık|pil|karanlık|el|elektrik
Pil|şarj|enerji|kumanda|saat|bitmek
Çakmak|ateş|sigara|yakmak|gaz|kibrit
Mum|ışık|ateş|balmumu|pasta|yanmak
Şömine|ateş|odun|kış|duman|ısınmak
Soba|odun|ısıtma|kış|kömür|ateş
Klima|serin|soğuk|sıcak|yaz|uzaktan kumanda
Vantilatör|rüzgar|pervane|serin|yaz|fan
Ocak|mutfak|tencere|gaz|yemek|pişirmek
Fırın|pişirmek|kek|ekmek|sıcak|mutfak
Balkon|çiçek|dışarı|kat|korkuluk|çamaşır
Bahçe|çiçek|ağaç|çim|sulamak|ev
Çatı|ev|kiremit|üst|yağmur|baca
Çiçek|gül|bahçe|koku|vazo|saksı
Ağaç|yaprak|gövde|dal|orman|kök
Orman|ağaç|yeşil|yabani|kamp|yaprak
Dağ|zirve|tırmanmak|yüksek|kar|tepe
Göl|su|balık|durgun|kıyı|deniz
Nehir|akmak|su|köprü|deniz|ırmak
Şelale|su|düşmek|dökülmek|yüksek|akarsu
Mağara|karanlık|yarasa|dağ|kaya|in
Çöl|kum|deve|sıcak|susuz|vaha
Volkan|lav|patlamak|yanardağ|dağ|ateş
Fırtına|rüzgar|yağmur|şimşek|gök gürültüsü|deniz
Şimşek|çakmak|gök gürültüsü|yıldırım|ışık|fırtına
Sis|görüş|bulut|beyaz|sabah|yoğun
Rüzgar|esmek|hava|fırtına|yel|uçurtma
Sahil|deniz|kum|kıyı|plaj|dalga
Dalga|deniz|köpük|sörf|sahil|kıyı
Yıldız|gökyüzü|gece|parlak|kayan|dilek
Bulut|gökyüzü|yağmur|beyaz|pamuk|gri
Fil|hortum|büyük|gri|Afrika|dev
Maymun|muz|ağaç|dal|primat|taklit
Kurt|uluma|sürü|orman|vahşi|köpek
Tilki|kurnaz|kızıl|orman|tavşan|kuyruk
Ayı|kutup|bal|kış|orman|uyku
Tavşan|havuç|kulak|zıplamak|Paskalya|tüy
At|binmek|nal|yele|süvari|koşmak
İnek|süt|boynuz|ot|çiftlik|sığır
Koyun|yün|süt|kuzu|çoban|meleme
Kuş|uçmak|kanat|yuva|gaga|tüy
Kartal|av|dağ|yırtıcı|pençe|gaga
Baykuş|gece|ötmek|göz|bilge|ağaç
Yılan|zehir|sürünmek|ısırmak|pul|kobra
Timsah|nehir|diş|yeşil|sürüngen|Nil
Yunus|deniz|zıplamak|zeki|balık|akvaryum
Köpekbalığı|deniz|diş|Jaws|yüzgeç|saldırmak
Kelebek|kanat|renkli|tırtıl|uçmak|koza
Karınca|küçük|yuva|çalışkan|ısırmak|şeker
Örümcek|ağ|böcek|sekiz|bacak|tuzak
Kurbağa|zıplamak|yeşil|gölet|prens|öpmek
Fare|peynir|kedi|kemirgen|küçük|delik
Sincap|fındık|ağaç|kuyruk|kemirgen|tırmanmak
Papağan|konuşmak|taklit|renkli|kafes|kuş
Hamsi|Karadeniz|balık|küçük|tava|Trabzon
Ahtapot|kol|sekiz|mürekkep|deniz|dokunaç
Aşçı|yemek|mutfak|şef|pişirmek|restoran
Mühendis|proje|bina|hesap|fabrika|diploma
Avukat|dava|mahkeme|hukuk|müvekkil|savunma
Pilot|uçak|kokpit|havalimanı|kaptan|uçurmak
Çiftçi|tarla|tarım|hasat|traktör|köy
Şoför|araba|direksiyon|sürmek|otobüs|ehliyet
Bakkal|mahalle|market|ekmek|sigara|veresiye
Kasap|et|bıçak|kıyma|dana|dükkan
Hemşire|hastane|iğne|doktor|beyaz|bakım
Mimar|bina|proje|çizim|plan|inşaat
Ressam|resim|fırça|tuval|boya|sanatçı
Oyuncu|film|sahne|rol|sinema|tiyatro
Astronot|uzay|roket|Ay|gezegen|NASA
Kaptan|gemi|vapur|uçak|dümen|deniz
Bekçi|gece|düdük|mahalle|nöbet|ramazan
Ödev|ders|okul|öğretmen|yapmak|defter
Defter|yazmak|kalem|sayfa|okul|çizgili
Kalem|yazmak|silgi|kurşun|defter|mürekkep
Toplantı|ofis|patron|sunum|konuşmak|masa
Patron|iş|maaş|şirket|müdür|çalışan
Mesai|iş|saat|fazla|çalışmak|ofis
Çadır|kamp|uyku|doğa|direk|fermuar
Şezlong|plaj|güneş|yatmak|havuz|tatil
Havuz|yüzme|su|klor|plaj|mayo
Pasaport|vize|uçak|yurtdışı|kimlik|sınır
Fotoğraf makinesi|çekmek|resim|lens|flaş|poz
Galatasaray|Cimbom|Sarı|Kırmızı|İstanbul|Futbol
Fenerbahçe|Kanarya|Sarı|Lacivert|Kadıköy|Futbol
Beşiktaş|Kartal|Siyah|Beyaz|Vodafone|Futbol
Trabzonspor|Bordo|Mavi|Karadeniz|Fırtına|Futbol
Şampiyonlar Ligi|Avrupa|Kupa|Final|Takım|Kulüp
Dünya Kupası|Dört yıl|Kupa|Milli|Final|Futbol
Messi|Arjantin|Barcelona|Futbolcu|Ronaldo|Gol
Cristiano Ronaldo|Portekiz|Real Madrid|Futbolcu|Messi|Gol
Arda Turan|Atletico|Barcelona|Futbolcu|Galatasaray|Milli
Hakan Şükür|Gol|Galatasaray|Futbolcu|Milli|Dünya Kupası
Fatih Terim|İmparator|Teknik direktör|Galatasaray|Futbol|Hoca
VAR|Hakem|Video|Karar|Penaltı|Ofsayt
Korner|Köşe|Bayrak|Kale|Atış|Hakem
Naim Süleymanoğlu|Cep Herkülü|Halter|Altın|Madalya|Olimpiyat
Formula 1|Yarış|Pilot|Hız|Araba|Pist
Güreş|Yağlı|Kırkpınar|Pehlivan|Minder|Er meydanı
Milli Takım|Türkiye|Forma|Ay yıldız|Futbol|Maç
Filenin Sultanları|Voleybol|Kadın|Milli|Türkiye|Takım
Tarkan|Şımarık|Şarkıcı|Öpücük|Megastar|Türk
Sezen Aksu|Minik Serçe|Şarkıcı|Sanatçı|Türk|Kraliçe
Ajda Pekkan|Süperstar|Şarkıcı|Sahne|Türk|Pop
İbrahim Tatlıses|İbo|Şarkıcı|Urfa|Türkü|Müzik
Barış Manço|Dönence|Müzik|Bıyık|Şarkıcı|Kurtuluş
Orhan Gencebay|Arabesk|Bağlama|Müzik|Şarkıcı|Usta
Müslüm Gürses|Arabesk|Baba|Şarkıcı|Müzik|Hüzün
Kenan Doğulu|Şarkıcı|Pop|Türk|Sahne|Albüm
Sertab Erener|Eurovision|Şarkıcı|Türk|Pop|Birincilik
Eurovision|Şarkı|Yarışma|Avrupa|Ülke|Puan
Rap|Müzik|Hip hop|Şarkı|Sözler|Mikrofon
Spotify|Müzik|Dinlemek|Şarkı|Uygulama|Liste
Bağlama|Saz|Telli|Türkü|Çalgı|Halk
Michael Jackson|Pop|Şarkıcı|Ay yürüyüşü|Thriller|Dans
Beyonce|Şarkıcı|ABD|Pop|Jay-Z|Ünlü
Taylor Swift|Şarkıcı|ABD|Pop|Albüm|Turne
Elon Musk|Tesla|SpaceX|Milyarder|Twitter|Roket
Mark Zuckerberg|Facebook|Meta|Kurucu|Milyarder|İnternet
Bill Gates|Microsoft|Milyarder|Kurucu|Bilgisayar|Windows
Steve Jobs|Apple|iPhone|Kurucu|Mac|Telefon
Einstein|Bilim insanı|Görelilik|Dahi|Fizik|Saç
Atatürk|Cumhuriyet|Kurucu|Mustafa Kemal|Gazi|Başkomutan
Fatih Sultan Mehmet|İstanbul|Fetih|Padişah|Osmanlı|1453
Kanuni|Süleyman|Padişah|Osmanlı|Muhteşem|Sultan
Napolyon|Fransa|İmparator|Savaş|Kısa|Waterloo
Kleopatra|Mısır|Kraliçe|Antik|Güzel|Firavun
Cengiz Han|Moğol|Han|Fatih|Ordu|Orta Asya
Çanakkale|Savaş|Boğaz|Zafer|Gelibolu|1915
Kurtuluş Savaşı|Mustafa Kemal|Ankara|Milli|Mücadele|Zafer
Osmanlı|Padişah|İmparatorluk|Sultan|Saray|Tarih
Roma|İmparatorluk|İtalya|Gladyatör|Antik|Kolezyum
Truva|At|Savaş|Antik|Çanakkale|Homeros
Ayasofya|İstanbul|Cami|Müze|Kilise|Sultanahmet
Pamukkale|Travertenler|Beyaz|Kaplıca|Denizli|Havuz
Efes|Antik|Selçuk|Kent|İzmir|Harabe
Galata Kulesi|İstanbul|Kule|Beyoğlu|Manzara|Boğaz
Anıtkabir|Ankara|Atatürk|Mezar|Anıt|Ziyaret
Karagöz|Hacivat|Gölge|Oyun|Perde|Kukla
Nasreddin Hoca|Fıkra|Eşek|Akşehir|Komik|Hikaye
Keloğlan|Masal|Kel|Anne|Padişah|Çocuk
Ramazan|Oruç|İftar|Sahur|Davul|Bayram
Lokum|Şeker|Tatlı|Yumuşak|Hafız Mustafa|Pudra
Künefe|Tatlı|Peynir|Hatay|Şerbet|Kadayıf
Adana|Kebap|Şehir|Acı|Çukurova|Şalgam
Çiğ köfte|Acı|Lavaş|Etsiz|Marul|Nar ekşisi
Dolma|Yaprak|Zeytinyağı|Pirinç|Asma|Sarma
Sarma|Yaprak|Pirinç|Dolma|Yoğurt|Zeytinyağı
Karadeniz|Hamsi|Trabzon|Çay|Yayla|Deniz
Balık ekmek|Eminönü|Sandviç|Köprü|Tekne|Limon
Minecraft|Oyun|Küp|Blok|Kazmak|İnşa
Fortnite|Oyun|Savaş|Battle royale|Dans|Çocuk
Netflix|Dizi|Film|Abonelik|İzlemek|Platform
Squid Game|Dizi|Kore|Netflix|Oyun|Kırmızı
Game of Thrones|Dizi|Ejderha|Taht|Kış|Kral
Harry Potter|Büyücü|Hogwarts|Asa|Gözlük|Kitap
Star Wars|Film|Uzay|Işın kılıcı|Jedi|Darth Vader
Titanic|Film|Gemi|Buzdağı|Leonardo|Batmak
Avatar|Film|Mavi|Pandora|Cameron|Gezegen
Batman|Süper kahraman|Gotham|Pelerin|Joker|Yarasa
Örümcek Adam|Süper kahraman|Ağ|Peter Parker|Marvel|Maske
Joker|Batman|Gülmek|Palyaço|Film|Kötü
Recep İvedik|Şahan Gökbakar|Film|Komedi|Dağ|Çirkin
Kurtlar Vadisi|Polat Alemdar|Dizi|Mafya|Silah|Pusu
Aşk-ı Memnu|Dizi|Aşk|Yasak|Bihter|Beyaz
Leyla ile Mecnun|Dizi|Film|Aşk|Komedi|Mecnun
Yeşilçam|Sinema|Eski|Film|Türk|Siyah beyaz
Kemal Sunal|Komedi|Şaban|Oyuncu|Yeşilçam|Film
Cem Yılmaz|Komedyen|Stand-up|Film|Komik|Gora
Stand-up|Komedyen|Komik|Sahne|Mikrofon|Gülmek
Survivor|Yarışma|Ada|Gönüllüler|Ünlüler|Dokunulmazlık
MasterChef|Yemek|Yarışma|Şef|Tabak|Mutfak
Kim Milyoner Olmak İster|Yarışma|Soru|Para|Joker|Şık
Fragman|Film|Tanıtım|Dizi|Video|İzlemek
Oscar|Ödül|Film|Heykel|Amerika|Tören
Altın Portakal|Antalya|Film|Ödül|Festival|Sinema
Emoji|Mesaj|Yüz|Gülen|Telefon|Sembol
Meme|Komik|İnternet|Fotoğraf|Paylaşmak|Espri
Hashtag|Kare|Etiket|Twitter|Instagram|Paylaşım
Trend|Gündem|Moda|Popüler|Twitter|Herkes
Fenomen|Instagram|Takipçi|Ünlü|Sosyal medya|Paylaşmak
Influencer|Fenomen|Takipçi|Reklam|Instagram|Sosyal medya
Takipçi|Instagram|Hesap|Sosyal medya|Beğeni|Fenomen
Story|Instagram|Paylaşım|Yirmi dört|Fotoğraf|Video
TikTok|Video|Dans|Kısa|Çin|Uygulama
WhatsApp|Mesaj|Grup|Uygulama|Yazmak|Arkadaş
Grup sohbeti|WhatsApp|Mesaj|Arkadaş|Yazmak|Bildirim
Wi-Fi|İnternet|Şifre|Modem|Kablosuz|Bağlanmak
Bluetooth|Kablosuz|Kulaklık|Bağlanmak|Telefon|Mavi
Virüs|Bilgisayar|Hastalık|Bulaşmak|Antivirüs|Grip
Yazılım|Kod|Bilgisayar|Program|Geliştirici|Uygulama
Drone|Uçan|Kamera|Pervane|Uzaktan|Çekim
Elektrikli araba|Tesla|Şarj|Benzin|Motor|Otomobil
Kripto para|Bitcoin|Dijital|Borsa|Madeni|Cüzdan
Bitcoin|Kripto|Dijital|Para|Madenci|Coin
ChatGPT|Yapay zeka|Sohbet|Soru|Robot|Yazı
Kara delik|Uzay|Işık|Yutmak|Yıldız|Çekim
Yerçekimi|Newton|Elma|Düşmek|Dünya|Kuvvet
Roket|Uzay|Fırlatmak|Yakıt|NASA|Havaya
DNA|Gen|Genetik|Kalıtım|Sarmal|Hücre
Atom|Molekül|Çekirdek|Elektron|Proton|Küçük
Periyodik tablo|Element|Kimya|Tablo|Atom|Sembol
Aşı|İğne|Hastalık|Bağışıklık|Doktor|Koruma
Antibiyotik|İlaç|Bakteri|Doktor|Hap|Enfeksiyon
Pandemi|Salgın|Korona|Maske|Karantina|Hastalık
Küresel ısınma|Dünya|İklim|Sıcaklık|Buz|Doğa
Geri dönüşüm|Çöp|Plastik|Kağıt|Cam|Doğa
Tsunami|Dev|Dalga|Deniz|Deprem|Su
Aurora|Kuzey|Işık|Gökyüzü|Renkli|Kutup
Hayal kırıklığı|Beklenti|Üzülmek|Umut|Moral|Bozulmak
Nostalji|Eski|Geçmiş|Anı|Özlem|Çocukluk
Özlem|Uzak|Hasret|Sevgili|Görmek|Aramak
Mutluluk|Gülmek|Sevinç|Hoş|Keyif|Huzur
Cesaret|Korku|Yürek|Yiğit|Kahraman|Korkmamak
Sabır|Beklemek|Acele|Tahammül|Dayanmak|Sakin
Vicdan|İç ses|Doğru|Yanlış|Rahatsız|Pişmanlık
Pişmanlık|Keşke|Yapmak|Üzülmek|Hata|Vicdan
Şans|Kader|Talih|Piyango|Uğur|Kısmet
Kader|Alın yazısı|Yazgı|Önceden|Şans|Kısmet
Hayal|Rüya|Düşünmek|Gerçek|Uyku|Geleceğe
Utanmak|Kızarmak|Mahcup|Yüz|Rezil|Sıkılmak
Heyecan|Kalp|Çarpmak|Sınav|Sabırsız|Titremek
Merak|Öğrenmek|Soru|Sormak|Kedi|Bilmek
Pireyi deve yapmak|Abartmak|Büyütmek|Küçük|Olay|Şişirmek
Kaleci|Eldiven|Gol|Kale|Yedi|Kurtarış
Transfer|Futbolcu|Kulüp|Sözleşme|Bonservis|Takım
Boks|Ring|Eldiven|Yumruk|Maç|Dövüş
Kayak|Kar|Pist|Dağ|Uludağ|Sporu
Rock|Gitar|Müzik|Grup|Konser|Davul
Nargile|Tütün|Duman|Kahve|Elma|İçmek
Kapadokya|Peribacası|Balon|Nevşehir|Göreme|Vadi
Boğaz|İstanbul|Köprü|Deniz|Vapur|Yalı
Kandil|Gece|Din|Simit|Dua|Ramazan
İftar|Oruç|Akşam|Ezan|Yemek|Ramazan
Sahur|Oruç|Gece|Davul|Yemek|Ramazan
Hacker|Bilgisayar|Şifre|Siber|Saldırı|Çalmak
`;

export const DESTE = HAM.trim().split('\n').map((satir) => {
  const [kelime, ...yasak] = satir.split('|').map((s) => s.trim());
  return { kelime, yasak };
});
