# Kapış! Açık Artırma — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tek ekranda arkadaşlarla oynanan, güncel kategori paketli, hakemi Claude olan açık artırma oyununu claude.ai artifact olarak yayınlamak.

**Architecture:** Saf oyun mantığı (`src/oyun.js`) ve hakem istem/ayrıştırma (`src/hakem.js`) ES modülleri; Node `node --test` ile test edilir. Paket verisi `src/paketler.js`. Arayüz `src/ui.js` + `src/index.html` + `src/stil.css`. `build.js` hepsini tek `dist/index.html` dosyasına gömer; o dosya artifact olarak yayınlanır ve `sample` yeteneği tanımlanır.

**Tech Stack:** Vanilla JS (ES2022), Node 20+ `node:test`, bağımlılık yok.

**Spec:** `acik-artirma/docs/superpowers/specs/2026-12-12-acik-artirma-design.md`

## Global Constraints
- Arayüz metinleri Türkçe. Oyun adı "Kapış!"; yayıncı adı/markası hiçbir yerde yok.
- Oyuncu 2–6; varsayılan bütçe 20 TL, takım boyu 5 (ayarlanabilir: bütçe 5–100, takım 3–8).
- Teklif tavanı: `bütçe − (boşYer − 1)` (her kalan boş yer için 1 TL ayrılır).
- Claude/oyuncu kaynaklı her metin textContent ile basılır, innerHTML ile asla.
- `sample` null ise: seçenek üretme kapalı, hakem yerine oyuncu oylaması.
- Serbest kategoride not: "Claude'un bilgisi yaklaşık 2026 ortasına kadardır."
- Sürüm `1.0.0`, sayfa altbilgisinde görünür.
- Commit mesajları Türkçe.

## Review Focus
1. Seçenekler biter ama takımlar dolmamıştır → tur yine hakeme gidebilmeli, eksik takım belirtilmeli. (Task 1 testi)
2. Kimse teklif vermeden "Sat" → satış olmamalı, "Pas" gibi davranmalı. (Task 1 testi)
3. Claude bozuk/eksik JSON döner veya bir oyuncuyu atlar → hata mesajı + "Tekrar dene", oyun çökmemeli. (Task 2 testi)
4. Aynı isimli iki oyuncu / boş isim → kurulumda reddedilmeli. (Task 1 testi)
5. Sayfa yenilenir → localStorage'dan oyun durumu geri gelmeli. (Task 1 `serialize/deserialize` testi)

---

### Task 1: Oyun mantığı

**Files:** Create `acik-artirma/src/oyun.js`, Test `acik-artirma/test/oyun.test.js`, Create `acik-artirma/package.json` (`"type":"module"`, `"test":"node --test test/"`).

**Interfaces — Produces:**
- `yeniOyun({oyuncular: string[], butce=20, takimBoyu=5}) -> Oyun` (geçersiz isimde `Error`)
- `turBaslat(oyun, {kategori: string, secenekler: string[]}) -> Oyun`
- `teklifTavani(oyun, oyuncuAdi) -> number` (takımı doluysa 0)
- `teklifVer(oyun, oyuncuAdi, miktar) -> Oyun` (tavan aşımı veya mevcut en yüksekten küçük/eşit ise `Error`)
- `sat(oyun) -> Oyun` (teklif yoksa `pas` gibi davranır)
- `pas(oyun) -> Oyun`
- `turBittiMi(oyun) -> boolean` (herkes dolu veya seçenek kalmadı)
- `puanEkle(oyun, {[oyuncu]: number}) -> Oyun`
- `serialize(oyun) -> string`, `deserialize(s) -> Oyun`
- Oyun alanları: `oyuncular[{ad, butce, takim:[{secenek, fiyat}], toplamPuan}]`, `tur{kategori, secenekler, sira, teklif:{oyuncu, miktar}|null}`, `ayar{butce, takimBoyu}`. Fonksiyonlar saf: yeni nesne döner.

- [ ] Step 1: Testleri yaz: `yeniOyun` 1 oyuncu/7 oyuncu/boş isim/tekrarlı isimde hata atar; `teklifTavani` 20 TL, 5 boş yer → 16; 3 TL kalmış, 3 boş yer → 1; `teklifVer` 17'yi reddeder; `sat` sonrası kazananın bütçesi düşer, takımına eklenir, sıra ilerler; teklifsiz `sat` kimseye eklemez ve sırayı ilerletir; dolu takımın tavanı 0; seçenekler bitince `turBittiMi` true; `deserialize(serialize(o))` eşit.
- [ ] Step 2: `npm test` → FAIL (modül yok).
- [ ] Step 3: `src/oyun.js` yaz.
- [ ] Step 4: `npm test` → PASS.
- [ ] Step 5: `git init`, commit "Oyun mantığı ve testleri eklendi".

### Task 2: Hakem istemi ve ayrıştırma

