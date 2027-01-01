# Garaj Ligi: rehabilitasyon ve bireysel antrenör

**Neden:** Bir üye, sakat oyuncunun süresinin coinle kısalmasını ve oyuncuların bireysel antrenörle gelişmesini önerdi. Kullanıcı tasarımı, fiyatların biraz artırılmasını isteyerek kabul etti.

**Rehabilitasyon:** Sakat oyuncunun kalan maçını yarıya indirir (6'dan 3'e, 3'ten 2'ye). Son bir maçı kalana yapılmaz. Kulüpte aynı anda tek oyuncuya uygulanır; o iyileşmeden ikincisi başlamaz. Kısalan 1, 2 ya da 3 maç için 10.000, 12.500 ya da 15.000 coin.

**Bireysel antrenör:** Kulüpte tektir, aynı anda 2 oyuncu çalıştırır (9.2.11; ilk hâli tek oyuncuydu). İkisi aynı gün başlayabilir; ikinci kayıt `bireyb` adıyla yazılır. Çalışma 4 maç günü sürer, sonunda oyuncu sezon sonuna kadar +1 güç kazanır. Bir oyuncu en çok 2 kez çalışır, kulübün her yarı sezonda 5 hakkı vardır. Çalışma 10.000 coin.

**Fiyat:** Hocalardaki gibi kulübün katıyla çarpılır; kullanıcının isteğiyle kat 1'in altına inmez, en az fiyat 10.000 coindir (1 ile 4 arası), 50'nin katına yuvarlanır.

**Yaklaşımlar:** Yeni bir kayıt dalı açmak yerine var olan `lig/harca` kaydına oyuncu sırası (`i`) eklendi; coin defteri ve kural aynı kalıpla çalışır. Kazanılan güç kadro gücüne yazılmaz, hoca gibi maçta eklenir; oyuncunun değeri ve kulübün fiyat katı değişmez.

**Kısıt:** Hiç kayıt yoksa sezon eskisiyle birebir aynıdır; oynanmış maçlar değişmez. Canlı veritabanı kuralı değişmeden çalışmaz.

**Ekran:** Taktik, Antrenman bölümü. 3D tesiste antrenörle çalışan oyuncu ve tedavi masasındaki oyuncu görünür.
