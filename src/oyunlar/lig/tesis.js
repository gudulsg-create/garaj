// Garaj Ligi — kulüplerin gerçek statları ve antrenman tesisleri. Stat adı ve kapasite: TFF maç kayıtları, ESPN ve 2026-27 Süper Lig kulüp tablosu (Aralık 2026).
// Tesis adları kulüplerin 2026 antrenman haberlerinden. adsiz: basında özel adı geçmeyen tesis, kulüp adıyla anılır.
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
/** Avrupa kulüpleri için genel ad. */
export const tesisi = (k) => TESIS[k.id] ?? { stat: `${k.ad} iç sahası`, kap: 45000, sehir: '', tesis: `${k.ad} antrenman sahası` };
