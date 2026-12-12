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
`;

export const DESTE = HAM.trim().split('\n').map((satir) => {
  const [kelime, ...yasak] = satir.split('|').map((s) => s.trim());
  return { kelime, yasak };
});
