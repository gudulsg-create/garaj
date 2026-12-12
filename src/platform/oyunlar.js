// Garaj — oyun kaydı. Yeni oyun: src/oyunlar/<id>/ui.js içinde baslat(kok, ortam) yaz, buraya ekle.
import { baslat as kapisBaslat } from '../oyunlar/kapis/ui.js';
import { baslat as soylemeBaslat } from '../oyunlar/soyleme/ui.js';
import { baslat as sucortagiBaslat } from '../oyunlar/sucortagi/ui.js';
import { baslat as kimfarkliBaslat } from '../oyunlar/kimfarkli/ui.js';
import { baslat as yarismaBaslat } from '../oyunlar/yarisma/ui.js';
import { baslat as ajanBaslat } from '../oyunlar/ajansensin/ui.js';

const TOKMAK = '<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-35 32 32)"><rect x="14" y="10" width="36" height="16" rx="4" fill="var(--ink)"/><rect x="18" y="12" width="28" height="4" rx="2" fill="var(--acc)"/><rect x="29" y="26" width="6" height="30" rx="3" fill="var(--ink)"/></g><rect x="6" y="54" width="30" height="6" rx="3" fill="var(--ink)"/></svg>';

const BALON = '<svg viewBox="0 0 80 64" aria-hidden="true"><path d="M8 6h64a6 6 0 0 1 6 6v30a6 6 0 0 1-6 6H34l-14 12v-12H8a6 6 0 0 1-6-6V12a6 6 0 0 1 6-6z" fill="var(--panel)" stroke="var(--ink)" stroke-width="4"/><path d="M18 20h44M18 34h30" stroke="var(--ink)" stroke-width="5" stroke-linecap="round"/><path d="M14 14l52 26" stroke="var(--acc)" stroke-width="6" stroke-linecap="round"/></svg>';

const MASKE = '<svg viewBox="0 0 80 64" aria-hidden="true"><path d="M4 20c10-8 22-10 36-4 14-6 26-4 36 4-2 18-10 28-22 28-7 0-11-4-14-9-3 5-7 9-14 9C14 48 6 38 4 20z" fill="var(--ink)"/><ellipse cx="24" cy="28" rx="8" ry="5" fill="var(--acc)"/><ellipse cx="56" cy="28" rx="8" ry="5" fill="var(--acc)"/></svg>';

const BUYUTEC = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="26" cy="26" r="16" fill="var(--panel)" stroke="var(--ink)" stroke-width="6"/><path d="M38 38l18 18" stroke="var(--ink)" stroke-width="8" stroke-linecap="round"/><text x="26" y="33" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="20" fill="var(--acc)">?</text></svg>';

const SORU = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="8" width="48" height="40" rx="8" fill="var(--panel)" stroke="var(--ink)" stroke-width="5"/><text x="32" y="39" text-anchor="middle" font-family="Archivo Black,sans-serif" font-size="28" fill="var(--acc)">?</text><path d="M22 48l-4 10 12-10" fill="var(--ink)"/></svg>';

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
    resim: BUYUTEC,
    baslat: ajanBaslat,
  },
];

export const YAKINDA = [
  { ad: 'Maç Merkezi ve Tahmin', aciklama: 'GS, FB, BJK maçları: hakem, stadyum, hava durumu ve skor tahmini.' },
  { ad: 'Buluşma oylaması', aciklama: '"Bu hafta buluşalım mı, hangi gün?" oylaması.' },
];
