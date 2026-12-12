// Ajan Sensin — ajanlara verilen uzak ipuçları. Her çift için 2 ipucu: kelimeyi ele vermez ama ajanın söyleyecek bir şeyi olur.
// Satır biçimi: kelime1|kelime2|ipucu1|ipucu2 (kelimeler Kim Farklı? destesindeki çiftle aynı)

const HAM = `
Simit|Poğaça|Sabah|Vapur
Lahmacun|Pide|Fırın|Akşam
Baklava|Künefe|Bayram|Şerbet
Döner|Dürüm|Gece|Büfe
Mantı|Ravioli|Hamur|Sos
Sucuk|Pastırma|Kayseri|Kahvaltı
Kokoreç|Uykuluk|Mangal|Gece
Menemen|Omlet|Tava|Sabah
İskender|Hünkar beğendi|Bursa|Tereyağı
Köfte|Hamburger|Mangal|Ekmek
Börek|Gözleme|Hamur|Anneanne
Sütlaç|Kazandibi|Tarçın|Muhallebici
Lokum|Pişmaniye|Hediye|Tatlı
Kumpir|Patates kızartması|Ortaköy|Ketçap
Çiğ köfte|İçli köfte|Bulgur|Acı
Tost|Sandviç|Kantin|Peynir
Pizza|Calzone|İtalya|Fırın
Waffle|Krep|Çikolata|Kafe
Dondurma|Milkshake|Yaz|Külah
Kaşar|Beyaz peynir|Kahvaltı|Süt
Bal|Pekmez|Kahvaltı|Kavanoz
Zeytin|Turşu|Kahvaltı|Kavanoz
Ayran|Kefir|Bardak|Yoğurt
Çay|Kahve|Sohbet|Fincan
Türk kahvesi|Espresso|Köpük|Sabah
Salep|Sıcak çikolata|Kış|Tarçın
Boza|Şalgam|Kış|Leblebi
Limonata|Ice tea|Yaz|Buz
Rakı|Uzo|Meze|Akşam
Kola|Gazoz|Şişe|Buz
Kurt|Köpek|Ay|Havlamak
Kaplan|Leopar|Orman|Benek
Timsah|Kertenkele|Pul|Güneş
Yunus|Balina|Deniz|Okyanus
Tavşan|Hamster|Havuç|Kafes
Kartal|Şahin|Dağ|Pençe
Eşek|Katır|Köy|Yük
Koyun|Keçi|Çoban|Yayla
Kelebek|Güve|Kanat|Işık
Arı|Eşek arısı|Çiçek|Vızıltı
Penguen|Fok|Buz|Kutup
Ahtapot|Kalamar|Mürekkep|Deniz
Kaplumbağa|Salyangoz|Kabuk|Yavaş
Kafe|Pastane|Masa|Sohbet
Hastane|Eczane|Reçete|Beyaz
Kütüphane|Kitapçı|Raf|Sessizlik
Sinema|Tiyatro|Perde|Bilet
Plaj|Havuz|Havlu|Güneş
Otel|Pansiyon|Resepsiyon|Anahtar
Havalimanı|Otogar|Bavul|Bekleme
Market|Bakkal|Poşet|Kasa
Okul|Dershane|Teneffüs|Sıra
Düğün salonu|Balo salonu|Dans|Takım elbise
Spor salonu|Halı saha|Ter|Ayakkabı
Kuaför|Berber|Makas|Ayna
Hamam|Sauna|Buhar|Havlu
Lunapark|Su parkı|Kaydırak|Bilet
Kamp alanı|Mesire yeri|Ağaç|Mangal
Şemsiye|Yağmurluk|Bulut|Islak
Yastık|Yorgan|Uyku|Pamuk
Kalem|Pastel boya|Kağıt|Okul
Gözlük|Lens|Göz|Doktor
Saat|Bileklik|Kol|Hediye
Cüzdan|Kartlık|Cep|Para
Sırt çantası|Bavul|Yolculuk|Fermuar
Ayna|Makyaj aynası|Yansıma|Banyo
Mum|Fener|Elektrik|Karanlık
Bardak|Fincan|Mutfak|Tabak
Çatal|Kaşık|Tabak|Mutfak
Kulaklık|Hoparlör|Ses|Müzik
Kumanda|Joystick|Pil|Tuş
Terlik|Sandalet|Yaz|Ayak
Atkı|Bere|Kış|Yün
Instagram|TikTok|Telefon|Takipçi
WhatsApp|Telegram|Grup|Bildirim
Netflix|YouTube|Ekran|Abonelik
Tablet|Laptop|Şarj|Ekran
Spotify|Radyo|Şarkı|Yol
ChatGPT|Google|Soru|İnternet
PlayStation|Xbox|Gece|Kol
Selfie|Story|Telefon|Filtre
Futbol|Rugby|Çim|Top
Basketbol|Voleybol|Salon|Smaç
Tenis|Masa tenisi|Raket|File
Yüzme|Su topu|Havuz|Bone
Boks|Güreş|Ring|Kemer
Kayak|Snowboard|Dağ|Kış
Bisiklet|Spinning|Pedal|Kask
Penaltı|Serbest vuruş|Hakem|Duvar
Kaleci|Defans|Saha|Eldiven
Derbi|Final|Tribün|Gerginlik
Galatasaray|Fenerbahçe|İstanbul|Tribün
Beşiktaş|Trabzonspor|Forma|Taraftar
Messi|Ronaldo|Altın Top|Forma
Doktor|Hemşire|Önlük|Nöbet
Diş hekimi|Göz doktoru|Muayene|Randevu
Polis|Bekçi|Gece|Düdük
Avukat|Hakim|Adliye|Dosya
Pilot|Hostes|Uçak|Üniforma
Aşçı|Garson|Restoran|Önlük
Öğretmen|Müdür|Okul|Toplantı
Mimar|Mühendis|Proje|Bina
Fotoğrafçı|Kameraman|Düğün|Lens
Youtuber|Influencer|Takipçi|Video
DJ|Şarkıcı|Gece|Sahne
İtfaiyeci|Ambulans şoförü|Siren|Acil
Düğün|Nişan|Yüzük|Aile
Doğum günü|Yılbaşı|Pasta|Kutlama
Bayram|Tatil|Aile|Yol
Ramazan Bayramı|Kurban Bayramı|Ziyaret|Harçlık
Sınav|Mülakat|Stres|Hazırlık
Askerlik|Yatılı okul|Koğuş|Disiplin
Taşınma|Ev tadilatı|Koli|Boya
Kahvaltı|Brunch|Pazar|Yumurta
Sahur|İftar|Davul|Oruç
Kar|Dolu|Kış|Bulut
Şimşek|Yıldırım|Fırtına|Gök
Rüya|Kabus|Gece|Uyku
Ayrılık|Kavga|Gözyaşı|Sinir
Dedikodu|Yalan|Fısıltı|Arkadaş
Hediye|Sürpriz|Paket|Kurdele
Harry Potter|Yüzüklerin Efendisi|Büyü|Kitap
Batman|Örümcek Adam|Pelerin|Şehir
Kurtlar Vadisi|Ezel|Dizi|İntikam
Şahan Gökbakar|Cem Yılmaz|Sinema|Gülmek
Tarkan|Kenan Doğulu|Sahne|Şarkı
Sezen Aksu|Ajda Pekkan|Diva|Plak
Eurovision|O Ses Türkiye|Jüri|Şarkı
Survivor|MasterChef|Yarışma|Elenmek
Keloğlan|Nasreddin Hoca|Masal|Eşek
Noel Baba|Kardan adam|Kış|Kar
Vampir|Zombi|Korku|Gece
Şövalye|Samuray|Kılıç|Onur
Sihirbaz|Palyaço|Gösteri|Çocuk
Mona Lisa|Çığlık|Müze|Tablo
İstanbul|İzmir|Deniz|Vapur
Antalya|Muğla|Tatil|Sahil
Eskişehir|Bursa|Öğrenci|Tren
Paris|Roma|Avrupa|Aşk
Londra|Amsterdam|Kanal|Bisiklet
Dubai|Doha|Çöl|Gökdelen
`;

const anahtar = (a, b) => [a, b].map((x) => x.trim().toLocaleLowerCase('tr')).sort().join('|');

const HARITA = new Map(HAM.trim().split('\n').map((s) => {
  const [a, b, i1, i2] = s.split('|').map((x) => x.trim());
  return [anahtar(a, b), [i1, i2]];
}));

/** Bir kelime çifti için 2 uzak ipucu; destede yoksa (Claude çiftleri) null. */
export function ipuclari(cift) {
  return HARITA.get(anahtar(cift[0], cift[1])) ?? null;
}

export const IPUCU_SAYISI = HARITA.size;
