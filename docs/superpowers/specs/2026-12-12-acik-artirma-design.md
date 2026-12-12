# Kapış! — Açık Artırma Parti Oyunu (Tasarım)

Tarih: 2026-12-12 · Sürüm hedefi: 1.0.0

## Amaç ve neden
Kullanıcı arkadaşlarıyla aynı odada, tek ekrandan (laptop/TV) bir yayında gördüğü
"açık artırma" formatını oynamak istiyor: herkesin eşit bütçesi var, her turda bir
kategori açılıyor, seçenekler açık artırmaya çıkıyor, herkes 5'li takım kuruyor,
en güçlü takım kazanıyor. İki şart:
1. Seçenekler **güncel** olmalı (bugünkü futbolcular, aktif komedyenler...).
2. **Hakem Claude** olmalı: takımları puanlar, gerekçesini söyler, kazananı açıklar.

## Hedefler
- 2–6 oyuncu, isimleri girilir. Varsayılan bütçe 20 TL, takım boyu 5 (ayarlanabilir).
- Kategori kaynağı: (a) hazır güncel paketler, (b) oyuncunun yazdığı serbest kategori
  (seçenekleri Claude üretir), (c) "rastgele paket".
- Açık artırma tek ekranda: sıradaki seçenek gösterilir, oyuncular kendi butonlarıyla
  teklif artırır, sunucu "Sat" der → en yüksek teklif sahibine gider. "Pas" ile
  seçenek satılmadan geçer.
- Bütçe kuralı: oyuncu, kalan her boş yeri için en az 1 TL ayırmak zorunda;
  bunu aşan teklif butonu kapanır. Takımı dolan oyuncu artırmaya katılmaz.
- Tur sonu: Claude her takıma 0–100 puan, her seçim için kısa yorum, eğlenceli
  bir genel yorum ve kazananı verir. Turlar arası toplam puan tablosu tutulur.
- Arayüz Türkçe, büyük ve okunaklı (TV'den görülebilir), açık/koyu temaya uyar.

## Hedef dışı (v1)
- Herkesin kendi telefonundan oynadığı çevrim içi çok oyunculu mod.
- Kör açık artırma (gizli teklif) modu — sonraki sürüm adayı.
- Oyun geçmişinin cihazlar arası saklanması (yalnızca sayfa açıkken tutulur;
  tarayıcıda localStorage ile yenilemeye dayanıklı olabilir).

## Anti-hedefler
- Eski/emekli isimlerle dolu "güncel" paketler.
- Yayıncının adını, logosunu veya markasını kullanmak — oyun kendi adıyla.
- Hakemin rastgele/gerekçesiz puan vermesi.

## Kısıtlar
- claude.ai artifact olarak yayınlanır (özel başlar). Claude'a `sample` yeteneğiyle
  sorulur; ilk çağrıda izin ister. `sample` yoksa (null) oyun yine oynanır, puanlama
  yerine oyuncu oylaması gösterilir.
- Sayfadaki Claude internette arama yapamaz (bilgisi ~Haziran 2026). Bu yüzden
  güncellik hazır paketlerle sağlanır; serbest kategoride ekranda "bilgiler
  yaklaşık 2026 ortasına kadar" notu durur.
- Claude yanıtları HTML değildir: textContent ile basılır.

## Yaklaşımlar
1. **claude.ai sayfası, Claude seçenek üretir + puanlar.** Kolay, ücretsiz; güncellik
   Claude'un bilgisiyle sınırlı.
2. **1 + şimdiden internetten araştırılmış güncel paketler (SEÇİLDİ).** Hazır paketler
   Aralık 2026 itibarıyla doğrulanır; serbest kategori 1 gibi çalışır. Güncellik
   isteğini en iyi karşılayan yol.
3. **Bağımsız HTML + Anthropic API anahtarı.** Hesapsız açılır ama ücretli anahtar
   gerekir; arkadaş ortamı için zahmetli.

Kullanıcı 2'yi seçti.

## Paketler (taslak — araştırmada kesinleşir)
Her paket ~14–16 seçenek, kaynak tarihi ile:
- Süper Lig 2026-27 yıldızları
- Avrupa'nın güncel yıldız futbolcuları
- Türk stand-up komedyenleri (aktif)
- Güncel Türk dizileri (2026-27 sezonu)
- Türk rap / pop sanatçıları (güncel)
- Süper Lig teknik direktörleri (güncel)
- Zamansız paketler: kahvaltılıklar, tatlılar, yırtıcı hayvanlar, kurgusal kötü karakterler

## Akış
Kurulum (oyuncular, bütçe, takım boyu) → Kategori seç → Artırma (seçenek seçenek)
→ Takımlar dolunca "Hakeme gönder" → Claude kararı → Toplam tablo → Yeni tur.

## Hakem isteği
Claude'a: kategori, her oyuncunun takımı ve ödediği fiyatlar gönderilir; istenen
çıktı JSON: `{teams:[{player, score, comments:[{pick, note}]}], winner, summary}`.
Ölçüt: seçimlerin kategoriye göre gücü/kalitesi; eksik takım puan kaybeder;
harcanan para puanı etkilemez (sadece takım gücü). Türkçe, esprili ama adil.

## Kurucuya bırakılanlar
Görsel tasarım ayrıntıları, animasyonlar, buton yerleşimi, paket sırası.

## Teslim
- Artifact bağlantısı (özel).
- Kaynak: `acik-artirma/` klasörü, GitHub'da `gudulsg-create/acik-artirma` (private),
  Türkçe commit mesajları.
