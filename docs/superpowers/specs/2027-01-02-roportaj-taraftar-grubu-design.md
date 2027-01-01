# Antrenman röportajı ve taraftar grubu

**İstek (2 Ocak 2027):** Her antrenmanda 5 soruluk basın röportajı zorunlu olsun; yanıtlanmayan antrenmana katılmış sayılmasın. Oto yanıt yalnız yöneticide olsun. Sorular haberlerde yayınlansın. Röportajı haber kanalının spikeri, menajerlerin Garaj'daki profil fotoğrafıyla yapsın. Ayrıca coinle kurulup güçlendirilen taraftar grubu olsun.

## Röportaj
- Açık antrenmanda "antrenmana çık" denince stüdyo açılır: spiker sorar, arkasındaki ekranda menajerin fotoğrafı ve adı durur. Her sorunun üç hazır yanıtı vardır. Beşinci yanıtla antrenman ve röportaj birlikte kaydedilir; yarım kalırsa ikisi de yazılmaz.
- Sorular son maçın sonucuna, sıradaki rakibe, takıma, taraftara ve sohbete göre seçilir; aynı günün üç röportajında soru tekrarlanmaz. Hangi çalışmanın yapıldığını hiçbir soru ele vermez, çünkü o kilide kadar gizlidir.
- Kayıt: `lig/roportaj/{sezon}/{gün}/{üye}/{s1..s3}` = `{q: '03a14c…', r: rakip, z}`. Herkes hemen okur. `lig/antrenman` kaydını veritabanı, aynı antrenmanın röportajı yoksa kabul etmez.
- "Oto yanıtla" düğmesi yalnız yöneticide görünür.
- Garaj Haber'de "Basın" bölümü: bugünün ve dünün röportajları. Bültende en çok üç menajerin son röportajı okunur, kalanı listede durur.
- Yanıtların maça etkisi yoktur.

## Taraftar grupları
- Taktik > Taraftar'da takım başına en çok dört grup kurulur. Adını menajer yazar, sonradan ücretsiz değiştirebilir. Her grup kendi basamaklarında ilerler: 10.000, 15.000, 25.000, 40.000 coin; bir grup günde bir basamak güçlenir. Kalıcıdır.
- Gruplar içeride tribün baskısını artırır, deplasmanda ev sahibinin baskısını azaltır. Tarafsız finalde etkisi yoktur. Baskının üst sınırı aynı kalır.
- Pankart: kurulmuş grup 5.000 coine, menajerin yazdığı sözle pankart açar; taraftar motivasyonu +20. Grup başına günde bir. Son pankart tribünde asılı kalır.
- Kayıt: `lig/harca/…/gN-tga…tgd` (basamak), `gN-pka…pkd` (pankart); yazılar `lig/grup/{sezon}/{üye}/{a..d}` = `{ad, p: {gN: söz}}`. Pankart sözü ancak o günün pankart harcaması varsa yazılır. Kaydı olmayan kulüpte hesap birebir eskisi gibidir, oynanmış maçlar değişmez.
- Maçta her grubun adı ve pankartı tribünde kendi yerinde durur; bayrak ve davul artar.

## Seçenekler
Yanıtlar serbest yazı da olabilirdi; günde 15 soruyu telefonda yazmak yorucu olacağı ve spikere okunacağı için hazır yanıt seçildi. Basın odası sahnesi yerine kullanıcının istediği stüdyo ve spiker kullanılıyor.

## Sonradan eklenenler (2 Ocak)

- **Stat büyümesi:** her stat basamağı kapasiteyi 1,25, 1,5 ve 2 katına çıkarır; tribün katı, çatı ve ekranlar 3B sahnede büyür, beklenen seyirci artar.
- **Maç röportajları:** maç öncesi ve maç sonu üçer soru, basın toplantısı beş soru ve menajerin kendi yazdığı son söz (3–140 karakter). Bunlar isteğe bağlıdır; zorunlu olan antrenman röportajıdır. Son söz Garaj Haber'de "menajeri konuşmayı şöyle bitirdi" diye yayınlanır.
- **Ses:** lig çerçevesindeki dokunuş ses bağlamını açar; geç gelen cümle atlanmaz, yeniden istenir.
- **İki saatlik haberler:** magazin son on iki saatin her iki saatlik diliminden bir olay verir (coin hareketi, masa, oda oyunu, rekor; yoksa zirvedeki isim). Olaylar yalnız kayıtlardan çıkar. Spikerin arkasında kişinin profil fotoğrafı durur. Lig bölümünde iki saatte bir değişen iki gündem haberi vardır.
- **Yılbaşı hediyesi:** 2 Ocak 02.30'da ilk sezondaki her menajerin kasasına 15 milyon € girer (`yilbasi.js`). Yayından sonra değişmez.
