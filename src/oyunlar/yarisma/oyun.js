// Güncel Bilgi Yarışı — saf oyun mantığı (takımlı, çoktan seçmeli, çalma hakkı). Fonksiyonlar yeni nesne döner.

const kopya = (o) => JSON.parse(JSON.stringify(o));
const anahtar = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');
const karistir = (a, rastgele) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};

export const SORU_SAYILARI = [20, 30, 40];
export const SURE = 20; // saniye, cevap ve çalma için

export function yeniMac({ takimlar, soruSayisi = 20, sorular, rastgele = Math.random }) {
  const adlar = (takimlar ?? []).map((t) => String(t ?? '').trim());
  if (adlar.length < 2) throw new Error('En az 2 takım gerekli.');
  if (adlar.length > 4) throw new Error('En fazla 4 takım olabilir.');
  if (adlar.some((a) => !a)) throw new Error('Her takımın adı olmalı.');
  if (new Set(adlar.map(anahtar)).size !== adlar.length) throw new Error('Takım adları farklı olmalı.');
  if (!SORU_SAYILARI.includes(soruSayisi)) throw new Error('Soru sayısı 20, 30 veya 40 olmalı.');
  if (!Array.isArray(sorular) || sorular.length < 5) throw new Error('En az 5 soru gerekli.');
  // Aynı gruptan (birbirinin cevabını veren sorular) en fazla bir soru; sayı takım sayısının katı olsun.
  const gruplar = new Set();
  const uygun = karistir(sorular, rastgele).filter((s) => {
    if (!s.grup) return true;
    if (gruplar.has(s.grup)) return false;
    gruplar.add(s.grup); return true;
  });
  const adet = Math.min(soruSayisi, uygun.length);
  const esit = adet - (adet % adlar.length);
  if (esit < adlar.length) throw new Error('En az 5 soru gerekli.');
  const secilen = uygun.slice(0, esit).map((s) => {
    const secenekler = karistir([s.dogru, ...s.yanlis], rastgele);
    return { kategori: s.kategori, soru: s.soru, secenekler, dogruIdx: secenekler.indexOf(s.dogru), kaynak: s.kaynak ?? null };
  });
  return {
    takimlar: adlar.map((ad) => ({ ad, puan: 0, kategoriler: {} })),
    sorular: secilen,
    sira: 0,
    asama: 'hazir', // hazir | cevap | calma | sonuc | bitti
    cevaplayan: null,
    bitis: null,
    elenen: [],
    son: null,
    kazanan: null,
  };
}

export const siradakiSoru = (m) => m.sorular[m.sira] ?? null;

export function soruBaslat(mac, simdi) {
  if (mac.asama === 'bitti') throw new Error('Yarışma bitti.');
  const m = kopya(mac);
  m.asama = 'cevap';
  m.cevaplayan = m.sira % m.takimlar.length;
  m.bitis = simdi + SURE * 1000;
  m.elenen = [];
  m.son = null;
  return m;
}

/** secenek: şık indeksi; null = süre doldu ya da pas. */
export function cevapla(mac, secenek, simdi) {
  if (mac.asama !== 'cevap' && mac.asama !== 'calma') throw new Error('Şu an cevaplanacak soru yok.');
  if (secenek != null && mac.elenen.includes(secenek)) throw new Error('Bu şık elendi.');
  const m = kopya(mac);
  const s = siradakiSoru(m);
  const calma = m.asama === 'calma';
  if (secenek === s.dogruIdx) {
    const t = m.takimlar[m.cevaplayan];
    t.puan += 1;
    t.kategoriler[s.kategori] = (t.kategoriler[s.kategori] ?? 0) + 1;
    m.son = { takim: m.cevaplayan, dogru: true, calma, secilen: secenek };
    m.asama = 'sonuc'; m.bitis = null;
    return m;
  }
  if (secenek != null) m.elenen.push(secenek);
  if (!calma) {
    m.asama = 'calma';
    m.cevaplayan = (m.cevaplayan + 1) % m.takimlar.length;
    m.bitis = simdi + SURE * 1000;
    return m;
  }
  m.son = { takim: null, dogru: false, calma: true, secilen: secenek };
  m.asama = 'sonuc'; m.bitis = null;
  return m;
}

export function sonraki(mac) {
  if (mac.asama !== 'sonuc') throw new Error('Önce soruyu bitirin.');
  const m = kopya(mac);
  m.sira += 1;
  m.elenen = [];
  m.cevaplayan = null;
  if (m.sira >= m.sorular.length) {
    const enYuksek = Math.max(...m.takimlar.map((t) => t.puan));
    m.kazanan = m.takimlar.filter((t) => t.puan === enYuksek).map((t) => t.ad);
    m.asama = 'bitti';
  } else {
    m.asama = 'hazir';
  }
  return m;
}

export function kalanSure(mac, simdi) {
  if (mac.bitis == null) return 0;
  return Math.max(0, Math.ceil((mac.bitis - simdi) / 1000));
}