**Files:** Create `acik-artirma/src/hakem.js`, Test `acik-artirma/test/hakem.test.js`.

**Interfaces — Produces:**
- `hakemIstemi(oyun) -> string` — kategori, takım boyu, her oyuncunun seçimleri+fiyatları; ölçüt: kategoriye göre güç/kalite, harcama puanı etkilemez, eksik takım ceza alır; Türkçe, esprili ama adil; yalnız JSON: `{"teams":[{"player","score","comments":[{"pick","note"}]}],"winner","summary"}`.
- `hakemCevabiniCoz(metin, oyuncuAdlari) -> {teams, winner, summary}` — ```json çitlerini ve baştaki/sondaki yazıyı temizler; her oyuncu tam bir kez yoksa, skor 0–100 tamsayı değilse veya winner oyuncu değilse `Error("Hakem cevabı okunamadı")`.
- `secenekIstemi(kategori, adet=15) -> string` — güncel/aktif isimler istenir, yalnız JSON dizi `["...",...]`.
- `secenekCevabiniCoz(metin) -> string[]` — tekrarları atar, 8'den az ise `Error`.

- [ ] Step 1: Testler: istem kategori ve tüm oyuncu adlarını içerir; çitli geçerli JSON çözülür; eksik oyuncu / skor 120 / bilinmeyen winner / bozuk JSON → hata; seçenek cevabı tekrarları atar, 5 öğede hata.
- [ ] Step 2: `npm test` → FAIL.
- [ ] Step 3: `src/hakem.js` yaz.
- [ ] Step 4: `npm test` → PASS.
- [ ] Step 5: Commit "Hakem istemi ve cevap ayrıştırma eklendi".

### Task 3: Güncel paketler

**Files:** Create `acik-artirma/src/paketler.js`, Test `acik-artirma/test/paketler.test.js`.

**Interfaces — Produces:** `export const PAKETLER = [{id, ad, guncellik: "Aralık 2026"|"zamansız", secenekler: string[]}]`.

- [ ] Step 1: Test: en az 10 paket; her pakette 14–18 benzersiz seçenek; id'ler benzersiz.
- [ ] Step 2: Spec'teki paket listesi için web araştırması (Süper Lig 2026-27 kadroları, Avrupa yıldızları, aktif stand-up komedyenleri, 2026-27 Türk dizileri, rap/pop, Süper Lig teknik direktörleri). Yalnız Aralık 2026'da güncel olduğu doğrulanan isimler; zamansız paketler bilgiden.
- [ ] Step 3: `src/paketler.js` yaz, `npm test` → PASS.
- [ ] Step 4: Commit "Güncel kategori paketleri eklendi".

### Task 4: Arayüz ve derleme

**Files:** Create `acik-artirma/src/index.html`, `src/stil.css`, `src/ui.js`, `acik-artirma/build.js`; output `acik-artirma/dist/index.html`.

**Interfaces — Consumes:** Task 1–3 dışa aktarımları; `await claude.use("sample")`, `sample(istem, {modelTier:"default", cache:false})`.

Ekranlar: Kurulum → Kategori (paket ızgarası, "Rastgele", serbest kategori kutusu + not) → Artırma (büyük seçenek kartı, sıra/kalan sayısı, her oyuncu için kart: bütçe, takım, +1/+2/+5 butonları tavanla kapanır, en yüksek teklif vurgulu; "Sat", "Pas"; altta tüm takımlar) → Hakem (bekleme göstergesi, puanlar, yorumlar, kazanan, "Tekrar dene" hata durumunda) → Puan tablosu + "Yeni tur". `sample` null ise oylama ekranı. Durum her değişimde localStorage'a yazılır, açılışta "Kaldığın yerden devam?" sorulur. `build.js` CSS'i `<style>`, modülleri tek `<script type="module">` içine gömer (import/export satırlarını sökerek sırayla birleştirir).

- [ ] Step 1: `node build.js` → `dist/index.html` üretir, içinde `import ` kalmaz.
- [ ] Step 2: Tarayıcıda yerel önizleme: 3 oyuncuyla bir paketi uçtan uca oyna (sample yok → oylama yolu), yenile → devam çalışır, dar ve geniş ekran.
- [ ] Step 3: Commit "Arayüz ve tek dosya derleme eklendi".

### Task 5: Yayın

- [ ] Step 1: `guide` (pages, design) oku; `dist/index.html`'i `publish_files` ile yayınla (başlık "Kapış! Açık Artırma", icon "game").
- [ ] Step 2: `declare_capabilities` → `{sample:{}, ui:{claims:"all"}}`.
- [ ] Step 3: Yayınlanan sayfada serbest kategori ile seçenek üret ve bir turu hakeme gönder; sonuç geldiğini doğrula.
- [ ] Step 4: `gh repo create gudulsg-create/acik-artirma --private`, push; commit "Kapış! 1.0.0".
