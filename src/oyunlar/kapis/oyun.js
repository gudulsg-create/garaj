// Kapış! — saf oyun mantığı. Tüm fonksiyonlar yeni nesne döner.

const kopya = (o) => JSON.parse(JSON.stringify(o));
const anahtar = (s) => s.trim().toLocaleLowerCase('tr');

export function yeniOyun({ oyuncular, butce = 20, takimBoyu = 5 }) {
  if (!Array.isArray(oyuncular) || oyuncular.length < 2 || oyuncular.length > 8) {
    throw new Error('2 ile 8 arasında oyuncu olmalı.');
  }
  const adlar = oyuncular.map((a) => String(a ?? '').trim());
  if (adlar.some((a) => !a)) throw new Error('Oyuncu adı boş olamaz.');
  if (new Set(adlar.map(anahtar)).size !== adlar.length) throw new Error('İki oyuncu aynı adı taşıyamaz.');
  if (!Number.isInteger(butce) || butce < 5 || butce > 100) throw new Error('Bütçe 5 ile 100 TL arasında olmalı.');
  if (!Number.isInteger(takimBoyu) || takimBoyu < 3 || takimBoyu > 8) throw new Error('Takım boyu 3 ile 8 arasında olmalı.');
  if (butce < takimBoyu) throw new Error('Bütçe, takım boyundan az olamaz.');
  return {
    ayar: { butce, takimBoyu },
    oyuncular: adlar.map((ad) => ({ ad, butce, takim: [], toplamPuan: 0 })),
    tur: null,
    turNo: 0,
  };
}

export function turBaslat(oyun, { kategori, secenekler }) {
  const gorulen = new Set();
  const temiz = [];
  for (const s of secenekler ?? []) {
    const t = String(s ?? '').trim();
    if (t && !gorulen.has(anahtar(t))) { gorulen.add(anahtar(t)); temiz.push(t); }
  }
  if (!temiz.length) throw new Error('Kategoride hiç seçenek yok.');
  const o = kopya(oyun);
  for (const p of o.oyuncular) { p.butce = o.ayar.butce; p.takim = []; }
  o.tur = { kategori: String(kategori ?? '').trim() || 'Kategori', secenekler: temiz, sira: 0, teklif: null, aktif: [], siradaki: null };
  o.turNo = (o.turNo ?? 0) + 1;
  lotHazirla(o);
  return o;
}

const bul = (oyun, ad) => {
  const p = oyun.oyuncular.find((x) => x.ad === ad);
  if (!p) throw new Error(`Oyuncu bulunamadı: ${ad}`);
  return p;
};

/** Herkesin takımını doldurmak için gereken seçenek sayısı. */
export function gerekenSecenek(oyun) {
  return oyun.oyuncular.length * oyun.ayar.takimBoyu;
}

export function teklifTavani(oyun, oyuncuAdi) {
  const p = bul(oyun, oyuncuAdi);
  const bos = oyun.ayar.takimBoyu - p.takim.length;
  if (bos <= 0) return 0;
  return Math.max(0, p.butce - (bos - 1));
}

export function turBittiMi(oyun) {
  if (!oyun.tur) return true;
  if (oyun.tur.sira >= oyun.tur.secenekler.length) return true;
  return oyun.oyuncular.every((p) => p.takim.length >= oyun.ayar.takimBoyu);
}

/** Yeni seçenek için teklif sırasını kurar: seçeneği sırayla bir sonraki oyuncu açar, takımı dolu olan katılmaz. (o'yu değiştirir) */
function lotHazirla(o) {
  const t = o.tur;
  t.teklif = null;
  if (turBittiMi(o)) { t.aktif = []; t.siradaki = null; return; }
  const n = o.oyuncular.length;
  const bas = t.sira % n;
  t.aktif = Array.from({ length: n }, (_, k) => o.oyuncular[(bas + k) % n])
    .filter((p) => p.takim.length < o.ayar.takimBoyu)
    .map((p) => p.ad);
  t.siradaki = t.aktif[0] ?? null;
}

