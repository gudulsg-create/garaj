// Garaj — oyun kaydı. Yeni oyun: src/oyunlar/<id>/ui.js içinde baslat(kok, ortam) yaz, buraya ekle.
import { baslat as kapisBaslat } from '../oyunlar/kapis/ui.js';

const TOKMAK = '<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-35 32 32)"><rect x="14" y="10" width="36" height="16" rx="4" fill="var(--ink)"/><rect x="18" y="12" width="28" height="4" rx="2" fill="var(--acc)"/><rect x="29" y="26" width="6" height="30" rx="3" fill="var(--ink)"/></g><rect x="6" y="54" width="30" height="6" rx="3" fill="var(--ink)"/></svg>';

export const OYUNLAR = [
  {
    id: 'kapis',
    ad: 'Kapış!',
    aciklama: 'Eşit bütçeyle açık artırma: her turda bir kategori, en güçlü 5\'li takımı kuran kazanır.',
    oyuncu: '2–6 oyuncu',
    resim: TOKMAK,
    baslat: kapisBaslat,
  },
];

export const YAKINDA = [
  { ad: 'Üyeler ve PIN girişi', aciklama: 'Herkes kendi PIN koduyla, kendi telefonundan girer.' },
  { ad: 'Buluşma oylaması', aciklama: '"Bu hafta buluşalım mı, hangi gün?" oylaması.' },
];
