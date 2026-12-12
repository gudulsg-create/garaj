# Kim Farklı? — tasarım (kısa)

## Amaç
Garaj grubunun "imposter" kelime oyunu, tek telefonla. Telefon moderatördür: kelimeleri gizlice dağıtır, sırayı ve oylamayı yönetir.

## Kurallar (grubun kuralları)
- Herkes aynı kelimeyi alır; **2 imposter** buna yakın ama farklı bir kelime alır (ikisi aynı kelimeyi). Örn. Çay / Kahve.
- İmposter'lar imposter olduklarını bilmez; ekranda herkes sadece kendi kelimesini görür.
- Herkes sırayla **tek kelime** ipucu söyler.
- Ardından oylama: en çok oyu alan elenir. Eşitlikte berabere kalanlar arasında tekrar oylama.
- Elenen kişinin imposter olup olmadığı açıklanır.
- İki imposter da elenince masumlar kazanır.

## Benim önerilerim (onaya)
- **İmposter'ların kazanması:** canlı imposter sayısı canlı masum sayısına eşit olunca (ör. 2 imposter – 2 masum) imposter'lar kazanır.
- **Tur:** her turda herkes bir kelime söyler, sonra oylanır. İpucu sırasını telefon gösterir; ilk söyleyen her tur bir sonraki kişiye kayar. İsteğe bağlı oylama süresi (yok, 1, 2, 3 dk).
- **Oyuncu:** 5–16 (2 imposter + en az 3 masum).
- **Kelime çiftleri:** hazır deste (~80 çift, kategorili: yiyecek, hayvan, futbol, mekan, ünlüler, eşyalar...). Hangi kelimenin çoğunluğa gideceği rastgele. Claude açıksa konu yazılıp yeni çiftler üretilir.
- **Bitiş ekranı:** iki kelime ve herkesin kelimesi açılır.
- **İsim:** Kim Farklı?
- Sürüm 2.0.5.

## Yaklaşım
Suç Ortağı'nın yapısı (dağıtım, eşitlik, geri alma, sayaç, kayıt) örnek alınır; yeni klasör `src/oyunlar/kimfarkli/{oyun.js, deste.js, cift.js, ui.js, stil.css}`, saf mantık TDD.

## Kapsam dışı
Online oyun, imposter'a son tahmin hakkı, puan tablosu.
