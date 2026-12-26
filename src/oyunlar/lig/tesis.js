// Garaj Ligi — kulüplerin gerçek statları ve antrenman tesisleri. Stat adı ve kapasite: TFF maç kayıtları, ESPN ve 2026-27 Süper Lig kulüp tablosu (Aralık 2026).
// Tesis adları kulüplerin 2026 antrenman haberlerinden. adsiz: basında özel adı geçmeyen tesis, kulüp adıyla anılır.
import { STAT } from './gercek-fikstur.js';

export const TESIS = {
  gs: { stat: 'RAMS Park', uzun: 'Ali Sami Yen Spor Kompleksi', kap: 53387, sehir: 'İstanbul', tesis: 'Kemerburgaz Metin Oktay Tesisleri' },
  fb: { stat: 'Chobani Stadyumu', uzun: 'Fenerbahçe Şükrü Saracoğlu Spor Kompleksi', kap: 47911, sehir: 'İstanbul', tesis: 'Can Bartu Tesisleri' },
  bjk: { stat: 'Beşiktaş Park', kap: 42684, sehir: 'İstanbul', tesis: 'BJK Nevzat Demir Tesisleri' },
  ts: { stat: 'Papara Park', kap: 41061, sehir: 'Trabzon', tesis: 'Mehmet Ali Yılmaz Tesisleri' },
  ibfk: { stat: 'Başakşehir Fatih Terim Stadyumu', kap: 17067, sehir: 'İstanbul', tesis: 'Başakşehir FK Antrenman Sahaları', adsiz: true },
  amed: { stat: 'Diyarbakır Stadyumu', kap: 30480, sehir: 'Diyarbakır', tesis: 'Şehmus Özer Tesisleri' },
  kasimpasa: { stat: 'Recep Tayyip Erdoğan Stadyumu', kap: 13797, sehir: 'İstanbul', tesis: 'Kasımpaşa Kemerburgaz Tesisleri' },
  kocaeli: { stat: 'Kocaeli Stadyumu', kap: 34829, sehir: 'Kocaeli', tesis: 'Körfez Brunga Tesisleri' },
  rize: { stat: 'Çaykur Didi Stadyumu', kap: 14879, sehir: 'Rize', tesis: 'Mehmet Cengiz Tesisleri' },
  goztepe: { stat: 'Isonem Park Gürsel Aksel', kap: 23376, sehir: 'İzmir', tesis: 'Urla Adnan Süvari Tesisleri' },
  gencler: { stat: 'Eryaman Stadyumu', kap: 20672, sehir: 'Ankara', tesis: 'Beştepe İlhan Cavcav Tesisleri' },
  konya: { stat: 'Konya Büyükşehir Stadyumu', kap: 41135, sehir: 'Konya', tesis: 'Kayacık Tesisleri' },
  corum: { stat: 'Çorum Şehir Stadyumu', kap: 13119, sehir: 'Çorum', tesis: 'Çorum FK Tesisleri' },
  erzurum: { stat: 'Kazım Karabekir Stadyumu', kap: 20347, sehir: 'Erzurum', tesis: 'Erzurumspor Tesisleri' },
  alanya: { stat: 'Alanya Oba Stadyumu', kap: 9789, sehir: 'Alanya', tesis: 'Cengiz Aydoğan Tesisleri' },
  samsun: { stat: 'Samsun 19 Mayıs Stadyumu', kap: 34346, sehir: 'Samsun', tesis: 'Nuri Asan Tesisleri' },
  gaziantep: { stat: 'Gaziantep Stadyumu', kap: 30320, sehir: 'Gaziantep', tesis: 'Gaziantep FK Tesisleri', adsiz: true },
  eyup: { stat: 'Esenyurt Necmi Kadıoğlu Stadyumu', kap: 4274, sehir: 'İstanbul', tesis: 'Eyüpspor Antrenman Tesisleri', adsiz: true },
};
/** Avrupa kulüplerinin stat adı gerçek, tesis adı geneldir. */
export const tesisi = (k) => TESIS[k.id] ?? { stat: STAT[k.id] ?? `${k.ad} iç sahası`, kap: 45000, sehir: '', tesis: `${k.ad} antrenman sahası` };
const YER = { İstanbul: [41.05, 28.95], Trabzon: [41, 39.72], Diyarbakır: [37.92, 40.21], Kocaeli: [40.77, 29.93], Rize: [41.02, 40.52], İzmir: [38.42, 27.14], Ankara: [39.93, 32.86], Konya: [37.87, 32.48], Çorum: [40.55, 34.95], Erzurum: [39.9, 41.27], Alanya: [36.54, 32], Samsun: [41.29, 36.33], Gaziantep: [37.07, 37.38] };
/** İki kulübün şehirleri arası kuş uçuşu uzaklık (km); Avrupa deplasmanı 1.800 sayılır. */
export function uzaklik(a, b) { const [p, q] = [a, b].map((k) => YER[tesisi(k).sehir]); if (!p || !q) return 1800; const R = Math.PI / 180; return Math.round(Math.hypot((p[0] - q[0]) * 111.2, (p[1] - q[1]) * 111.2 * Math.cos((p[0] + q[0]) / 2 * R))); }
