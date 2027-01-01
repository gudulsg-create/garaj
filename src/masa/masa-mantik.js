// Garaj — iki kişilik masaların ortak mantığı: oyun kaydı, taraflar, hamleleri baştan oynatma, süre.
import { satrancKur, satrancUygula } from './satranc.js';
import { damaKur, damaUygula } from './dama.js';
import { tavlaKur, tavlaUygula } from './tavla.js';
import { karma } from './ortak.js';

export const MASA_OYUNLARI = {
  satranc: { ad: 'Satranç', renk: ['Beyaz', 'Siyah'], kur: () => satrancKur(), uygula: satrancUygula },
  dama: { ad: 'Dama', renk: ['Beyaz', 'Siyah'], kur: () => damaKur(), uygula: damaUygula },
  tavla: { ad: 'Tavla', renk: ['Beyaz', 'Siyah'], kur: (id, z) => tavlaKur(id, z), uygula: tavlaUygula },
};
export const SURELER_101 = [{ sn: 60, ad: 'Hamle başına 1 dakika' }, { sn: 120, ad: 'Hamle başına 2 dakika' }, { sn: 600, ad: 'Hamle başına 10 dakika' }]; // süre dolunca taş kendiliğinden atılır
/** Süresi dolunca sıranın kendiliğinden ilerlediği oyunlar ve süreleri. */
export const KENDI_GECER = ['yuzbir', 'antep', 'kapak', 'zar', 'bilardo'];
export const sureleri = (oyun) => (KENDI_GECER.includes(oyun) ? SURELER_101 : SURELER);
export const SURELER = [{ sn: 120, ad: 'Hamle başına 2 dakika' }, { sn: 600, ad: 'Hamle başına 10 dakika' }, { sn: 86400, ad: 'Hamle başına 1 gün' }];
export const NEDEN = { mat: 'Şah mat', pat: 'Pat', yetersiz: 'Kalan taşlarla kazanılamaz', tekrar: 'Aynı konum üç kez geldi', elli: 'Uzun süre taş alınmadı', hamlesiz: 'Rakibin oynayacak hamlesi kalmadı', tastukendi: 'Rakibin taşı kalmadı', topladi: 'Bütün taşları topladı', mars: 'Mars!', cekildi: 'Rakip çekildi', sure: 'Rakibin süresi doldu', anlasma: 'Beraberlikte anlaşıldı', gecersiz: 'Rakip kural dışı hamle gönderdi' };

/** [taraf 0, taraf 1] üyeleri. Kimin başlayacağını katılma anının sunucu zamanı belirler. */
export function taraflar(id, masa) {
  const l = [masa.kurucu, masa.katilim?.uye];
  return masa.katilim && karma(`${id}|${masa.katilim.zaman}`) % 2 ? l.reverse() : l;
}
export const masaDurumu = (m) => (m.sonuc ? 'bitti' : m.iptal ? 'iptal' : m.katilim ? 'oyun' : 'acik');

/** Hamleleri baştan oynatır. Sırası olmayan ya da kural dışı hamle gönderen kaybeder. */
export function masaOynat(id, masa, hamleler) {
  const o = MASA_OYUNLARI[masa.oyun]; const kim = taraflar(id, masa);
  let s = o.kur(id, masa.katilim.zaman); let son = masa.katilim.zaman; let n = 0;
  for (; hamleler?.[n]; n++) {
    const h = hamleler[n];
    if (s.bitti) break;
    try { if (kim[s.sira] !== h.u) throw new Error('Sıra onda değil'); s = o.uygula(s, h.h, h.z); } catch { s = { ...s, bitti: { kazanan: h.u === kim[0] ? 1 : 0, neden: 'gecersiz' } }; break; }
    son = h.z;
  }
  return { s, n, son, kim, bitis: son + masa.sure * 1000 };
}
