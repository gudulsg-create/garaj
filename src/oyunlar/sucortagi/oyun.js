// Suç Ortağı — saf oyun mantığı (gizli rol, oylamayla eleme). Fonksiyonlar yeni nesne döner.

const kopya = (o) => JSON.parse(JSON.stringify(o));
const anahtar = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');

export const SURELER = [1, 2, 3, 5]; // dakika
export const TEKRAR_SURE = 60_000; // eşitlik sonrası tekrar oylama
export const ROL_ADI = { hirsiz: 'Hırsız', azmettirici: 'Azmettirici', hakim: 'Hakim', cellat: 'Cellat', koylu: 'Köylü' };

export const kotuMu = (rol) => rol === 'hirsiz' || rol === 'azmettirici';

export function ayarHatasi({ adlar, hirsiz, azmettirici }) {
  const a = (adlar ?? []).map((x) => String(x ?? '').trim());
  if (a.length < 5) return 'En az 5 oyuncu gerekli.';
  if (a.length > 16) return 'En fazla 16 oyuncu olabilir.';
  if (a.some((x) => !x)) return 'Her oyuncunun adı olmalı.';
  if (new Set(a.map(anahtar)).size !== a.length) return 'Oyuncu adları farklı olmalı.';
  if (!Number.isInteger(hirsiz) || hirsiz < 1) return 'En az 1 hırsız olmalı.';
  if (!Number.isInteger(azmettirici) || azmettirici < 0) return 'Azmettirici sayısı 0 veya daha fazla olmalı.';
  const kotu = hirsiz + azmettirici;
  if (kotu >= a.length - kotu) return `Kötüler masumlardan az olmalı (${kotu} kötü, ${a.length - kotu} masum).`;
  return null;
}

export function yeniOyun({ adlar, hirsiz = 1, azmettirici = 1, sure = 3, rastgele = Math.random }) {
  const hata = ayarHatasi({ adlar, hirsiz, azmettirici });
  if (hata) throw new Error(hata);
  if (!SURELER.includes(sure)) throw new Error('Tur süresi 1, 2, 3 veya 5 dakika olmalı.');
  const n = adlar.length;
  const roller = [
    ...Array(hirsiz).fill('hirsiz'), ...Array(azmettirici).fill('azmettirici'), 'hakim', 'cellat',
    ...Array(n - hirsiz - azmettirici - 2).fill('koylu'),
  ];
  for (let i = roller.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [roller[i], roller[j]] = [roller[j], roller[i]]; }
  return {
    ayar: { sure, hirsiz, azmettirici },
    oyuncular: adlar.map((ad, i) => ({ ad: String(ad).trim(), rol: roller[i], canli: true })),
    tur: 1,
    adaylar: null,
    bitis: null,
    olumler: [],
    kazanan: null,
  };
}

export function ortaklar(oyun, i) {
  if (!kotuMu(oyun.oyuncular[i]?.rol)) return [];
  return oyun.oyuncular.filter((p, j) => j !== i && kotuMu(p.rol)).map((p) => p.ad);
}

export function kazananBul(oyun) {
  const canli = oyun.oyuncular.filter((p) => p.canli);
  const kotu = canli.filter((p) => kotuMu(p.rol)).length;
  if (kotu === 0) return 'masum';
  if (kotu > canli.length - kotu) return 'kotu';
  return null;
}

export function turBaslat(oyun, simdi) {
  const o = kopya(oyun);
  o.bitis = simdi + o.ayar.sure * 60_000;
  o.adaylar = null;
  return o;
}

export function kalanSure(oyun, simdi) {
  if (oyun.bitis == null) return 0;
  return Math.max(0, Math.ceil((oyun.bitis - simdi) / 1000));
}

export function esitlik(oyun, idler, simdi) {
  if (oyun.kazanan) throw new Error('Oyun bitti.');
  const s = [...new Set(idler)].sort((a, b) => a - b);
  if (s.length < 2) throw new Error('Eşitlik için en az 2 kişi seç.');
  if (s.some((i) => !oyun.oyuncular[i]?.canli)) throw new Error('Sadece canlı oyuncular seçilebilir.');
  if (oyun.adaylar && s.some((i) => !oyun.adaylar.includes(i))) throw new Error('Sadece berabere kalan adaylar seçilebilir.');
  const o = kopya(oyun);
  o.adaylar = s;
  o.bitis = simdi + TEKRAR_SURE;
  return o;
}

export function idam(oyun, i) {
  if (oyun.kazanan) throw new Error('Oyun bitti.');
  if (!oyun.oyuncular[i]?.canli) throw new Error('Sadece canlı oyuncu ölebilir.');
  if (oyun.adaylar && !oyun.adaylar.includes(i)) throw new Error('Tekrar oylamada sadece adaylardan biri ölebilir.');
  const o = kopya(oyun);
  o.oyuncular[i].canli = false;
  o.olumler.push(i);
  o.tur += 1;
  o.adaylar = null;
  o.bitis = null;
  o.kazanan = kazananBul(o);
  return o;
}

export function geriAl(oyun) {
  if (!oyun.olumler.length) throw new Error('Geri alınacak ölüm yok.');
  const o = kopya(oyun);
  const i = o.olumler.pop();
  o.oyuncular[i].canli = true;
  o.tur -= 1;
  o.adaylar = null;
  o.bitis = null;
  o.kazanan = null;
  return o;
}

export function cezaEkibi(oyun) {
  if (!oyun.kazanan) throw new Error('Oyun bitmedi.');
  const adlar = (rol) => oyun.oyuncular.filter((p) => p.rol === rol).map((p) => p.ad);
  if (oyun.kazanan === 'masum') return { karar: adlar('hakim'), uygulayan: adlar('cellat') };
  const hirsiz = adlar('hirsiz'); const azm = adlar('azmettirici');
  return { karar: hirsiz, uygulayan: azm.length ? azm : hirsiz };
}