/** Sıradaki oyuncuya geçer; teklifi geçemeyenleri çıkarır, tek kişi kalınca satar. (o'yu değiştirir) */
function ilerle(o, oncekiAd) {
  const t = o.tur;
  const lider = t.teklif?.oyuncu ?? null;
  const mevcut = t.teklif?.miktar ?? 0;
  t.aktif = t.aktif.filter((ad) => ad === lider || teklifTavani(o, ad) > mevcut);
  const digerleri = t.aktif.filter((ad) => ad !== lider);
  if (!digerleri.length) {
    if (lider) { satIslem(o); return; }
    t.sira += 1; lotHazirla(o); return; // kimse teklif vermedi: satılmadı
  }
  const n = o.oyuncular.length;
  const i = o.oyuncular.findIndex((p) => p.ad === oncekiAd);
  for (let k = 1; k <= n; k++) {
    const ad = o.oyuncular[(i + k) % n].ad;
    if (digerleri.includes(ad)) { t.siradaki = ad; return; }
  }
}

function satIslem(o) {
  const { oyuncu, miktar } = o.tur.teklif;
  const p = bul(o, oyuncu);
  p.butce -= miktar;
  p.takim.push({ secenek: o.tur.secenekler[o.tur.sira], fiyat: miktar });
  o.tur.sira += 1;
  lotHazirla(o);
}

/** Sıradaki oyuncu pas geçer ve bu seçenek için açık artırmadan çıkar. */
export function pasGec(oyun) {
  if (turBittiMi(oyun)) throw new Error('Tur bitti.');
  const o = kopya(oyun);
  const ad = o.tur.siradaki;
  o.tur.aktif = o.tur.aktif.filter((x) => x !== ad);
  ilerle(o, ad);
  return o;
}

export function teklifVer(oyun, oyuncuAdi, miktar) {
  if (turBittiMi(oyun)) throw new Error('Tur bitti.');
  if (oyun.tur.siradaki && oyun.tur.siradaki !== oyuncuAdi) throw new Error(`Sıra ${oyun.tur.siradaki}'de.`);
  const tavan = teklifTavani(oyun, oyuncuAdi);
  const mevcut = oyun.tur.teklif?.miktar ?? 0;
  if (!Number.isInteger(miktar) || miktar < 1) throw new Error('Teklif en az 1 TL olmalı.');
  if (miktar > tavan) throw new Error(`En fazla ${tavan} TL teklif verebilirsin.`);
  if (miktar <= mevcut) throw new Error(`Teklif ${mevcut} TL'den yüksek olmalı.`);
  if (oyun.tur.teklif?.oyuncu === oyuncuAdi) throw new Error('En yüksek teklif zaten senin.');
  const o = kopya(oyun);
  o.tur.teklif = { oyuncu: oyuncuAdi, miktar };
  ilerle(o, oyuncuAdi);
  return o;
}

/** Oyuncuyu oyundan çıkarır. En yüksek teklif onunsa seçenek baştan açılır; sıra ondaysa sonrakine geçer. */
export function oyuncuCikar(oyun, ad) {
  const o = kopya(oyun); bul(o, ad); const t = o.tur; const suruyor = t && !turBittiMi(o); const lider = suruyor && t.teklif?.oyuncu === ad;
  if (suruyor && !lider) { t.aktif = t.aktif.filter((x) => x !== ad); if (t.siradaki === ad) ilerle(o, ad); }
  o.oyuncular = o.oyuncular.filter((p) => p.ad !== ad);
  if (suruyor && (lider || t.aktif.includes(ad) || turBittiMi(o))) lotHazirla(o);
  return o;
}

/** Seçeneği kimseye satmadan atlar (moderatör). */
export function pas(oyun) {
  if (turBittiMi(oyun)) throw new Error('Tur bitti.');
  const o = kopya(oyun);
  o.tur.sira += 1;
  lotHazirla(o);
  return o;
}

export function sat(oyun) {
  if (turBittiMi(oyun)) throw new Error('Tur bitti.');
  if (!oyun.tur.teklif) return pas(oyun);
  const o = kopya(oyun);
  satIslem(o);
  return o;
}

export function puanEkle(oyun, puanlar) {
  const o = kopya(oyun);
  for (const p of o.oyuncular) p.toplamPuan += Number(puanlar[p.ad]) || 0;
  return o;
}

export function serialize(oyun) {
  return JSON.stringify(oyun);
}

export function deserialize(s) {
  const o = JSON.parse(s);
  if (!o || !o.ayar || !Array.isArray(o.oyuncular)) throw new Error('Kayıtlı oyun okunamadı.');
  if (o.tur && !Array.isArray(o.tur.aktif)) lotHazirla(o); // sıralı teklif öncesi kayıt
  return o;
}
