// Garaj — oyun kaydı. Yeni oyun: src/oyunlar/<id>/ui.js içinde baslat(kok, ortam) yaz, buraya ekle.
import { baslat as kapisBaslat } from '../oyunlar/kapis/ui.js';
import { baslat as soylemeBaslat } from '../oyunlar/soyleme/ui.js';
import { baslat as sucortagiBaslat } from '../oyunlar/sucortagi/ui.js';
import { baslat as kimfarkliBaslat } from '../oyunlar/kimfarkli/ui.js';
import { baslat as yarismaBaslat } from '../oyunlar/yarisma/ui.js';
import { baslat as pasaparollaBaslat } from '../oyunlar/pasaparolla/ui.js';
import { baslat as ajanBaslat } from '../oyunlar/ajansensin/ui.js';
import { baslat as irtifaBaslat } from '../oyunlar/irtifa/ui.js';
import { baslat as ucusBaslat } from '../oyunlar/atari/ucus-ui.js';
import { baslat as sapanBaslat } from '../oyunlar/atari/sapan-ui.js';
import { baslat as parcaBaslat } from '../oyunlar/atari/parca-ui.js';
import { baslat as tekerBaslat } from '../oyunlar/atari/teker-ui.js';
import { baslat as balikBaslat } from '../oyunlar/atari/balik-ui.js';
import { baslat as kacakBaslat } from '../oyunlar/atari/kacak-ui.js';
import { baslat as dovusBaslat } from '../oyunlar/dovus/ui.js';
import { baslat as kafaBaslat } from '../oyunlar/kafatopu/ui.js';
import { baslat as hainBaslat } from '../oyunlar/hain/ui.js';
import { baslat as geceBaslat } from '../oyunlar/gece/ui.js';

const TOKMAK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10l8-8 6 6-8 8zM14 12l8 8M2 21h11"/></svg>';
const BALON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 18H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4zM8 8l8 6m0-6-8 6"/></svg>';
const MASKE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 7q5-2 10 0 5-2 10 0c0 11-6 14-10 9C8 21 2 18 2 7zM6 11l2 1m10-1-2 1"/></svg>';
const BUYUTEC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zM15 15l6 6M8 10h4"/></svg>';
const SORU = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM9 9a3 3 0 1 1 4 2.83Q12 12 12 14m0 3v.1"/></svg>';
const AJAN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 11h20M5 11l3-8 4 2 4-2 3 8M10 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0zm10 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0zm-10 0q2-2 4 0"/></svg>';
const CEMBER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V8h2.500a2.500 2.500 0 0 1 0 5H10M12 2v.1M17 3.300v.1M20.700 7v.1M22 12v.1M20.700 17v.1M17 20.700v.1M12 22v.1M7 20.700v.1M3.300 17v.1M2 12v.1M3.300 7v.1M7 3.300v.1"/></svg>';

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
    id: 'pasaparolla',
    ad: 'Pasaparolla',
    aciklama: "A'dan Z'ye harf çemberi: ipucunu oku, o harfle başlayan cevabı bul. Bilemezsen pas de, süren bitmeden çemberi tamamla!",
    oyuncu: 'Tek başına ya da 2–4 kişi · tek telefon',
    resim: CEMBER,
    baslat: pasaparollaBaslat,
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
    id: 'gece',
    ad: 'Gece Postası',
    aciklama: '3B gece şehrinde ortak uçuş. Uçak kaybolmadan çarpanını al.',
    oyuncu: '3B · Online · Sevap Coin',
    resim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 13l16-3q3 0 2 2l-13 5zM8 6h9M7 20h7M10 6v5m4-5v4M9 17v3M4 13L2 9h2l3 3M18 2l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/></svg>',
    baslat: geceBaslat,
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

const cizgi = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
/** Tek kişilik oyunlar: herkes kendi telefonunda kendi rekorunu kırar. */
export const TEK_OYUNLAR = [
  { id: 'hain', ad: 'Sitede Hain Var', oyuncu: 'Ensar Sitesi\'nde haini bul', resim: cizgi('M3 21V9l5-4 5 4v12M13 21V12l4-3 4 3v9M2 21h20M7 12h2m-2 4h2m8-1v.1'), baslat: hainBaslat },
  { id: 'dovus', ad: 'Garaj Dövüşü', oyuncu: 'Bota karşı ya da online', resim: cizgi('M7 11V6a2 2 0 0 1 4 0v4m0-5a2 2 0 0 1 4 0v5m0-3a2 2 0 0 1 4 0v6a7 7 0 0 1-7 7h-1a6 6 0 0 1-6-6v-2a2 2 0 0 1 4 0v2'), baslat: dovusBaslat },
  { id: 'kafatopu', ad: 'Kafa Topu', oyuncu: 'Garaj üyeleriyle maç', resim: cizgi('M15 9A6 6 0 1 1 3 9a6 6 0 1 1 12 0zM7 8v.1m4-.1v.1M7 11.5q2 1.500 4 0M5 18h7l3 3H5zM22 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 1 1 5 0z'), baslat: kafaBaslat },
  { id: 'cepbalik', ad: 'Cep Balığı', oyuncu: 'Eski telefon oyunu', resim: cizgi('M3 12c4-6 11-6 15 0-4 6-11 6-15 0zM18 12l4-4v8zM8 11h.01'), baslat: balikBaslat },
  { id: 'kacaklastik', ad: 'Kaçak Puf', oyuncu: 'Tek başına ya da yarış', resim: cizgi('M20 13a7 7 0 1 1-14 0 7 7 0 1 1 14 0zM16 13a3 3 0 1 1-6 0 3 3 0 1 1 6 0zM1 9h4M2 13h2M1 17h4'), baslat: kacakBaslat },
  { id: 'ucankafa', ad: 'Uçan Kafa', oyuncu: 'Profil fotoğrafın uçar', resim: cizgi('M21 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0zM13 11v.1m4-.1v.1M13.5 14q1.500 1 3 0M9 10L2 7l3 7h4'), baslat: ucusBaslat },
  { id: 'sapan', ad: 'Yastık Sapanı', oyuncu: 'Kutuları devir, 12 bölüm', resim: cizgi('M12 22v-8L6 4m6 10l6-10M6 5q6 8 12 0'), baslat: sapanBaslat },
  { id: 'parca', ad: 'Garajı Döşe', oyuncu: 'Şekerden kanepeye', resim: cizgi('M3 3h8v8H3zM13 13h8v8h-8zM15 7h5m-2-2l2 2-2 2M9 17H4m2-2l-2 2 2 2'), baslat: parcaBaslat },
  { id: 'teker', ad: 'Koliye Düşür', oyuncu: 'Misketten halıya', resim: cizgi('M22 15a7 7 0 1 1-14 0 7 7 0 1 1 14 0zM17.5 15a2.500 2.500 0 1 1-5 0 2.500 2.500 0 1 1 5 0zM8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0z'), baslat: tekerBaslat },
];
