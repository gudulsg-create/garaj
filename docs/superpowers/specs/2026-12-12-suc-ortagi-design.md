# Suç Ortağı — tasarım (kısa)

## Amaç
Garaj grubunun masada oynadığı vampir–köylü türü gizli rol oyununu Garaj'a eklemek. Bugünlük tek telefonla oynanır; telefon moderatördür. Online/çok telefonlu sürüm, PIN'li üyelikle birlikte sonra (Firebase).

## Kurallar (grubun kuralları)
- Roller: hırsız(lar), azmettirici(ler) = kötüler. Masumlar: 1 hakim, 1 cellat, kalanlar köylü. Hakim ve cellat gizli.
- Kaç hırsız, kaç azmettirici olacağına grup kurulumda karar verir.
- Gece: herkes gözünü kapatır, sadece kötüler açıp birbirini görür. Gece kimse ölmez.
- Gündüz: tartışma, sesli/el kaldırarak oylama; en çok oyu alan ölür. Eşitlikte tekrar oylama.
- Ölenin rolü açıklanmaz; ölen oy veremez.
- Bitiş: bütün kötüler ölünce masumlar kazanır; kötüler masumlardan sayıca fazla olunca kötüler kazanır (2 kötü – 2 masum devam, 2–1 biter).
- Ceza: kaybeden tarafa. Masumlar kazanırsa hakim karar verir, cellat uygular (ölmüş olsalar bile). Kötüler kazanırsa hırsız hakim, azmettirici cellat olur.

## Yaklaşımlar
- **A. Tek telefon, sesli oy (seçilen):** roller telefon elden ele dolaşarak dağıtılır, oylar el kaldırarak verilir, telefonu tutan ölen kişiyi seçer. Masadaki oyuna en yakın, hızlı.
- B. Tek telefon, gizli oy: telefon her turda herkese dolaşır. Yavaş, tartışmayı böler.
- C. Herkes kendi telefonundan: ortak sunucu + üyelik gerekir; sonraki iş.

## Akış (ekranlar)
1. **Kurulum:** oyuncu adları (5–16), hırsız sayısı (≥1), azmettirici sayısı (≥0), tur süresi (1, 2, 3, 5 dk; varsayılan 3). Başlatma şartı: kötü sayısı < masum sayısı ve masum ≥ 2 (hakim + cellat).
2. **Rol dağıtımı:** her oyuncu için "Telefonu X'e ver" → "Rolümü göster" → rol kartı → "Gizle, sonrakine ver". Kötülerin kartında ortaklarının adları da yazar.
3. **Gece:** "Herkes gözünü kapatsın" → süreli "Kötüler gözünü açsın, birbirinize bakın" → "Herkes gözünü açsın". Sadece oyun başında.
4. **Gündüz/oylama:** her tur süreli (kullanıcı isteği): sayaç tartışma + oylamayı kapsar, son 15 sn kırmızı, süre bitince "Süre doldu, oylayın!" uyarısı ve titreşim; ölen seçilene kadar tur bitmez. Tekrar oylamada sayaç 1 dk ile yeniden başlar. Yaşayan oyuncular listesi. Telefonu tutan en çok oyu alanı seçer, onaylar. "Eşitlik" ile berabere kalanlar işaretlenir; tekrar oylama yalnız onlar arasında yapılır. Son ölümü geri alma var.
5. **Bitiş:** kazanan taraf, herkesin rolü açılır.
6. **Ceza:** cezaya karar veren ve uygulayan kişinin adı; hazır ceza önerileri (zararsız, eğlenceli) + Claude açıksa yeni öneriler; karar veren birini seçer veya kendi yazar, ekranda büyük gösterilir.

## Kararlarım (değiştirilebilir)
- İsim: Suç Ortağı.
- Gece sadece oyun başında (gece kimse ölmediği için tekrarı bir şey katmaz).
- Kötülere rol kartında ortakları da gösterilir (gece ritüeli yine yapılır).
- Hakim ve cellat her oyunda 1'er kişi; birden fazla hırsız varsa cezaya birlikte karar verirler.
- Tekrar eşitlikte oylama yine tekrarlanır.
- Sürüm 2.0.2.

## Teknik
- `src/oyunlar/sucortagi/{oyun.js, cezalar.js, ui.js, stil.css}`; saf mantık `oyun.js` (TDD), `OYUNLAR` kaydına eklenir.
- localStorage `sucortagi-v1`; sayfa yenilenince rol kartı açık gelmez.
- Hem GitHub Pages'e hem claude.ai artifact'ına yayın.

## Kapsam dışı
Online oyun, üyelik/PIN, gizli oylama, gece eylemleri.
