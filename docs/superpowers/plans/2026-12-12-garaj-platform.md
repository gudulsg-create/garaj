# Garaj Platformu — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kapış!'ı Garaj oyun platformuna taşımak, Söyleme! oyununu eklemek, GitHub Pages ve claude.ai'de yayınlamak.

**Architecture:** `src/platform/` yönlendirici + ana sayfa; `src/oyunlar/<id>/` her oyun, `ui.js` içinde `baslat(kok, ortam)`. `build.js` göreli importları çözen küçük paketleyici; çıktı depo kökünde `index.html`.

**Tech Stack:** Vanilla JS, Node `node:test`, bağımlılık yok.

**Spec:** `docs/superpowers/specs/2026-12-12-garaj-platform-design.md`

## Global Constraints
- Arayüz Türkçe; "Tabu" adı hiçbir yerde yok, oyun adı "Söyleme!".
- Sürüm `2.0.0` altbilgide.
- Claude/oyuncu metni textContent veya `esc()` ile.
- localStorage anahtarları: `kapis-v1` (değişmez, eski kayıtlar yüklenir), `soyleme-v1`, `garaj-v1`.
- Depoda üye adı, PIN, anahtar yok (depo herkese açık olacak).
- Commit mesajları Türkçe.

## Review Focus
1. El sürerken sayfa yenilenir → kalan süre doğru devam eder, süre geçmişse el biter. (Task 3: `kalanSure`, `elSurdu` testleri)
2. Deste biter → yeniden karıştırılır, oyun durmaz. (Task 3 testi)
3. Pas hakkı 0 iken Pas → reddedilir, buton kapalı. (Task 3 testi)
4. Oyundan ana sayfaya dönüp tekrar girme → zamanlayıcı ikiye katlanmaz (temizlik fonksiyonu). (Task 4 tarayıcı kontrolü)
5. Claude bozuk kart JSON'u döner → hata mesajı, hazır desteyle devam. (Task 3: `kartCevabiniCoz` testi)

---

### Task 1: Paketleyici + platform iskeleti + Kapış! taşıma

**Files:** Move `src/{oyun,hakem,paketler}.js` → `src/oyunlar/kapis/`, `src/ui.js` → `src/oyunlar/kapis/ui.js`; Create `src/platform/{index.html,stil.css,ana.js,oyunlar.js}`; Rewrite `build.js`; Delete `src/index.html`, `src/stil.css`, `dist/`; Tests: move to `test/kapis/`, Create `test/build.test.js`.

**Interfaces — Produces:**
- `build.js` dışa aktarır `paketle(giris: string) -> string` (JS metni): girişten başlayarak göreli `import {a,b} from './x.js'` satırlarını izler, her dosyayı `M["<yol>"] = (() => { ...; return {exports} })();` olarak sırayla (bağımlılık önce) yazar, importları `const {a,b} = M["<yol>"];` yapar. CLI çalışınca `index.html` yazar.
- `src/oyunlar/kapis/ui.js`: `export function baslat(kok, ortam) -> () => void`. `ortam = { sample: Promise<fn|null>, anaSayfa: () => void }`.
- `src/platform/oyunlar.js`: `export const OYUNLAR = [{id, ad, aciklama, oyuncu, baslat}]`, ve `export const YAKINDA = [{ad, aciklama}]`.
- `src/platform/ana.js`: hash `#kapis`/`#soyleme` → ilgili oyunun `baslat`; boş → ana sayfa. Hash değişince önceki temizlik çağrılır.
- Kapış! stili `.kapis` kök sınıfı altında kalır; platform stili ortak öğeleri (buton, kart) taşır.

- [ ] Step 1: `test/build.test.js`: geçici klasörde `a.js` (`import { x } from './b.js'; export const y = x + 1;`) ve `b.js` (`const gizli = 1; export const x = 41;`) ile `paketle` → `new Function(js + '; return M')()` içinde `M['a.js'].y === 42`; iki dosyada aynı yerel isim (`gizli`) çakışmaz.
- [ ] Step 2: `npm test` → FAIL.
- [ ] Step 3: Dosyaları taşı, `build.js` yaz, Kapış! ui.js'yi `baslat`'a çevir (global `#app`/`#durum` yerine `kok` içinde kendi başlığı; "Garaj'a dön" butonu `ortam.anaSayfa`).
- [ ] Step 4: `npm test` → PASS (Kapış! testleri yeni yolda), `node build.js` → `index.html`, sözdizimi kontrolü.
- [ ] Step 5: Commit "Garaj platform iskeleti, Kapış! platforma taşındı".

### Task 2: (Task 1'e katıldı — ana sayfa Task 1'de)

### Task 3: Söyleme! oyun mantığı

