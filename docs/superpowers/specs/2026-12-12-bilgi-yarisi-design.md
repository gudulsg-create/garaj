# Güncel Bilgi Yarışı — tasarım (kısa)

## Amaç
Garaj grubunun (≈10 kişi) takım halinde oynadığı, 2026'ya güncel çoktan seçmeli bilgi yarışması. Tek telefon soruyu gösterir, süreyi ve puanı tutar.

## Kararlar (kullanıcı onayladı: "Önerdiğin gibi yap")
- 2–4 takım (10 kişi → 2 takım).
- Sıradaki takıma soru + 4 şık, 20 sn. Doğru +1. Yanlış/süre biterse rakip takım(lar) çalabilir: çalan doğruysa +1. (3–4 takımda çalma hakkı sıradaki takımdan sonraki takıma geçer, bir kez.)
- Oyun uzunluğu 20 / 30 / 40 soru; kategori seçilebilir veya karışık.
- Sonunda kazanan takım + kategori bazında doğru sayıları.
- Hazır soru bankası (~150): web'den doğrulanmış, "12 Aralık 2026'da doğrulandı" notu. Kategoriler: Süper Lig, Dünya sporu, Magazin, Müzik, Dizi & Film, Teknoloji, Türkiye gündemi, Dünya gündemi. Taraflı siyaset sorusu yok.
- Claude'lu sürümde ek soru üretimi; ekranda "Claude soruları güncel olmayabilir" uyarısı.
- Şıklar her soruda karıştırılır; aynı soru oyun içinde tekrar etmez, oyunlar arası kullanılanlar havuzu.
- İsim: Güncel Bilgi Yarışı. Sürüm 2.0.6.

## Yaklaşım
Söyleme!/Kim Farklı? kalıbı: `src/oyunlar/yarisma/{oyun.js, sorular.js, uret.js, ui.js, stil.css}`, saf mantık TDD, mutlak `bitis` ile sayaç, localStorage `yarisma-v1`.

## Kapsam dışı
Bireysel yarışma, buzzer, online.
