// Kapış! — saf oyun mantığı. Tüm fonksiyonlar yeni nesne döner.

const kopya = (o) => JSON.parse(JSON.stringify(o));
const anahtar = (s) => s.trim().toLocaleLowerCase('tr');

export function yeniOyun({ oyuncular, butce = 20, takimBoyu = 5 }) {
  if (!Array.isArray(oyuncular) || oyuncular.length < 2 || oyuncular.length > 6) {
    throw new Error('2 ile 6 arasında oyuncu olmalı.');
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
  o.tur = { kategori: String(kategori ?? '').trim() || 'Kategori', secenekler: temiz, sira: 0, teklif: null };
  o.turNo = (o.turNo ?? 0) + 1;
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

export function teklifVer(oyun, oyuncuAdi, miktar) {
  if (turBittiMi(oyun)) throw new Error('Tur bitti.');
  const tavan = teklifTavani(oyun, oyuncuAdi);
  const mevcut = oyun.tur.teklif?.miktar ?? 0;
  if (!Number.isInteger(miktar) || miktar < 1) throw new Error('Teklif en az 1 TL olmalı.');
  if (miktar > tavan) throw new Error(`En fazla ${tavan} TL teklif verebilirsin.`);
  if (miktar <= mevcut) throw new Error(`Teklif ${mevcut} TL'den yüksek olmalı.`);
  if (oyun.tur.teklif?.oyuncu === oyuncuAdi) throw new Error('En yüksek teklif zaten senin.');
  const o = kopya(oyun);
  o.tur.teklif = { oyuncu: oyuncuAdi, miktar };
  return o;
}

export function pas(oyun) {
  if (turBittiMi(oyun)) throw new Error('Tur bitti.');
  const o = kopya(oyun);
  o.tur.sira += 1;
  o.tur.teklif = null;
  return o;
}

export function sat(oyun) {
  if (turBittiMi(oyun)) throw new Error('Tur bitti.');
  if (!oyun.tur.teklif) return pas(oyun);
  const o = kopya(oyun);
  const { oyuncu, miktar } = o.tur.teklif;
  const p = bul(o, oyuncu);
  p.butce -= miktar;
  p.takim.push({ secenek: o.tur.secenekler[o.tur.sira], fiyat: miktar });
  o.tur.sira += 1;
  o.tur.teklif = null;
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
  return o;
}
