# Günde üç antrenman

**Niyet.** Kullanıcı antrenmanın günde üç kez olmasını, saatlerini menajerin seçmesini, girmeyenin antrenman etkisini kaybetmesini istedi. Kaçıranın kondisyonu düşmez; kararı kullanıcı bıraktı.

**Kural**
- Menajer üç saat seçer: 08.00–18.00 arası tam saat, aralarında en az 3 saat. Seçmeyende 10.00, 14.00, 18.00. Seçim o maç gününün sabahı 08.00'e kadar yapılır ve değişene kadar sürer.
- Her antrenman seçilen saatte başlar, 1 saat açık kalır (ilk hâli 2 saatti; kural başlamadan, 2 Ocak 2027’de kullanıcı 1 saate indirdi). Menajer lige girip çalışmayı seçer; gönderilen çalışma değişmez.
- Her antrenman eski tek antrenmanın %40'ını verir: üçü 1,2 kat, ikisi 0,8 kat, biri 0,4 kat, hiçbiri sıfır. Kondisyon kazancı, harcaması ve sakatlık çarpanı da aynı oranda sayılır.
- Oto yalnız çalışma önerir, menajerin yerine girmez. Elle yönetim payında antrenman kararı, o gün en az bir antrenmana girilmişse sayılır.
- Menajersiz kulüpler ve tek kişilik lig eskisi gibidir.
- İlk sezonda 8. günden (4 Ocak maçı) başlar: `ANT_GUN`. Yayından sonra değiştirilmez; önceki maçlar aynı kalır.

**Yollar.** (1) Kararın içine yazmak: karar 20.30'a kadar değiştirilebildiği için geç giren geçmiş saati yazabilirdi. (2) Ayrı, bir kez yazılan ve sunucu saatini taşıyan kayıt: seçilen yol. (3) Saat denetimini veritabanı kuralında yapmak: metinden saat hesabı kuralda güvenilir değil; denetimi her telefon aynı kayıttan yapar.

**Kayıtlar**
- `lig/saat/{sezon}/{üye}/g{gün}` = "10,14,18"; o günün açılışından 11,5 saat sonrasına (08.00) kadar yazılır.
- `lig/antrenman/{sezon}/g{gün}/{üye}/s1..s3` = {c, z}; z sunucu saatidir, 20.30'a kadar yalnız sahibi okur.

**Hatırlatma.** Bildirimi açık cihaz saatlerini bildirim sunucusuna yollar; sunucu saat başında o saati seçenlere bildirim gönderir.
