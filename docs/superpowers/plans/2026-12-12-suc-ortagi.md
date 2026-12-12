# Suç Ortağı Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (Native seçildi). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Garaj'a tek telefonlu gizli rol oyunu Suç Ortağı'nı eklemek.

**Architecture:** Saf mantık `oyun.js` (yeni nesne döner, Söyleme! gibi), ceza önerileri + Claude istemi `cezalar.js`, ekranlar `ui.js` (`baslat(kok, ortam)`), `OYUNLAR` kaydı. Paketleyici `build.js` değişmez.

**Tech Stack:** Vanilla JS ES modülleri, `node --test`, bağımlılık yok.

**Spec:** `docs/superpowers/specs/2026-12-12-suc-ortagi-design.md`

## Global Constraints
- Oyuncu 5–16; hırsız ≥1; azmettirici ≥0; kötü < masum ve masum ≥ 2 olmadan başlamaz.
- Tur süresi seçenekleri 1, 2, 3, 5 dk (varsayılan 3); tekrar oylama 1 dk.
- Ölenin rolü oyun bitene kadar gösterilmez.
- Kazanma: kötü canlı = 0 → masumlar; kötü canlı > masum canlı → kötüler.
- localStorage anahtarı `sucortagi-v1`; yenilemede rol kartı kapalı gelir.
- Sürüm 2.0.2 (package.json + index.html altbilgisi). Commit mesajları Türkçe.

## Review Focus
- Yenilemede dağıtım ekranında bir sonraki kişinin rolü açık gelmemeli.
- Eşitlikte seçilen adaylar dışındaki biri öldürülememeli; ölü aday seçilememeli.
- Geri alma, oyun bitmişken de son ölümü geri alıp oyunu sürdürebilmeli.
- Azmettirici 0 iken kötüler kazanırsa cezayı uygulayan kişi boş kalmamalı.
- Oyundan çıkıp girince sayaç kaldığı yerden (mutlak `bitis`) sürmeli.

---

### Task 1: Oyun mantığı

**Files:** Create `src/oyunlar/sucortagi/oyun.js`, Test `test/sucortagi/oyun.test.js`

**Interfaces (Produces):**
- `SURELER = [1, 2, 3, 5]`
- `ayarHatasi({adlar, hirsiz, azmettirici}) -> string|null`
- `yeniOyun({adlar, hirsiz=1, azmettirici=1, sure=3, rastgele=Math.random}) -> Oyun` (geçersizde `Error(ayarHatasi)`)
  - `Oyun = {ayar:{sure,hirsiz,azmettirici}, oyuncular:[{ad, rol, canli}], tur, adaylar:null|number[], bitis:null|number, olumler:number[], kazanan:null|'masum'|'kotu'}`
  - `rol ∈ 'hirsiz'|'azmettirici'|'hakim'|'cellat'|'koylu'`; tam 1 hakim, 1 cellat.
- `kotuMu(rol) -> boolean`
- `ortaklar(oyun, i) -> string[]` (kötüyse diğer kötülerin adları, değilse [])
- `turBaslat(oyun, simdi) -> Oyun` (`bitis = simdi + sure*60000`, `adaylar=null`)
- `kalanSure(oyun, simdi) -> saniye (≥0, tam sayı yukarı)`
- `esitlik(oyun, idler, simdi) -> Oyun` (≥2 canlı, adaylar varsa onların alt kümesi; `bitis = simdi+60000`)
- `idam(oyun, i) -> Oyun` (canlı, adaylardaysa; `olumler` push, `tur++`, `adaylar=null`, `bitis=null`, `kazanan=kazananBul`)
- `geriAl(oyun) -> Oyun` (son ölümü canlandırır, `tur--`, `kazanan=null`)
- `kazananBul(oyun) -> null|'masum'|'kotu'`
- `cezaEkibi(oyun) -> {karar:string[], uygulayan:string[]}` (masum: hakim/cellat; kötü: hırsızlar/azmettiriciler, azmettirici yoksa hırsızlar)

- [ ] Test yaz: ayar hataları (4 kişi, 0 hırsız, kötü≥masum), rol sayıları (7 kişi, 2+1 → 2 hırsız, 1 azm., 1 hakim, 1 cellat, 2 köylü), ortaklar, idam/kazanma (2 kötü–2 masum devam, 2–1 kötü), eşitlik sınırı, geri alma, cezaEkibi (azm.=0 dahil), kalanSure.
- [ ] `node --test test/sucortagi/oyun.test.js` → FAIL (modül yok)
- [ ] `oyun.js` yaz → PASS
- [ ] Commit `Suç Ortağı oyun mantığı ve testleri`

### Task 2: Ceza önerileri

**Files:** Create `src/oyunlar/sucortagi/cezalar.js`, Test `test/sucortagi/cezalar.test.js`

**Interfaces (Produces):** `CEZALAR: string[]` (≥25, tekrarsız, zararsız), `cezaIstemi(kaybeden: 'masumlar'|'kötüler', adet=10, mevcut=[]) -> string` (JSON dizisi ister), `cezaCevabiniCoz(metin) -> string[]` (tekrarsız, boş değil, ≤120 karakter; 3'ten azsa `Error('Cezalar okunamadı')`).

- [ ] Test → FAIL → yaz → PASS → commit `Suç Ortağı ceza önerileri`

### Task 3: Arayüz, kayıt, sürüm

**Files:** Create `src/oyunlar/sucortagi/ui.js`, `src/oyunlar/sucortagi/stil.css`; Modify `src/platform/oyunlar.js`, `build.js` (CSS listesi), `src/platform/index.html` (2.0.2), `package.json`.

- Ekranlar: `kurulum → dagitim (sira i, acik bool) → gece (adim 0..2) → gunduz → bitis → ceza`. Sayaç `setInterval(250)`, son 15 sn `acil`, süre bitince bir kez `navigator.vibrate?.(400)` ve "Süre doldu, oylayın!".
- Öldürme iki dokunuş: oyuncu seç → "X ölsün" onayı. Eşitlik modu: çoklu seçim → "Tekrar oylat".
- Ceza ekranı: karar verenin adı, öneri listesi (dokununca seçilir), "kendi cezanı yaz" alanı, Claude varsa "Claude'dan öner" (kapandi korumalı).
- Kayıt yenilemede `dagitim.acik=false`.
- [ ] `npm test` → hepsi PASS; `node build.js` → index.html üretildi
- [ ] Tarayıcıda 6 kişilik oyun uçtan uca oynat
- [ ] Commit `Suç Ortağı arayüzü, Garaj'a eklendi (2.0.2)`

### Task 4: İnceleme ve yayın
- [ ] Final inceleme (opus), Critical/Important düzelt
- [ ] Push (GitHub Pages) + artifact yeniden yayın; canlıda doğrula
