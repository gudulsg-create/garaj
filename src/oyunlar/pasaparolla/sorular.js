// Pasaparolla — soru bankası. Her satır: cevap|soru. Birden çok doğru yazım "/" ile ayrılır, ilki ekranda görünür.
// Cevap kendi harfiyle başlar; zamanla değişebilecek bilgi (rekor, görevdeki kişi) yazma.

const HAM = {
  A: `
arı|Bal yapan, iğnesiyle sokan böcek
Ankara|Türkiye'nin başkenti
ayçiçeği|Çekirdeği çitlenen, yüzünü güneşe dönen sarı bitki
akvaryum|Evde balık beslenen cam kap
astronot|Uzaya giden kişi
anahtar|Kilidi açmaya yarayan alet
alfabe|Bir dilin harflerinin belli sıraya dizilmiş bütünü
aşure|Buğday, nohut ve kuru meyveyle yapılıp komşulara dağıtılan tatlı
Amazon|Güney Amerika'daki dev yağmur ormanlarının ve nehrin adı
ambulans|Hastaları sirenle hastaneye yetiştiren araç
asansör|Binalarda katlar arasında insan taşıyan kabin
atmosfer|Dünya'yı saran gaz tabakası
avukat|Mahkemede müvekkilini savunan kişi
arkeolog|Kazı yaparak eski uygarlıkları araştıran bilim insanı
Atina|Yunanistan'ın başkenti`,
  B: `
baklava|Gaziantep'in fıstıklı, ince yufkalı ünlü tatlısı
balina|Nefes almak için yüzeye çıkıp su püskürten dev deniz memelisi
barometre|Hava basıncını ölçen alet
Berlin|Almanya'nın başkenti
bumerang|Fırlatılınca geri dönen Avustralya kökenli araç
buzdolabı|Yiyecekleri soğuk tutan mutfak eşyası
bukalemun|Renk değiştirebilen sürüngen
Bursa|Uludağ'ın eteğindeki, İskender kebabıyla ünlü şehir
bayrak|Bir ülkenin direğe çekilen simgesi
bisiklet|Pedal çevirerek sürülen iki tekerlekli taşıt
böbrek|Kanı süzüp idrar oluşturan organ
Brezilya|Güney Amerika'nın en kalabalık, futboluyla ünlü ülkesi
beşik|Bebeklerin sallanarak uyutulduğu küçük yatak
bekçi|Bir yeri geceleri koruyup gözeten görevli
bilet|Sinemaya ya da otobüse binerken gösterilen kâğıt`,
  C: `
cüzdan|Para ve kart taşınan küçük çanta
cacık|Yoğurt, salatalık ve sarımsakla yapılan soğuk yiyecek
ceviz|Kabuklu, içi beyne benzeyen yemiş
cami|Müslümanların toplu ibadet yeri
cumhuriyet|Türkiye'de 29 Ekim 1923'te ilan edilen yönetim biçimi
Cezayir|Yüz ölçümü en büyük Afrika ülkesi
cımbız|Kaş almaya yarayan küçük maşa
cirit|At üstünde değnek atılarak oynanan geleneksel spor
cerrah|Ameliyat yapan doktor
cüce|Masalda Pamuk Prenses'in yedi arkadaşından her biri
cam|Pencerelere takılan saydam, kırılgan madde
ceket|Takım elbisenin üst parçası
cetvel|Düz çizgi çekmeye ve uzunluk ölçmeye yarayan araç
cuma|Haftanın beşinci günü
casus|Gizlice bilgi toplayan ajan`,
  Ç: `
çay|Rize'nin ince belli bardakta içilen ünlü ürünü
çekirge|Uzun arka bacaklarıyla sıçrayan, tarlalara zarar veren böcek
çilek|Üstünde minik çekirdekleri olan kırmızı bahar meyvesi
Çanakkale|Truva antik kentinin bulunduğu il
çadır|Kampta kurulan bez barınak
Çin|Pekin hangi ülkenin başkentidir?
çığ|Dağdan yuvarlanarak büyüyen kar kütlesi
çikolata|Kakaodan yapılan, tablet halinde satılan tatlı
çita|Karada en hızlı koşan hayvan
çöl|Çok az yağış alan, kumlarla kaplı geniş arazi
çorap|Ayağa ayakkabıdan önce giyilen giysi
çekiç|Çivi çakmaya yarayan alet
çırak|Ustanın yanında meslek öğrenen genç
çiğ köfte|İsotla yoğrulan, marula sarılıp yenen Şanlıurfa lezzeti
çember|Merkeze eşit uzaklıktaki noktaların oluşturduğu kapalı eğri`,
  D: `
deve|Çölde uzun süre susuz kalabilen hörgüçlü hayvan
deprem|Fay hatlarının kırılmasıyla yerin sarsılması
Diyarbakır|Surları ve karpuzuyla ünlü il
dondurma|Kahramanmaraş'ın dövülerek yapılan soğuk tatlısı
davul|Ramazanda sahurda tokmakla çalınan çalgı
dürbün|Uzaktaki nesneleri yakın gösteren iki gözlü alet
diş hekimi/dişçi|Çürük dolduran, kanal tedavisi yapan kişi
dinozor|Milyonlarca yıl önce soyu tükenen dev sürüngen
Danimarka|Başkenti Kopenhag olan ülke
dolunay|Ay'ın tam yuvarlak göründüğü evre
dalgıç|Denizin altında tüple çalışan kişi
düdük|Hakemin maçta öttürdüğü alet
defter|Öğrencilerin içine yazı yazdığı yapraklı kırtasiye
domino|Üzerinde noktalar olan taşlarla oynanan, dizilip devrilen oyun
doping|Sporcunun yasaklı madde kullanması`,
  E: `
elma|Newton'un başına düştüğü anlatılan meyve
Edirne|Selimiye Camii'nin bulunduğu il
ekvator|Dünya'yı kuzey ve güney yarım küreye ayıran hayali çizgi
ejderha|Masallarda ağzından ateş püskürten yaratık
enginar|Zeytinyağlısı yapılan, dikenimsi yapraklı sebze
Everest|Dünyanın deniz seviyesinden en yüksek dağı
eldiven|Soğukta ellere giyilen giysi
eczane|İlaç satılan dükkân
Erzurum|Palandöken'iyle ve cağ kebabıyla ünlü il
ezan|Müslümanları namaza çağıran sesli davet
emzik|Bebeğin ağzına verilen, onu sakinleştiren nesne
erozyon|Toprağın su ve rüzgârla aşınıp taşınması
Efes|İzmir Selçuk'ta Celsus Kütüphanesi'nin bulunduğu antik kent
Einstein|Görelilik kuramıyla tanınan fizikçinin soyadı
emekli|Çalışma yılını doldurup işten ayrılan ve maaş almayı sürdüren kişi`,
  F: `
fil|Hortumu olan en büyük kara hayvanı
Fransa|Başkenti Paris olan ülke
fındık|Giresun ve Ordu'yla özdeşleşen kabuklu yemiş
fener|Kıyı kulesinde gemilere yol gösteren ışık
flüt|Yan tutularak üflenen çalgı
fesleğen|Pesto sosunun temel otu
fotosentez|Bitkilerin ışıkla besin üretmesi
fırın|Ekmek pişirilen yer
Fırat|Türkiye'den doğup Dicle'yle birleşen nehir
Finlandiya|Başkenti Helsinki olan ülke
fermuar|Pantolon ve montlarda dişleri birbirine geçen kapama düzeni
fosil|Taşlaşmış canlı kalıntısı
firavun|Eski Mısır hükümdarlarına verilen ad
Fatih|İstanbul'u fetheden II. Mehmet'in unvanı
fincan|Türk kahvesinin içildiği küçük kap`,
  G: `
Galileo|Teleskopla Jüpiter'in uydularını keşfeden, "yine de dönüyor" sözüyle anılan bilgin
gitar|Genellikle altı telli, penayla da çalınan çalgı
Güneş|Dünya'nın çevresinde döndüğü yıldız
Göbeklitepe|Şanlıurfa'daki, bilinen en eski tapınak alanlarından biri
gökkuşağı|Yağmurdan sonra çıkan yedi renkli yay
gergedan|Burnunda boynuzu olan iri hayvan
gözlük|İyi göremeyenlerin taktığı camlı eşya
güvercin|Eskiden mektup taşıtılan, barışın simgesi kuş
gemi|Kaptanın yönettiği büyük deniz taşıtı
gelincik|Baharda kırlarda açan kırmızı çiçek
gazete|Haberlerin basıldığı günlük yayın
güreş|Kırkpınar'da yağlısı yapılan spor
gelin|Düğünde beyaz duvak takan kişi
gram|Kilogramın binde biri
Gana|Başkenti Akra olan Batı Afrika ülkesi`,
  H: `
hamsi|Karadeniz'in en ünlü küçük balığı
halı|Hereke'nin düğüm düğüm dokunan ünlü ürünü
Hatay|Türkiye'nin künefesiyle ünlü en güney ili
helikopter|Tepesindeki pervaneyle havada asılı durabilen araç
hipopotam|Su aygırının öbür adı
hemşire|Hastanede hastaların bakımını yapan sağlık çalışanı
Hollanda|Lalesi ve yel değirmenleriyle ünlü ülke
heykel|Taş ya da bronzdan yapılan üç boyutlu sanat eseri
harita|Yeryüzünün küçültülerek kâğıda çizilmiş hali
hidrojen|Simgesi H olan en hafif element
hayalet|Perili evde dolaştığına inanılan beyaz çarşaflı varlık
horoz|Sabahları öten kümes hayvanı
hamam|Göbek taşında kese yapılan yıkanma yeri
Hindistan|Tac Mahal'in bulunduğu ülke
hakem|Futbolda sarı ve kırmızı kart gösteren kişi`,
  I: `
ıhlamur|Kışın çayı içilen, hoş kokulu çiçekleri olan ağaç
ıspanak|Temel Reis'e güç veren yeşil yapraklı sebze
ızgara|Köftenin ateş üstünde pişirildiği demir çubuklu araç
ıstakoz|Kıskaçları olan, pişince kızaran lüks deniz ürünü
Isparta|Gülüyle ünlü il
Irak|Başkenti Bağdat olan ülke
ırmak|Denize ya da göle dökülen büyük akarsu
ıslık|Dudakları büzüp üfleyerek çıkarılan ses
ışık|Saniyede yaklaşık 300 bin kilometre yol alan şey
ısırgan|Dokununca deriyi yakan ot
Iğdır|Türkiye'nin Nahçıvan'a komşu olan ili
ırgat|Tarlada gündelikle çalışan işçi
ıstampa|Mühür ya da kaşenin mürekkeplendiği kutu
ıssız|Kimsenin yaşamadığı ada için kullanılan sıfat
ısı|Sıcak cisimden soğuk cisme geçen enerji`,
  İ: `
İstanbul|İki kıtaya yayılan, Boğaz'ıyla ünlü şehir
incir|Aydın'la özdeşleşen, kurusu da yenen meyve
İzmir|Saat Kulesi ve Kordon'uyla ünlü şehir
İtalya|Çizmeye benzeyen Avrupa ülkesi
iğne|Dikiş dikerken iplik geçirilen sivri alet
imza|Belgenin altına atılan, kişiye özgü yazı
itfaiye|Yangını söndüren ekip
istiridye|İçinde inci oluşabilen deniz kabuklusu
İspanya|Boğa güreşi ve flamenkosuyla ünlü ülke
iskele|Vapurun yanaştığı yer
iskelet|Vücuttaki kemiklerin bütünü
İzlanda|Başkenti Reykjavik olan ada ülkesi
ihracat|Yurt dışına mal satma işi
inek|Süt veren büyükbaş çiftlik hayvanı
imsak|Oruca başlama vakti`,
  J: `
jilet|Tıraş olmak için kullanılan ince, keskin bıçak
jandarma|Kırsal alanlarda güvenliği sağlayan kolluk gücü
jöle|Saça şekil vermek için sürülen parlak madde
judo|Japon kökenli, kuşaklı dövüş sporu
jüri|Yarışmacılara puan veren kurul
jeton|Eskiden turnikede ve ankesörlü telefonda para yerine kullanılan metal
jokey|Yarış atına binen kişi
jeneratör|Elektrik kesilince devreye giren üreteç
jaguar|Amerika kıtasının en büyük benekli yırtıcı kedisi
Japonya|Tokyo hangi ülkenin başkentidir?
jeoloji|Yer kabuğunu ve kayaçları inceleyen bilim
Jamaika|Bob Marley'nin ve Usain Bolt'un ülkesi
jest|El, kol ve baş hareketiyle yapılan anlatım
Jüpiter|Güneş sisteminin en büyük gezegeni
jimnastik|Kulplu beygir ve halka gibi aletleri olan spor`,
  K: `
Kapadokya|Peribacaları ve balonlarıyla ünlü bölge
karınca|Masalda ağustos böceğinin çalışkan komşusu
kanguru|Yavrusunu kesesinde taşıyan Avustralya hayvanı
karpuz|Dışı yeşil, içi kırmızı yaz meyvesi
kemençe|Karadeniz horonunun yaylı çalgısı
Konya|Mevlana'nın türbesinin bulunduğu il
kütüphane|Kitap ödünç alınan yer
kaplumbağa|Evini sırtında taşıyan yavaş hayvan
kelebek|Tırtılın dönüştüğü renkli kanatlı böcek
kaleci|Futbolda topu elle tutabilen oyuncu
kuyruklu yıldız|Halley hangi tür gök cismidir?
Kanada|Bayrağında akçaağaç yaprağı olan ülke
kurbağa|Masalda öpülünce prense dönüşen hayvan
karaciğer|Vücudun en büyük iç organı
kumbara|Çocukların bozuk para biriktirdiği kutu`,
  L: `
limon|Çayın yanına dilimlenen ekşi sarı meyve
lahmacun|Üstüne kıymalı harç sürülüp fırınlanan ince hamur
Londra|İngiltere'nin başkenti
lale|Osmanlı'da bir devre adını veren çiçek
leylek|Bebekleri getirdiği söylenen göçmen kuş
lokum|Türk kahvesinin yanında ikram edilen, güllüsü sevilen şekerleme
lens|Gözlük yerine göze takılan saydam parça
labirent|Çıkışı zor bulunan karmaşık yollar
Lübnan|Bayrağında sedir ağacı olan ülke
leopar|Benekli kürküyle tanınan, ağaca av taşıyan yırtıcı
liman|Gemilerin yük indirip bindirdiği yer
lav|Yanardağdan akan erimiş kaya
Louvre/Luvr|Mona Lisa'nın sergilendiği müze
lig|Takımların sezon boyu puan topladığı futbol düzeni
lastik|Otomobil tekerleğinin hava basılan kauçuk kısmı`,
  M: `
maymun|Muz yemeyi seven, ağaçtan ağaca atlayan hayvan
Mardin|Taş evleri ve telkârisiyle ünlü il
mantı|Kayseri'nin yoğurtlu, minik bohçalı hamur işi
Mısır|Piramitleriyle ünlü ülke
mikroskop|Gözle görülmeyen küçük canlıları büyüten alet
mum|Doğum günü pastasında üflenen şey
Mimar Sinan|Selimiye Camii'ni yapan Osmanlı mimarı
menemen|Domates, biber ve yumurtayla yapılan kahvaltılık
Madrid|İspanya'nın başkenti
mıknatıs|Demiri çeken cisim
Mars|Kızıl gezegen olarak bilinen gök cismi
martı|Vapurda simit atılan deniz kuşu
maraton|42 kilometre 195 metrelik koşu
mercimek|Çorbası en çok içilen kırmızı ya da yeşil bakliyat
mızrap|Bağlama ve ut çalarken tele vurulan araç`,
  N: `
nar|Bilmecede çarşıdan bir tane alınıp evde bin tane olan meyve
Nasreddin Hoca|Eşeğe ters binen, göle maya çalan fıkra kahramanı
Neptün|Güneş'e en uzak gezegen
nane|Cacığa ve ayran aşına konan ferah kokulu ot
nargile|Marpucu olan, suyla çalışan tütün aracı
nehir|Nil ya da Tuna hangi coğrafi oluşuma örnektir?
Nobel|Barış, edebiyat ve fizik gibi dallarda verilen uluslararası ödül
Norveç|Başkenti Oslo olan ülke
nohut|Humusun ve leblebinin yapıldığı bakliyat
Nevşehir|Göreme ve Ürgüp'ün bağlı olduğu il
nota|Müzikte sesleri gösteren işaret
noter|Sözleşmeleri ve imzaları resmen onaylayan kişi
nisan|23'ünde Ulusal Egemenlik ve Çocuk Bayramı kutlanan ay
nal|Atın ayağına çakılan demir
Nil|Mısır'dan geçip Akdeniz'e dökülen nehir`,
  O: `
okyanus|Atlas ve Hint, hangi büyük su kütlesine örnektir?
orman|Ağaçlarla kaplı geniş alan
otobüs|Duraktan yolcu alan büyük toplu taşıma aracı
oklava|Yufka açmaya yarayan ince uzun değnek
oksijen|Soluk alırken kana karışan, simgesi O olan gaz
orkestra|Şefin yönettiği kalabalık çalgı topluluğu
Osmanlı|1299'da kurulan, altı yüz yıl süren imparatorluk
origami|Japon kâğıt katlama sanatı
olimpiyat|Dört yılda bir yapılan, beş halkalı bayrağı olan spor organizasyonu
orak|Ekin biçmeye yarayan yarım ay biçimli alet
omlet|Çırpılmış yumurtanın tavada pişirilmişi
Oslo|Norveç'in başkenti
oruç|Ramazanda imsaktan iftara dek tutulan ibadet
otopark|Arabaların bırakıldığı yer
ozon|Güneş'in zararlı ışınlarını süzen, deliği konuşulan tabaka`,
  Ö: `
ördek|Vak vak diye ses çıkaran, paletli ayaklı kuş
öğretmen|24 Kasım'da günü kutlanan meslek
öksürük|Boğaz gıcıklanınca ciğerden sesli çıkan hava
ömür|Doğumdan ölüme kadar geçen süre
önlük|Mutfakta üstümüz kirlenmesin diye takılan giysi
öpücük|Dudakla kondurulan sevgi gösterisi
örümcek|Ağ ören sekiz bacaklı canlı
örs|Demircinin üzerinde demir dövdüğü kalın araç
özet|Bir kitabın ya da filmin kısaca anlatılmış hali
özgürlük|New York'taki ünlü heykelin simgelediği kavram
öykü|Romandan kısa düzyazı türü, hikâye
öksüz|Annesi ölmüş çocuk
ödül|Yarışmayı kazanana verilen armağan
ödev|Öğrencinin evde yaptığı okul çalışması
öğle|Güneşin tepede olduğu, sabahla ikindi arasındaki vakit`,
  P: `
Paris|Eyfel Kulesi'nin bulunduğu şehir
papağan|Duyduğu sözleri tekrarlayan renkli kuş
penguen|Güney Kutbu'nda yaşayan, uçamayan kuş
patates|Cipsi ve kızartması yapılan yumru
piyano|Siyah beyaz tuşlu büyük çalgı
pusula|İbresi kuzeyi gösteren alet
pamuk|Çukurova'da yetişen, kumaş yapılan beyaz lifli bitki
Portekiz|Başkenti Lizbon olan ülke
pilot|Uçağı kullanan kişi
paraşüt|Uçaktan atlayanın havada açtığı araç
pastırma|Kayseri'nin çemenli kurutulmuş eti
Pamukkale|Denizli'nin bembeyaz travertenleriyle ünlü yeri
pinpon|Masa tenisinin öbür adı
Pasifik|Dünyanın en büyük okyanusu
panda|Bambu yiyen siyah beyaz ayı`,
  R: `
Rize|Çayıyla ünlü Karadeniz ili
robot|İnsan gibi iş yapabilen programlı makine
Roma|Kolezyum'un bulunduğu başkent
radyo|Yalnızca sesli yayın dinlenen alet
rüya|Uykuda görülen şey
ressam|Tuvale tablo yapan sanatçı
roket|Uzay araçlarını fırlatan taşıt
Romanya|Drakula efsanesinin geçtiği, başkenti Bükreş olan ülke
raket|Teniste topa vurulan araç
rakun|Gözlerinin çevresi maskeli gibi görünen Kuzey Amerika hayvanı
reçel|Kahvaltıda ekmeğe sürülen, şekerle kaynatılmış meyve
rozet|Yakaya takılan küçük simge
reçete|Doktorun ilaç yazdığı belge
Rusya|Dünyanın yüz ölçümü en büyük ülkesi
rehber|Turistlere gezi boyunca yol gösterip bilgi veren kişi`,
  S: `
simit|Susamlı, halka biçimli sokak yiyeceği
Samsun|Atatürk'ün 19 Mayıs 1919'da ayak bastığı şehir
satranç|Şah, vezir ve atla oynanan zekâ oyunu
salyangoz|Kabuğunu sırtında taşıyıp iz bırakan yavaş hayvan
semaver|Çay demlenen musluklu, kömürlü kap
sincap|Kabarık kuyruklu, palamut saklayan hayvan
Sivas|Kangal köpeğiyle ünlü il
süpürge|Masalda cadıların uçarken bindiği ev eşyası
Satürn|Halkalarıyla tanınan gezegen
sarımsak|Vampirleri kaçırdığına inanılan keskin kokulu yiyecek
saat|Akrep ve yelkovanı olan alet
sünger|Bulaşık yıkarken köpürtülen gözenekli şey
sinema|Filmlerin perdede izlendiği salon
Safranbolu|Karabük'ün tarihi konaklarıyla ünlü ilçesi
sahur|Ramazanda gece kalkılıp yenen yemek`,
  Ş: `
şemsiye|Yağmurda açılıp başımızın üstünde tutulan eşya
şimşek|Gök gürültüsünden önce görülen parlak ışık
şeftali|Tüylü kabuklu, Bursa'nın ünlü yaz meyvesi
Şanlıurfa|Balıklıgöl'ün bulunduğu il
şelale|Düden ve Manavgat hangi doğa oluşumuna örnektir?
şampiyon|Ligi birinci bitiren takıma verilen ad
şişe|İçine su ya da süt konan dar boğazlı kap
şair|Orhan Veli ve Cemal Süreya'nın yaptığı iş
şalgam|Adana'da kebabın yanında içilen mor, ekşi içecek
şapka|1925'teki devrimle fesin yerini alan başlık
Şırnak|Cudi Dağı'nın bulunduğu il
şifre|Hesaba girerken yazılan gizli sözcük
şömine|Evde içinde odun yakılan duvar ocağı
Şirinler|Gargamel'in peşinde olduğu mavi çizgi film kahramanları
şantiye|İnşaatın yapıldığı çalışma alanı`,
  T: `
Trabzon|Sümela Manastırı'nın bulunduğu il
tavşan|Uzun kulaklı, havucu sevdiği söylenen hayvan
telefon|Graham Bell'in adıyla anılan buluş
tarhana|Yoğurt ve unla kurutulup kışın çorbası yapılan yiyecek
termometre|Sıcaklık ölçen alet
timsah|Gözyaşları sahtelikle anılan dev sürüngen
terazi|İki kefesi olan tartı aleti
Tuz Gölü|Ankara, Konya ve Aksaray arasındaki, tabanı bembeyaz su kütlesi
turşu|Sirkeli suda bekletilen salatalık, lahana gibi yiyecek
tren|Raylar üzerinde giden taşıt
Titanik|1912'de buz dağına çarpıp batan gemi
tiyatro|Oyuncuların sahnede canlı oynadığı sanat
tilki|Masalda kargayı kandırıp peynirini alan kurnaz hayvan
teleskop|Gök cisimlerini gözlemlemeye yarayan alet
tesbih/tespih|Otuz üç ya da doksan dokuz boncuklu dizi`,
  U: `
uçak|Wright kardeşlerin ilk kez uçurduğu taşıt
uçurtma|Rüzgârlı havada ipinden tutulup uçurulan oyuncak
uğur böceği|Kırmızı üstüne siyah benekli, şans getirdiğine inanılan böcek
Uludağ|Bursa'daki kayak merkezi
Uranüs|Güneş'e uzaklıkta yedinci gezegen
Ukrayna|Başkenti Kiev olan ülke
Uruguay|İlk Dünya Kupası'nı 1930'da kazanan ülke
uyku|Gece dinlenmek için gözleri kapayıp daldığımız durum
uzay|Astronotların gittiği, Dünya dışındaki sonsuz boşluk
un|Buğdayın öğütülmesiyle elde edilen beyaz toz
Uşak|Ege'de, Ulubey Kanyonu'nun bulunduğu il
usta|Çırağın ve kalfanın üstündeki zanaatkâr
Uganda|Başkenti Kampala olan ülke
umut|Fakirin ekmeği olduğu söylenen duygu
utangaç|Kalabalıkta yüzü kızaran, çekingen kişi`,
  Ü: `
üzüm|Şarap, pekmez ve sirkenin yapıldığı meyve
ütü|Kırışık giysileri düzelten sıcak alet
üniversite|Liseden sonra gidilen yükseköğretim kurumu
üçgen|İç açılarının toplamı 180 derece olan şekil
Ürdün|Petra antik kentinin bulunduğu ülke
ülser|Midede oluşan yara
ünlem|Şaşkınlık bildiren cümlenin sonuna konan işaret
üvey|Külkedisi'nin kötü annesi ve kardeşleri için kullanılan sıfat
üye|Kulübe ya da derneğe kayıtlı kişi
Üsküdar|Kız Kulesi'nin karşısındaki, kâtibiyle türküye konu olan ilçe
ünlü|Magazin haberlerine konu olan, herkesçe tanınan kişi
ücret|Yapılan işin karşılığında ödenen para
üvendire|Çiftçinin öküzü yürütmek için kullandığı ucu sivri değnek
üfürükçü|Nefes edip okuyarak hastayı iyileştirdiğini öne süren kişi
Ürgüp|Peribacalarıyla ünlü, Nevşehir'e bağlı turistik ilçe`,
  V: `
Van|Bir gözü mavi bir gözü sarı kedisiyle ünlü il
vapur|İstanbul Boğazı'nda yolcu taşıyan, martıların eşlik ettiği gemi
vazo|İçine çiçek konan süs kabı
veteriner|Hayvanları tedavi eden hekim
Venedik|Kanalları ve gondollarıyla ünlü İtalyan şehri
vişne|Kirazın ekşi akrabası olan meyve
vali|Bir ili yöneten en üst devlet görevlisi
virgül|Cümlede sıralı sözcükleri ayıran noktalama işareti
valiz|Yolculukta giysilerin konduğu tekerlekli eşya
Viyana|Avusturya'nın başkenti
voleybol|File üzerinden elle oynanan, altı kişilik takım sporu
vergi|Vatandaşın devlete gelirinden ödediği para
Vatikan|Papa'nın yaşadığı, dünyanın en küçük ülkesi
vantilatör|Yazın pervanesiyle serinleten alet
Venüs|Çoban Yıldızı diye de bilinen gezegen`,
  Y: `
yoğurt|Ayranın ve cacığın yapıldığı süt ürünü
yunus|Zekâsıyla tanınan, gösteri de yapan deniz memelisi
yarasa|Baş aşağı uyuyan, uçabilen memeli
yastık|Yatarken başın altına konan yumuşak eşya
Yunanistan|Türkiye'nin batı komşusu, Akropolis'in bulunduğu ülke
yelken|Rüzgârla giden teknenin büyük bezi
yıldız|Türk bayrağında hilalin yanındaki şekil
yumurta|Tavuktan mı önce geldiği tartışılan yiyecek
yüzük|Nişanda parmağa takılan halka
Yozgat|İç Anadolu'da, Türkiye'nin ilk milli parkı Çamlık'ın bulunduğu il
yılan|Dili çatallı, ayaksız sürüngen
yorgan|Ayağını ona göre uzatman öğütlenen yatak örtüsü
Yalova|Termaliyle ünlü, yüz ölçümü en küçük il
yağmur|Buluttan damla damla düşen yağış
yankı|Dağda bağırınca sesin geri dönmesi`,
  Z: `
zebra|Siyah beyaz çizgili, ata benzeyen hayvan
zeytin|Yağı da çıkarılan, Gemlik'in siyah kahvaltılığı
zürafa|En uzun boyunlu hayvan
Zonguldak|Taş kömürü madenleriyle ünlü il
zar|Tavlada atılan altı yüzlü küp
zurna|Düğünde davulun eşi olan üflemeli çalgı
zil|Teneffüsü haber veren ses
zarf|Mektubun içine konduğu kâğıt kılıf
zambak|Beyaz, iri, güzel kokulu bir çiçek
Zeugma|Çingene Kızı mozaiğinin çıkarıldığı antik kent
zıpkın|Balık avlamak için fırlatılan sivri uçlu araç
zincir|Halkaların birbirine geçmesiyle oluşan metal bağ
zeybek|Harmandalı hangi halk oyunu türüne girer?
zencefil|Kurabiyesi ve çayı yapılan keskin tatlı kök
Zeus|Yunan mitolojisinde tanrıların kralı`,
};

/** Çemberdeki sıra. Ğ ile başlayan sözcük yoktur. */
export const HARFLER = Object.keys(HAM);
/** Harf → [{ c: cevap ve öbür yazımları, s: soru }] */
export const SORULAR = Object.fromEntries(HARFLER.map((h) => [h, HAM[h].trim().split('\n').map((l) => { const [c, s] = l.split('|'); return { c: c.split('/'), s }; })]));
