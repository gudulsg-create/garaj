// Garaj — oyun kaydı. Yeni oyun: src/oyunlar/<id>/ui.js içinde baslat(kok, ortam) yaz, buraya ekle.
import { baslat as kapisBaslat } from '../oyunlar/kapis/ui.js';
import { baslat as soylemeBaslat } from '../oyunlar/soyleme/ui.js';
import { baslat as sucortagiBaslat } from '../oyunlar/sucortagi/ui.js';
import { baslat as kimfarkliBaslat } from '../oyunlar/kimfarkli/ui.js';
import { baslat as yarismaBaslat } from '../oyunlar/yarisma/ui.js';
import { baslat as ajanBaslat } from '../oyunlar/ajansensin/ui.js';

const TOKMAK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10l8-8 6 6-8 8zM14 12l8 8M2 21h11"/></svg>';
const BALON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 18H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4zM8 8l8 6m0-6-8 6"/></svg>';
const MASKE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 7q5-2 10 0 5-2 10 0c0 11-6 14-10 9C8 21 2 18 2 7zM6 11l2 1m10-1-2 1"/></svg>';
const BUYUTEC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zM15 15l6 6M8 10h4"/></svg>';
const SORU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM9 9a3 3 0 1 1 4 2.83Q12 12 12 14m0 3v.1"/></svg>';
const AJAN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 11h20M5 11l3-8 4 2 4-2 3 8M10 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0zm10 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0zm-10 0q2-2 4 0"/></svg>';

import { baslat as irtifaBaslat } from '../oyunlar/irtifa/ui.js';

export const OYUNLAR = [
  {
    id: 'kapis',
    ad: 'Kapış!',
    aciklama: 'Eşit bütçeyle açık artırma: her turda bir kategori, en güçlü 5\'li takımı kuran kazanır.',
    oyuncu: '2–8 oyuncu',
    resim: TOKMAK,
    baslat: kapisBaslat,
  },
  {
    id: 'soyleme',
    ad: 'Söyleme!',
    aciklama: 'Kelimeyi takımına anlat ama 5 yasak kelimeyi ağzından kaçırma. Süre işliyor!',
    oyuncu: '2 takım · 4+ kişi',
    resim: BALON,
    baslat: soylemeBaslat,
  },
  {
    id: 'sucortagi',
    ad: 'Suç Ortağı',
    aciklama: 'Aranızda gizli bir hırsız ve azmettirici var. Tartışın, oylayın, kaybeden taraf hakimin cezasını çeker.',
    oyuncu: '5–16 oyuncu · tek telefon',
    resim: MASKE,
    baslat: sucortagiBaslat,
  },
  {
    id: 'kimfarkli',
    ad: 'Kim Farklı?',
    aciklama: 'Herkesin kelimesi aynı, 2-3 kişininki çok yakın ama farklı. Onlar bile bilmiyor! Tek kelimeyle anlatın, imposter\'ları bulun.',
    oyuncu: '6–16 oyuncu · tek telefon',
    resim: BUYUTEC,
    baslat: kimfarkliBaslat,
  },
  {
    id: 'yarisma',
    ad: 'Güncel Bilgi Yarışı',
    aciklama: "Takımlar kapışıyor: 2026'nın sporu, magazini, dizileri, gündemi. Bilemezsen rakip çalar!",
    oyuncu: '2–4 takım · tek telefon',
    resim: SORU,
    baslat: yarismaBaslat,
  },
  {
    id: 'ajansensin',
    ad: 'Ajan Sensin',
    aciklama: "Herkesin kelimesi aynı, ajanların kartında sadece 'Ajan sensin' yazıyor. Tek kelimeyle anlatın, ajanları bulun!",
    oyuncu: '6–16 oyuncu · tek telefon',
    resim: AJAN,
    baslat: ajanBaslat,
  },
  {
    id: 'irtifa',
    ad: 'Yüksek İrtifa',
    aciklama: 'Uçak kaybolmadan çarpanı yakala. Herkes aynı uçakta, herkes kendi çarpanında alır.',
    oyuncu: 'Online · Sevap Coin',
    resim: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 2Q23 3 20 7L16 11L19 20L17 22L12 14L7 18L7 21L5 22L3 18L0 16L2 14L5 15L9 10L2 5L4 3L13 6L17 3Q20 1 22 2Z"/></svg>',
    baslat: irtifaBaslat,
  },
];
