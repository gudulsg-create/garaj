# Kim Farklı? Implementation Plan

> Native (executing-plans). Spec: `docs/superpowers/specs/2026-12-12-kim-farkli-design.md`

**Goal:** Garaj'a tek telefonlu imposter kelime oyunu. **Architecture:** Suç Ortağı kalıbı: saf `oyun.js`, `deste.js` (zor çiftler), `cift.js` (Claude istemi/ayrıştırma), `ui.js`, `stil.css`, `OYUNLAR` kaydı.

## Global Constraints
- 5–16 oyuncu, tam 2 imposter (aynı kelime), imposter kendini bilmez.
- Kazanma: canlı imposter 0 → masumlar; canlı imposter ≥ canlı masum → imposter'lar.
- Oylama süresi 0 (süresiz), 1, 2, 3 dk; tekrar oylama 1 dk (süresizse süresiz).
- Elenenin imposter olup olmadığı açıklanır, kelimesi açıklanmaz.
- localStorage `kimfarkli-v1`; yenilemede kelime kartı kapalı. Sürüm 2.0.5.

## Review Focus
- Yenilemede dağıtım ekranında kelime açık gelmemeli.
- Aynı çift art arda gelmemeli (kullanılanlar havuzu).
- 5 kişide ilk masum elenince imposter'lar kazanmalı.
- Eşitlikte aday dışı / ölü seçilememeli.
- Claude çiftleri bozuk JSON'da hata mesajı, oyun bozulmaz.

### Task 1: oyun.js — `SURELER=[0,1,2,3]`, `ayarHatasi({adlar})`, `yeniOyun({adlar,cift,sure,rastgele})`, `ipucuSirasi(o)`, `oylamayaGec(o,simdi)`, `kalanSure`, `esitlik`, `ele`, `geriAl`, `kazananBul`. Test: test/kimfarkli/oyun.test.js.
### Task 2: deste.js `CIFTLER: [a,b,kategori][]` (≥80, tekrarsız, a≠b), `KATEGORILER`; cift.js `ciftIstemi`, `ciftCevabiniCoz` (<5 → Error('Kelime çiftleri okunamadı')). Testler.
### Task 3: ui.js ekranları kurulum → dagitim → ipucu → oylama → sonuc → bitis; kayıt; sürüm.
### Task 4: tarayıcı denemesi, final inceleme, yayın.
