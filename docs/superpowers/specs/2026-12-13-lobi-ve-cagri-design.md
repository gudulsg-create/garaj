# Garaj — Garajdakiler, açık odalar ve "Herkesi çağır" (tasarım, kısa)

Tarih: 2026-12-13 · Hedef sürüm: 3.7.0 · Ana projeye (gudulsg-create/garaj) katkı

## Amaç
Uygulamayı açan üyeler o an kimlerin garajda olduğunu görsün, açık odaya tek dokunuşla girsin,
oda kuran herkesi tek düğmeyle çağırsın. PIN'li kapalı üye sistemi **aynen kalır**.

## Kararlar
- Kimlik: mevcut üye kimliği (`u01` …); giriş/PIN/profil ekranlarına dokunulmaz.
- Online sayfası (`#online`) lobiye dönüşür: **Garajdakiler** (canlı, kim hangi oyunda), **Açık odalar**
  (kurucusu odasında olan, başlamamış, 24 saatten genç), **Oda kur**, **Odaya katıl** (kod).
- **Herkesi çağır:** oda kurucusu basar → uygulamayı açık tutan herkesin ekranında 2 dakika geçerli
  "Katıl / Geç" kartı. Online ya da tek telefon oyunu oynanırken gösterilmez.
- Güvenlik/hata: oda verisindeki sayı alanları ekrana yalnız sayı olarak basılır; oyun sonunda
  `oylar/{kod}` silme izni (şu an izin hatası veriyor).
- Hedef dışı: açık kayıt, yasaklama, Firebase/adres değişikliği.

## Veritabanı kuralları (eklenenler)
- `cevrimici/{uyeId}`: okuma oturumlu herkes; yazma yalnız o üyeye bağlı cihaz (`uidler/{auth.uid} === uyeId`), silme de.
- `cagrilar/{kod}`: okuma giriş yapmış üye; yazma o odanın kurucusu; silme kurucu ya da oda yokken.
- `oylar/{kod}` silme: o odanın kurucusu ya da oda yokken.