**Files:** Create `src/oyunlar/soyleme/oyun.js`, `src/oyunlar/soyleme/kart.js`; Test `test/soyleme/oyun.test.js`, `test/soyleme/kart.test.js`.

**Interfaces — Produces (`oyun.js`):**
- `yeniMac({takimlar: [string,string], sure=60, pasHakki=3, hedef=30, deste: Kart[], rastgele=Math.random}) -> Mac`; `Kart = {kelime, yasak: string[5]}`. Kontroller: 2 benzersiz boş olmayan ad; sure ∈ {45,60,90}; pasHakki 0–5; hedef ∈ {20,30,50}; deste ≥ 10.
- `elBaslat(mac, simdi: number) -> Mac` — `mac.el = {takim: mac.sira, bitis: simdi + sure*1000, kart, pasKalan, dogru, yasak, pas}`.
- `dogru(mac)`, `yasakDedi(mac)`, `pasGec(mac)` -> Mac — puanı o anki takıma uygular (+1/−1/0), yeni kart çeker; `pasGec` pasKalan 0 ise `Error`; el yoksa `Error`.
- `kalanSure(mac, simdi) -> number` (sn, ≥0); `elSurdu(mac, simdi) -> boolean`.
- `elBitir(mac) -> Mac` — el kapanır, sıra diğer takıma geçer; ikinci takımın eli bittiğinde (tur tamam) hedefe ulaşan varsa `mac.kazanan = ad` (yüksek olan; eşitse yok).
- Deste: karışık sıra; biterse yeniden karıştırılır (`mac.desteTur += 1`).
- `serialize/deserialize`.

**`kart.js`:** `kartIstemi(konu: string, adet=20, mevcut: string[]) -> string`; `kartCevabiniCoz(metin) -> Kart[]` (her kartta kelime + tam 5 benzersiz yasak, yasaklarda kelimenin kendisi yok; geçersiz kart atılır; 5'ten az geçerli kart → `Error('Kartlar okunamadı')`).

- [ ] Step 1: Testler: geçersiz ayarlar reddedilir; `dogru` +1, `yasakDedi` −1, `pasGec` 0 ve pasKalan düşer, 0'da hata; `kalanSure(mac, bitis-15000)===15`, `elSurdu` bitişte true; iki el sonrası hedefe ulaşan kazanır, tek takım ilk elde hedefe ulaşsa bile diğer takım oynamadan bitmez; 10 kartlık destede 12 doğru → deste yeniden karışır ve `desteTur===1`; serialize gidiş-dönüş; kart: geçerli JSON çözülür, 4 yasaklı kart atılır, bozuk JSON hata.
- [ ] Step 2: `npm test` → FAIL.
- [ ] Step 3: Yaz.
- [ ] Step 4: `npm test` → PASS.
- [ ] Step 5: Commit "Söyleme! oyun mantığı ve testleri".

### Task 4: Söyleme! destesi ve arayüz

**Files:** Create `src/oyunlar/soyleme/deste.js` (`export const DESTE: Kart[]`, ≥150), `src/oyunlar/soyleme/ui.js` (`baslat`), stil; Test `test/soyleme/deste.test.js`; Modify `src/platform/oyunlar.js`.

Ekranlar: Kurulum (takım adları, süre, pas, hedef) → Sıra ekranı ("<takım> anlatıyor, telefonu anlatıcıya verin", Başla) → El (büyük kelime, yasaklar, sayaç; son 10 sn kırmızı; Doğru/Yasak/Pas büyük butonlar; pas kalan) → El özeti (doğru/yasak/pas, skor) → Kazanan. Claude varsa kurulumda "Ek kart üret (konu)" — üretilen kartlar desteye eklenir. Zamanlayıcı `setInterval` 250 ms, temizlikte durur. Sayfa yenilenince el sürüyorsa kalan süreyle devam.

- [ ] Step 1: deste testi: ≥150 kart, her kartta 5 benzersiz yasak, kelime yasaklarda yok, kelimeler benzersiz.
- [ ] Step 2: Yaz, `npm test` → PASS, `node build.js`.
- [ ] Step 3: Tarayıcıda: ana sayfa → Söyleme! → bir el oyna (süre bitimi), ana sayfaya dön ve tekrar gir (tek zamanlayıcı), Kapış! hâlâ çalışır.
- [ ] Step 4: Commit "Söyleme! destesi ve arayüzü".

### Task 5: Yayın
- [ ] Son inceleme (alt ajan), Critical/Important düzeltmeleri.
- [ ] Depo adı `garaj` (gh repo rename), herkese açık, Pages: main / kök.
- [ ] Mevcut artifact'a yeniden yayın (başlık "Garaj"), `sample` + `ui` tanımı korunur.
