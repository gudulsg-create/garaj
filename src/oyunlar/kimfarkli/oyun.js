// Kim Farklı? — saf oyun mantığı (imposter kelime oyunu). Fonksiyonlar yeni nesne döner.

const kopya = (o) => JSON.parse(JSON.stringify(o));
const anahtar = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');

export const SURELER = [0, 1, 2, 3]; // oylama süresi, dakika (0 = süresiz)
export const IMPOSTER_SECENEK = [2, 3];
export const SON_MASUM = 3; // bu kadar (veya daha az) masum kalınca, imposter yaşıyorsa imposter'lar kazanır
const TEKRAR = 60_000;

export function ayarHatasi({ adlar, imposter = 2 }) {
  const a = (adlar ?? []).map((x) => String(x ?? '').trim());
  if (!IMPOSTER_SECENEK.includes(imposter)) return 'İmposter sayısı 2 veya 3 olmalı.';
  const enAz = Math.max(imposter * 2 + 1, imposter + SON_MASUM + 1);
  if (a.length < enAz) return `${imposter} imposter için en az ${enAz} oyuncu gerekli.`;
  if (a.length > 16) return 'En fazla 16 oyuncu olabilir.';
  if (a.some((x) => !x)) return 'Her oyuncunun adı olmalı.';
  if (new Set(a.map(anahtar)).size !== a.length) return 'Oyuncu adları farklı olmalı.';
  return null;
}

export function yeniOyun({ adlar, cift, sure = 0, imposter = 2, rastgele = Math.random }) {
  const hata = ayarHatasi({ adlar, imposter });
  if (hata) throw new Error(hata);
  if (!Array.isArray(cift) || cift.length < 2) throw new Error('Bir kelime çifti gerekli.');
  const [a, b] = cift.map((x) => String(x ?? '').trim());
  if (!a || !b || anahtar(a) === anahtar(b)) throw new Error('Çiftteki iki kelime farklı olmalı.');
  if (!SURELER.includes(sure)) throw new Error('Oylama süresi 0, 1, 2 veya 3 dakika olmalı.');
  const [m, k] = rastgele() < 0.5 ? [a, b] : [b, a];
  const sira = Array.from({ length: adlar.length }, (_, i) => i);
  for (let i = sira.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [sira[i], sira[j]] = [sira[j], sira[i]]; }
  const imp = new Set(sira.slice(0, imposter));
  return {
    ayar: { sure, imposter },
    kelimeler: { masum: m, imposter: k },
    oyuncular: adlar.map((ad, i) => ({ ad: String(ad).trim(), imposter: imp.has(i), kelime: imp.has(i) ? k : m, canli: true })),
    tur: 1,
    faz: 'ipucu',
    adaylar: null,
    bitis: null,
    olumler: [],
    elemeAdaylari: [], // her elemede o anki tekrar oylama adayları (geri alma için)
    son: null,
    kazanan: null,
  };
}

/** Bu turda ipucu söyleme sırası: her tur bir sonraki kişiden başlar, elenenler atlanır. */
export function ipucuSirasi(oyun) {
  const n = oyun.oyuncular.length;
  const bas = (oyun.tur - 1) % n;
  return Array.from({ length: n }, (_, k) => oyun.oyuncular[(bas + k) % n]).filter((p) => p.canli).map((p) => p.ad);
}

export function kazananBul(oyun) {
  const canli = oyun.oyuncular.filter((p) => p.canli);
  const imp = canli.filter((p) => p.imposter).length;
  if (imp === 0) return 'masum';
  const masum = canli.length - imp;
  if (imp >= masum || masum <= SON_MASUM) return 'imposter';
  return null;
}

export function oylamayaGec(oyun, simdi) {
  if (oyun.kazanan) throw new Error('Oyun bitti.');
  const o = kopya(oyun);
  o.faz = 'oylama';
  o.adaylar = null;
  o.bitis = o.ayar.sure ? simdi + o.ayar.sure * 60_000 : null;
  return o;
}

/** Normal oylamadan ipuçlarına geri döner; tekrar oylamada dönülemez. */
export function ipucuyaDon(oyun) {
  if (oyun.kazanan) throw new Error('Oyun bitti.');
  if (oyun.adaylar) throw new Error('Tekrar oylamadan ipuçlarına dönülemez.');
  const o = kopya(oyun);
  o.faz = 'ipucu';
  o.bitis = null;
  return o;
}

export function kalanSure(oyun, simdi) {
  if (oyun.bitis == null) return null;
  return Math.max(0, Math.ceil((oyun.bitis - simdi) / 1000));
}

export function esitlik(oyun, idler, simdi) {
  if (oyun.kazanan) throw new Error('Oyun bitti.');
  if (oyun.faz !== 'oylama') throw new Error('Önce oylamaya geçin.');
  const s = [...new Set(idler)].sort((x, y) => x - y);
  if (s.length < 2) throw new Error('Eşitlik için en az 2 kişi seç.');
  if (s.some((i) => !oyun.oyuncular[i]?.canli)) throw new Error('Sadece oyundaki kişiler seçilebilir.');
  if (oyun.adaylar && s.some((i) => !oyun.adaylar.includes(i))) throw new Error('Sadece berabere kalan adaylar seçilebilir.');
  const o = kopya(oyun);
  o.faz = 'oylama';
  o.adaylar = s;
  o.bitis = o.ayar.sure ? simdi + TEKRAR : null;
  return o;
}

export function ele(oyun, i) {
  if (oyun.kazanan) throw new Error('Oyun bitti.');
  if (oyun.faz !== 'oylama') throw new Error('Önce oylamaya geçin.');
  if (!oyun.oyuncular[i]?.canli) throw new Error('Sadece oyundaki biri elenebilir.');
  if (oyun.adaylar && !oyun.adaylar.includes(i)) throw new Error('Tekrar oylamada sadece adaylardan biri elenebilir.');
  const o = kopya(oyun);
  o.oyuncular[i].canli = false;
  o.olumler.push(i);
  o.elemeAdaylari = [...(o.elemeAdaylari ?? []), o.adaylar];
  o.son = i;
  o.tur += 1;
  o.faz = 'ipucu';
  o.adaylar = null;
  o.bitis = null;
  o.kazanan = kazananBul(o);
  return o;
}

export function geriAl(oyun) {
  if (!oyun.olumler.length) throw new Error('Geri alınacak eleme yok.');
  const o = kopya(oyun);
  const i = o.olumler.pop();
  o.oyuncular[i].canli = true;
  o.tur -= 1;
  o.faz = 'oylama';
  o.adaylar = (o.elemeAdaylari ?? []).pop() ?? null;
  o.bitis = null;
  o.son = o.olumler.at(-1) ?? null;
  o.kazanan = null;
  return o;
}
