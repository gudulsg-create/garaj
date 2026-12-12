# Garaj Online — tasarım

## Amaç
Garaj grubunun (17 üye) her biri kendi telefonundan kendi profiliyle girsin; oyunlarda herkes kendi rolünü/kelimesini sadece kendi telefonunda görsün, oyunu kendi telefonundan oynasın.

## Kararlar (kullanıcı)
- Profil girişi: listeden ad seç + 4 haneli PIN. **İlk girişte herkes kendi PIN'ini belirler**; unutursa yönetici (Serhat Güdül) sıfırlar.
- Gizlilik seviyesi: **ücretsiz katman**; rolleri oyunu başlatanın telefonu dağıtır (teknik bilgisi olan oyun kurucu rolleri görebilir — arkadaş grubu için kabul).
- Sunucu: Firebase (ücretsiz Spark planı). Hesabı kullanıcı açar.

## Gizlilik kuralı
- Üye adları ve PIN'ler **public GitHub reposuna girmez**; yalnızca Firebase veritabanında. Repoda yalnızca Firebase yapılandırması (apiKey vb., zaten herkese açık olması tasarlanmış değerler) bulunur.
- PIN'ler düz metin saklanmaz: `SHA-256(üyeId + ':' + PIN)`. (4 haneli PIN olduğu için kararlı biri deneme-yanılmayla bulabilir; arkadaş grubu seviyesinde kabul.)

## Mimari
- Firebase Authentication: anonim oturum (her cihaz bir `uid`).
- Firebase Realtime Database (canlı oda için düşük gecikme, ücretsiz katman yeter):
  - `uyeler/{uyeId}`: `{ ad, pinHash|null, uid|null, yonetici? }` — girişte `uid` bu cihaza bağlanır.
  - `odalar/{kod}`: `{ oyun, kurucu, durum, oyuncular: {uyeId: {ad, cevrimici}}, ortak: {...oyun durumu, herkese açık} }`
  - `gizli/{kod}/{uyeId}`: oyuncuya özel bilgi (kelime, rol, ipucu) — **sadece o üyenin uid'i okuyabilir**; kurucu yazar.
  - `oylar/{kod}/{tur}/{uyeId}`: herkes yalnız kendi oyunu yazar.
- Güvenlik kuralları (RTDB rules) yukarıdaki okuma/yazma sınırlarını uygular; yönetici PIN sıfırlayabilir.
- İstemci: mevcut vanilla JS + `build.js`; Firebase SDK çalışma anında gstatic CDN'den `import()` ile yüklenir (paketleyiciye dokunmaz).
- Oda kodu: 4 harf. Oyunu açan "kurucu" olur; kurucu düşerse başka bir üye devralabilir.
- Mevcut tek telefonlu oyunlar **aynen kalır** (girişsiz de çalışır); online sürümler "Online oyna" ile ayrıca gelir.

## Aşamalar
1. Firebase kurulumu, üye listesinin içe aktarılması, profil/PIN girişi, yönetici PIN sıfırlama, oda kur/katıl, kimler odada (canlı).
2. **Ajan Sensin** ve **Kim Farklı?** online: kelime/ajan kartı kendi telefonunda; ipucu sırası herkeste; oylama herkes kendi telefonundan (gizli oy, sonuç toplu); eleme sonucu herkeste.
3. **Suç Ortağı** online: rol kendi telefonunda, kötüler birbirini kendi ekranında görür, gizli oylama, ceza ekranı herkeste.
4. **Maç Merkezi + Tahmin** (yalnız Galatasaray, Fenerbahçe, Beşiktaş; Trabzonspor yok):
   - O haftaki maçları: tarih/saat, stadyum, hakem — TFF resmi sitesinden (haftanın programı + "Müsabaka Görevlileri" duyurusu), GitHub Actions zamanlanmış görevi günde birkaç kez okuyup Firebase'e yazar. Ücretsiz.
   - Hava durumu: Open-Meteo (ücretsiz, anahtarsız), stadyum konumu ve maç saati için.
   - Tahmin oyunu: herkes kendi profilinden skor tahmini girer; maç başlayınca kilitlenir. Puan: tam skor 3, doğru sonuç 1. Sezonluk genel puan tablosu.
   - Sonuçlar: TFF'den otomatik okunur; okunamazsa yönetici elle girer.
5. İhtiyaç olursa diğer oyunlar (Kapış!, Söyleme!, Bilgi Yarışı tek ekranda zaten iyi).

## Kapsam dışı (şimdilik)
Buluşma oylaması (aşama 1'in altyapısıyla sonra kolay eklenir), puan geçmişi/istatistik, bildirim.
**Maç kadroları** (kullanıcı: "şimdilik kalsın"). Seçenekler araştırıldı: ücretsiz resmi kaynak yok; API-Football Pro ayda 16 $ (ücretsiz planda güncel sezon yok); X API okuma başına 0,005 $ + kadrolar resim olarak paylaşılıyor.

## Builder'a kalanlar
Ekran tasarımı mevcut Garaj stilinde; bağlantı kopması/yeniden bağlanma davranışı; oda temizliği (24 saat sonra silinir).
