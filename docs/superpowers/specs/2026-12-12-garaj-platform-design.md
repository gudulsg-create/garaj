# Garaj — Oyun Platformu (Tasarım)

Tarih: 2026-12-12 · Sürüm hedefi: 2.0.0 · Kullanıcı onayı: 2026-12-12

## Amaç
"Garaj" arkadaş grubunun kendi uygulaması. İlk adım: tek ekranda oynanan oyunları
tek linkte toplayan bir platform. Yeni oyunlar eskilere dokunmadan eklenebilmeli.
Claude hesabı olmayanlar da açabilmeli.

## Bu adımda
- **Ana sayfa (Garaj):** oyun kartları (Kapış!, Söyleme!); "Üyeler ve PIN girişi" ve
  "Buluşma oylaması" kartları "yakında" olarak.
- **Kapış!:** aynen kalır, platforma taşınır, ana sayfaya dönüş butonu.
- **Söyleme!** (tabu tarzı yasak kelime oyunu; "Tabu" adı ticari marka olduğu için
  kullanılmaz):
  - 2 takım, adları girilir. Süre 45/60/90 sn (varsayılan 60), son 10 sn uyarı.
  - Kart: anlatılacak kelime + 5 yasak kelime.
  - Doğru +1, Yasak −1, Pas 0 puan; elde en fazla 3 pas (0–5 ayarlanır).
  - Sıra takımlar arasında döner; el sonunda hedefe (varsayılan 30; 20/30/50) ulaşan
    takım kazanır. İki takım aynı elde geçerse yüksek olan; eşitse oyun sürer.
  - ~150 kartlık hazır Türkçe deste; kart oyun bitene kadar tekrar çıkmaz (deste
    biterse yeniden karıştırılır).
  - Claude kullanılabiliyorsa (claude.ai görünümü) istenen konuda ek kart üretir.
- Yenilemeye dayanıklı (localStorage, oyun başına ayrı anahtar). Süre mutlak zamanla
  tutulur; yenilemede geçmişse el biter.

## Hedef dışı (sonraki adım)
- Üyeler, PIN ile giriş, buluşma oylaması, herkesin kendi telefonundan ortak veri
  (Firebase gerekir; kullanıcı grupla konuşunca).

## Kısıtlar
- İki yerde yayın: **GitHub Pages** (herkese açık, hesap gerekmez; Claude özellikleri
  kapalı: Kapış!'ta oylama, Söyleme!'de hazır deste) ve **claude.ai artifact**
  (aynı dosya; Claude hakem ve kart üretimi açık).
- Pages için depo herkese açık olur: içinde gizli bilgi, üye adı, anahtar yok.
- Claude/oyuncu metni textContent/escape ile basılır.

## Yaklaşımlar
1. **Tek uygulama, hash ile oyun seçimi (SEÇİLDİ):** tek link, ortak görünüm, her oyun
   kendi klasöründe, bir kayıt listesiyle ana sayfaya eklenir.
2. Her oyun ayrı sayfa + ana sayfa linkleri: daha çok link, tekrar eden kod.

## Yapı
- `src/platform/` — index.html, stil.css, ana.js (yönlendirici + ana sayfa), oyunlar.js (kayıt).
- `src/oyunlar/<id>/` — her oyun; `ui.js` şunu dışa aktarır:
  `export function baslat(kok: HTMLElement, ortam: {sample, anaSayfa: () => void}) -> () => void`
  (dönen fonksiyon temizlik yapar: zamanlayıcılar vb.).
- `build.js` — küçük modül paketleyici: her dosya kendi kapsamında, göreli importlar
  çözülür, çıktı depo kökünde `index.html` (Pages buradan yayınlar).
