// Garaj — oyun kaydı. Yeni oyun: src/oyunlar/<id>/ui.js içinde baslat(kok, ortam) yaz, buraya ekle.
import { baslat as kapisBaslat } from '../oyunlar/kapis/ui.js';
import { baslat as soylemeBaslat } from '../oyunlar/soyleme/ui.js';

const TOKMAK = '<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-35 32 32)"><rect x="14" y="10" width="36" height="16" rx="4" fill="var(--ink)"/><rect x="18" y="12" width="28" height="4" rx="2" fill="var(--acc)"/><rect x="29" y="26" width="6" height="30" rx="3" fill="var(--ink)"/></g><rect x="6" y="54" width="30" height="6" rx="3" fill="var(--ink)"/></svg>';

const BALON = '<svg viewBox="0 0 80 64" aria-hidden="true"><path d="M8 6h64a6 6 0 0 1 6 6v30a6 6 0 0 1-6 6H34l-14 12v-12H8a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z" fill="var(--panel)" stroke="var(--ink)" stroke-width="4"/><path d="M18 20h44M18 34h30" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><path d="M14 14l52 26" stroke="var(--acc)" stroke-width="6" stroke-linecap="round"/></svg>';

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
];

export const YAKINDA = [
  { ad: 'Üyeler ve PIN girişi', aciklama: 'Herkes kendi PIN koduyla, kendi telefonundan girer.' },
  { ad: 'Buluşma oylaması', aciklama: '"Bu hafta buluşalım mı, hangi gün?" oylaması.' },
];
