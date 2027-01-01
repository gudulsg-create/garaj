# 3D Bilardo: tasarım ve plan

Onay: kullanıcı 1 Ocak 2027'de tasarımı onayladı ve kural olarak "ikisi de" dedi (8 top ve 3 top).

## Amaç
Arkadaş grubunun telefondan oynayacağı, gerçek gibi duran 2 kişilik bilardo. Üyelerle coinli, linkle davetli ya da botla coinsiz oynanır.

## Seçilen yol
Oyun, Kapak Maçı gibi ortak masa düzenine (`kmasa`) eklenir: yalnız vuruşlar kaydedilir, her telefon topların hareketini aynı hesapla yeniden oynatır.
- Elenen: canlı konum yayını. Bağlantı kopunca toplar ayrışır, kayıt çok büyür.
- Elenen: hazır fizik kütüphanesi. Yeni yazılım gerekir ve telefondan telefona aynı sonucu vermesi garanti değildir.

## Kurallar
- **8 top:** açılış beyaz top arka bölgeden. Açılışta giren top grubu belirlemez, 8 girerse noktasına döner. Sonra kurala uygun ilk giren top grubu belirler. Kendi topunu sokan devam eder. Grubunu bitirmeden 8'i sokan ya da 8'i faulle sokan kaybeder.
- **Faul:** hiçbir topa değmemek, önce yanlış topa değmek, beyazı sokmak, değdikten sonra ne top sokmak ne banda değdirmek. Faulde rakip beyazı istediği yere koyar.
- **3 top:** deliksiz masa. Kendi topuyla öteki ikisine de değen 1 sayı alır ve devam eder. Hedef 5 ya da 10 sayı.
- **Süre:** dolunca sıra geçer (8 topta rakip beyazı eline alır), üst üste üçüncüde maç kaybedilir.

## Kayıt
`v|dx|dy|güç|efe x|efe y` ve beyaz eldeyse `|x|y`. Hepsi tam sayı. `ek`: 1 = 8 top, 5 ve 10 = 3 topun hedefi.
Hesap yalnız + − × ÷ ve karekök kullanır; sin, cos, hypot yasaktır.

## Dosyalar
- `src/masa/bilardo-fizik.js`: masa ölçüleri, `vurus()` adım adım hareket, `nisan()` yardım çizgisi.
- `src/masa/bilardo.js`: kurallar. `src/masa/bilardo-bot.js`: bot.
- `src/platform/bilardo-kamera.js`, `bilardo-doku.js`, `bilardo-uc.js`, `bilardo-ekran.js`: görüntü ve kumanda.
- Canlı kural: `bot`, `mmasa` ve `kmasa` oyun listelerine `bilardo` eklenir (ayrı onayla).

## Sıra
1. Fizik ve testleri. 2. İki oyunun kuralları ve testleri. 3. Bot. 4. 3D sahne. 5. Kumanda ve ekran. 6. Liste, arama, nasıl oynanır, simge, TV, canlı kural testi. 7. Telefon ve geniş ekranda deneme, bütün testler.
