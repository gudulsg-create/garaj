// Kapış! — hazır kategori paketleri.
// Güncel paketler 12 Aralık 2026'da doğrulandı. Kaynaklar:
//  - Süper Lig oyuncuları: Transfermarkt "Süper Lig 26/27 en değerli futbolcular" + FotMob 26/27
//  - Teknik direktörler: Transfermarkt "Süper Lig 26/27 Teknik Direktörler" (Aralık 2026)
//  - Dünya yıldızları: Ballon d'Or 2026 resmi sıralaması (26.10.2026)
//  - Müzik: Spotify Wrapped 2026 Türkiye (3.12.2026)
//  - Diziler: Aralık 2026 reyting sonuçları + 2026 dijital yapımlar
//  - Komedyenler: Aralık 2026 – Şubat 2027 stand-up bilet takvimleri

import { HAFTALIK } from './haftalik.js';

export const PAKETLER = [
  ...HAFTALIK,
  {
    id: 'superlig-yildizlar',
    ad: 'Süper Lig yıldızları 2026-27',
    guncellik: 'Aralık 2026',
    secenekler: [
      'Victor Osimhen (Galatasaray)', 'Rafael Leão (Galatasaray)', 'Mason Greenwood (Fenerbahçe)',
      'Dušan Vlahović (Beşiktaş)', 'Mohamed Salah (Trabzonspor)', 'Barış Alper Yılmaz (Galatasaray)',
      'Orkun Kökçü (Beşiktaş)', 'Kerem Aktürkoğlu (Fenerbahçe)', 'Leandro Trossard (Beşiktaş)',
      'Mattéo Guendouzi (Fenerbahçe)', 'Gabriel Sara (Galatasaray)', 'Aleksey Batrakov (Galatasaray)',
      'Yunus Akgün (Galatasaray)', 'André Onana (Trabzonspor)', 'Davinson Sánchez (Galatasaray)',
      'Jayden Oosterwolde (Fenerbahçe)', 'Ernest Poku (Beşiktaş)', 'Franculino (Trabzonspor)',
    ],
  },
  {
    id: 'dunya-yildizlari',
    ad: 'Dünyanın en iyileri (Altın Top 2026)',
    guncellik: 'Aralık 2026',
    secenekler: [
      'Harry Kane', 'Kylian Mbappé', 'Lamine Yamal', 'Rodri', 'Lionel Messi', 'Khvicha Kvaratskhelia',
      'Ousmane Dembélé', 'Erling Haaland', 'Michael Olise', 'Jude Bellingham', 'Pau Cubarsí',
      'Achraf Hakimi', 'Vitinha', 'Declan Rice', 'Vinícius Jr.', 'Lautaro Martínez', 'Nuno Mendes', 'William Saliba',
    ],
  },
  {
    id: 'teknik-direktorler',
    ad: 'Süper Lig teknik direktörleri',
    guncellik: 'Aralık 2026',
    secenekler: [
      'Okan Buruk (Galatasaray)', 'Emre Belözoğlu (Fenerbahçe)', 'Vincenzo Italiano (Beşiktaş)',
      'Thomas Reis (Trabzonspor)', 'Nuri Şahin (Başakşehir)', 'Stanimir Stoilov (Göztepe)',
      'Selçuk İnan (Kocaelispor)', 'Nenad Bjelica (Samsunspor)', 'Burak Yılmaz (Çorum FK)',
      'Volkan Demirel (Gaziantep FK)', 'Alfred Schreuder (Kasımpaşa)', 'Recep Uçar (Rizespor)',
      'İlhan Palut (Konyaspor)', 'Besnik Hasi (Amed SK)', 'Uğur Uçar (Alanyaspor)',
      'Serkan Özbalta (Erzurumspor)', 'Mustafa Dalcı (Eyüpspor)', 'Çağdaş Atan (Gençlerbirliği)',
    ],
  },
  {
    id: 'muzik-2026',
    ad: 'Türkiye\'nin en çok dinlenenleri 2026',
    guncellik: 'Aralık 2026',
    secenekler: [
      'Motive', 'UZI', 'BLOK3', 'manifest', 'Lvbel C5', 'Ati242', 'Wegh', 'Yalın', 'Sezen Aksu',
      'Poizi', 'Ebru Gündeş', 'Gülşen', 'Mabel Matiz', 'Ajda Pekkan', 'Tarkan', 'Ezhel',
    ],
  },
  {
    id: 'diziler-2026',
    ad: 'Güncel Türk dizileri (TV + dijital)',
    guncellik: 'Aralık 2026',
    secenekler: [
      'Taşacak Bu Deniz', 'Kızılcık Şerbeti', 'Yeraltı', 'Sevdan Bir Ateş', 'Sevdiğim Sensin',
      'Güneşin Doğduğu Yer', 'Susuz Yaz', 'Muhtemel Aşk', 'Haysiyet', 'Uzak Şehir',
      'Masumiyet Müzesi (Netflix)', 'Seni Tanıyorum (Netflix)', 'Bize Bi\'şey Olmaz (Disney+)',
      'Tozkoparan İskender: Kaos (tabii)', 'Leyla Hali (tabii)',
    ],
  },
  {
    id: 'komedyenler',
    ad: 'Sahnedeki komedyenler',
    guncellik: 'Aralık 2026',
    secenekler: [
      'Cem Yılmaz', 'Yılmaz Erdoğan', 'Ata Demirer', 'Tolga Çevik', 'Hasan Can Kaya', 'Doğu Demirkol',
      'Okan Çabalar', 'Ali Congun', 'Seda Yüz', 'Morkomedyen', 'Nevzat Can Ünsal', 'Ali Rıza Tanyeli',
      'Sergen Deveci', 'Fazlı Polat', 'Sefa Doğanay', 'Utku Ergin', 'İsa Çulun', 'Enis Arıkan',
    ],
  },
  {
    id: 'kahvalti',
    ad: 'Kahvaltı tabağı',
    guncellik: 'zamansız',
    secenekler: [
      'Menemen', 'Sucuklu yumurta', 'Beyaz peynir', 'Kaşar', 'Zeytin', 'Bal-kaymak', 'Simit',
      'Sigara böreği', 'Domates-salatalık', 'Tereyağı', 'Kuymak', 'Pişi', 'Çilek reçeli',
      'Tahin-pekmez', 'Haşlanmış yumurta', 'Sucuk',
    ],
  },
  {
    id: 'tatlilar',
    ad: 'Tatlılar',
    guncellik: 'zamansız',
    secenekler: [
      'Baklava', 'Künefe', 'Sütlaç', 'Kazandibi', 'Tiramisu', 'Cheesecake', 'Profiterol',
      'Trileçe', 'Revani', 'Tavuk göğsü', 'Lokma', 'Kemalpaşa', 'Magnolia', 'Brownie', 'Aşure', 'Dondurma',
    ],
  },
  {
    id: 'yirticilar',
    ad: 'Yırtıcı hayvanlar',
    guncellik: 'zamansız',
    secenekler: [
      'Aslan', 'Kaplan', 'Kutup ayısı', 'Boz ayı', 'Kurt', 'Leopar', 'Jaguar', 'Çita', 'Sırtlan',
      'Timsah', 'Beyaz köpekbalığı', 'Katil balina', 'Kartal', 'Komodo ejderi', 'Anakonda', 'Su aygırı',
    ],
  },
  {
    id: 'kotu-karakterler',
    ad: 'Kurgusal kötü karakterler',
    guncellik: 'zamansız',
    secenekler: [
      'Joker', 'Darth Vader', 'Thanos', 'Voldemort', 'Hannibal Lecter', 'Sauron', 'Loki', 'Scar',
      'Kral Joffrey', 'Walter White', 'Agent Smith', 'Palpatine', 'Cersei Lannister', 'Pennywise',
      'Bane', 'Gargamel',
    ],
  },
  {
    id: 'sokak-lezzetleri',
    ad: 'Sokak lezzetleri',
    guncellik: 'zamansız',
    secenekler: [
      'Islak hamburger', 'Kokoreç', 'Midye dolma', 'Tantuni', 'Çiğ köfte', 'Balık ekmek', 'Kumpir',
      'Dürüm', 'Lahmacun', 'Pide', 'Döner', 'Gözleme', 'Kestane', 'Mısır', 'Waffle', 'Tost',
    ],
  },
  {
    id: 'super-kahramanlar',
    ad: 'Süper kahramanlar',
    guncellik: 'zamansız',
    secenekler: [
      'Superman', 'Batman', 'Örümcek Adam', 'Iron Man', 'Thor', 'Hulk', 'Wonder Woman', 'Kaptan Amerika',
      'Flash', 'Doktor Strange', 'Wolverine', 'Kara Panter', 'Deadpool', 'Aquaman', 'Kara Dul', 'Ant-Man',
    ],
  },
];
