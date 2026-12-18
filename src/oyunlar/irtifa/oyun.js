export const CARPAN = 0.19;
export function sinir(r) {
  return Math.max(100, Math.min(1501, Math.floor(98 / (1 - r))));
}

// Yüzde bir hassasiyetinde, 100 taban puan. Eşitlikte uçuş sona erer.
export function durum(saniye, son, hedef, al = false) {
  const an = Math.floor(100 * Math.exp(Math.max(0, saniye) * CARPAN));
  const otomatik = hedef || 1500;
  if (an >= son && son <= otomatik) return { deger: son, puan: 0 };
  if (an >= otomatik) return { deger: otomatik, puan: otomatik };
  return { deger: an, puan: al ? an : null };
}

export const HEDEFLER = [0, 150, 200, 300, 500];
export function ucusHesabi(k, r) {
  const son = sinir(r);
  const basla = k.z + 1500;
  const hedef = k.hedef || 1500;
  const limit = Math.min(son, hedef);
  const sonAn = basla + Math.ceil(1000 * Math.log(limit / 100) / CARPAN);
  const elle = Number.isSafeInteger(k.al) && k.al >= basla && k.al < sonAn;
  const bitis = elle ? k.al : sonAn;
  const kat = elle ? durum((bitis - basla) / 1000, son, hedef, true).deger : limit;
  const odeme = kat < son ? Math.floor(k.b * kat / 100) : 0;
  return { bahis: k.b, basla, bitis, kat, odeme, hedef: k.hedef };
}

// Her turun anahtarı UTC başlangıç zamanıdır. Giriş kapandıktan sonra
// Firebase'in kabul ettiği ilk zaman damgası tüm oyuncular için ortaktır.
export const TUR_MS = 30000;
export const GIRIS_MS = 10000;
export const KALKIS_MS = 14000;
export const turZamani = an => Math.floor(an / TUR_MS) * TUR_MS;
export const turId = tur => 'u' + tur;

export function ortakHesap(k, damga, rastgele) {
  const basla = k.tur + KALKIS_MS;
  if (!Number.isSafeInteger(damga) || damga < k.tur + GIRIS_MS || damga >= basla) {
    return { bahis: k.b, hedef: k.hedef, basla, bitis: basla, odeme: k.b, iade: true, kat: 0 };
  }
  const r = rastgele(damga);
  const sonuc = ucusHesabi({ ...k, z: basla - 1500 }, r);
  const son = Math.min(1500, sinir(r));
  const inis = basla + Math.ceil(1000 * Math.log(son / 100) / CARPAN);
  return { ...sonuc, son, inis };
}

export function yolcular(defter, uyeler, id) {
  const liste = [];
  for (const [uye, kayit] of Object.entries(defter.kasa)) {
    const k = kayit[id];
    if (k?.o === 'ucus') liste.push({ ...k, uye, ad: String(uyeler[uye]?.ad ?? uye) });
  }
  return liste.sort((a,b) => a.z - b.z || a.uye.localeCompare(b.uye));
}
