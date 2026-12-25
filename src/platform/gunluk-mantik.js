// Garaj — 30 günlük giriş ödülü ve şans çarkı (saf). Hiçbir yere ödül yazılmaz: hepsi, sunucu saatiyle tutulan giriş kayıtlarından hesaplanır, herkeste aynı çıkar.
export const GUNLUK = 100;
const TR = 3 * 3600_000; const GUN = 24 * 3600_000;
export const gunNo = (t) => Math.floor((t + TR) / GUN);
export const BASLA = gunNo(Date.parse('2026-12-26T12:00:00+03:00')); // önceki günler eskisi gibi 100 coin
export const TUR_GUN = 30;
export const CARK_ARA = 4;
export const CERCEVE_GUN = 7;
export const EK_BOT = 10;
/** Beş günde bir ikiye katlanır: 100, 200, 400, 800, 1.600, 3.200; 30. gün son bir kez daha katlanır. */
export const gunOdul = (n) => (n === TUR_GUN ? 2 : 1) * GUNLUK * 2 ** Math.floor((n - 1) / 5);

/** Çarkın dilimleri, saat yönünde. w: ağırlık (toplam 100). */
export const CARK = [
  { id: 'c250', kisa: '250', ad: '250 coin', anlat: 'Hesabına eklendi.', coin: 250, w: 24 },
  { id: 'kalkan', kisa: 'Kalkan', ad: 'Seri kalkanı', anlat: 'Bir gün giremezsen serin bozulmaz. Kendiliğinden kullanılır.', w: 14 },
  { id: 'c500', kisa: '500', ad: '500 coin', anlat: 'Hesabına eklendi.', coin: 500, w: 18 },
  { id: 'katla', kisa: '2 kat', ad: 'Sıradaki gün 2 kat', anlat: 'Bir sonraki girişinin coini ikiye katlanır.', w: 14 },
  { id: 'c1000', kisa: '1.000', ad: '1.000 coin', anlat: 'Hesabına eklendi.', coin: 1000, w: 9 },
  { id: 'cerceve', kisa: 'Çerçeve', ad: 'Altın çerçeve', anlat: `Profil fotoğrafın ${CERCEVE_GUN} gün altın çerçeveyle görünür, herkes görür.`, w: 11 },
  { id: 'c2500', kisa: '2.500', ad: '2.500 coin', anlat: 'Büyük ödül! Hesabına eklendi.', coin: 2500, w: 3 },
  { id: 'bot', kisa: '+10 bot', ad: `${EK_BOT} ek bot oyunu`, anlat: `Bugün botlarla ${EK_BOT} coinli oyun daha oynayabilirsin.`, w: 7 },
];
/** Çarkın durduğu dilim: üye ve o günkü girişin sunucu saatinden. */
export function carkSonucu(uye, z) {
  let h = 2166136261; for (const c of `${uye}|${z}|cark`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  let r = ((h >>> 0) / 4294967296) * CARK.reduce((t, d) => t + d.w, 0); for (const [i, d] of CARK.entries()) { r -= d.w; if (r < 0) return i; } return 0;
}
/**
 * Üyenin giriş günleri. kayit: {gunNo: zaman} → { gunler: [{gun, z, seri, sira, coin, kat, cark, kalkanli}], kalkan, katla }
 * seri: üst üste kaçıncı gün; sira: 30 günlük tablodaki yeri; cark: çark dilimi (4. günlerde), yoksa null.
 */
export function seriHesapla(uye, kayit) {
  const gunler = []; let seri = 0; let onceki = null; let kalkan = 0; let katla = false;
  for (const [g, z] of Object.entries(kayit ?? {}).map(([k, v]) => [Number(k), v]).filter(([k, v]) => gunNo(v) === k).sort((a, b) => a[0] - b[0])) {
    if (g < BASLA) { gunler.push({ gun: g, z, seri: 0, sira: 0, coin: GUNLUK, kat: 1, cark: null, kalkanli: false }); continue; }
    const kacan = onceki === null ? 0 : g - onceki - 1; let kalkanli = false; if (onceki !== null && kacan > 0) { if (kacan <= kalkan) { kalkan -= kacan; kalkanli = true; } else seri = 0; }
    seri++; onceki = g; const sira = ((seri - 1) % TUR_GUN) + 1; const kat = katla ? 2 : 1; katla = false; const cark = seri % CARK_ARA === 0 ? carkSonucu(uye, z) : null; const h = cark === null ? null : CARK[cark].id;
    if (h === 'kalkan') kalkan++; if (h === 'katla') katla = true; gunler.push({ gun: g, z, seri, sira, coin: gunOdul(sira) * kat, kat, cark, kalkanli });
  }
  return { gunler, kalkan, katla };
}
/** O günkü seri: bugün girdiyse ya da dün girip bugün henüz girmediyse sürer (kalkan varsa kaçan günler de). */
export function seriDurumu(s, bugun) { const son = s?.gunler.at(-1); if (!son?.seri) return { son: null, seri: 0, girdi: false }; const kacan = bugun - son.gun - 1; return kacan > s.kalkan ? { son, seri: 0, girdi: false } : { son, seri: son.seri, girdi: son.gun === bugun }; }
export const kazandi = (s, id, gun, sure = 1) => !!s?.gunler.some((x) => x.cark !== null && CARK[x.cark].id === id && gun >= x.gun && gun < x.gun + sure);
