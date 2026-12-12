// Söyleme! — saf oyun mantığı (yasak kelime anlatma). Fonksiyonlar yeni nesne döner.

const kopya = (o) => JSON.parse(JSON.stringify(o));
const anahtar = (s) => String(s ?? '').trim().toLocaleLowerCase('tr');
const karistir = (n, rastgele) => {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

export const SURELER = [45, 60, 90];
export const HEDEFLER = [20, 30, 50];

export function yeniMac({ takimlar, sure = 60, pasHakki = 3, hedef = 30, deste, rastgele = Math.random }) {
  const adlar = (takimlar ?? []).map((t) => String(t ?? '').trim());
  if (adlar.length !== 2 || adlar.some((a) => !a)) throw new Error('İki takımın da adı olmalı.');
  if (anahtar(adlar[0]) === anahtar(adlar[1])) throw new Error('Takım adları farklı olmalı.');
  if (!SURELER.includes(sure)) throw new Error('Süre 45, 60 veya 90 saniye olmalı.');
  if (!Number.isInteger(pasHakki) || pasHakki < 0 || pasHakki > 5) throw new Error('Pas hakkı 0 ile 5 arasında olmalı.');
  if (!HEDEFLER.includes(hedef)) throw new Error('Hedef 20, 30 veya 50 olmalı.');
  if (!Array.isArray(deste) || deste.length < 10) throw new Error('Destede en az 10 kart olmalı.');
  return {
    ayar: { sure, pasHakki, hedef },
    takimlar: adlar.map((ad) => ({ ad, puan: 0 })),
    sira: 0,
    elSayisi: 0,
    kartlar: kopya(deste),
    deste: karistir(deste.length, rastgele),
    desteSira: 0,
    desteTur: 0,
    el: null,
    kazanan: null,
  };
}

function kartCek(m, rastgele = Math.random) {
  if (m.desteSira >= m.deste.length) {
    m.deste = karistir(m.kartlar.length, rastgele);
    m.desteSira = 0;
    m.desteTur += 1;
  }
  return m.kartlar[m.deste[m.desteSira++]];
}

/** Claude'un ürettiği ek kartları desteye karıştırarak ekler. */
export function kartEkle(mac, yeniKartlar, rastgele = Math.random) {
  const m = kopya(mac);
  const mevcut = new Set(m.kartlar.map((k) => anahtar(k.kelime)));
  const eklenen = yeniKartlar.filter((k) => !mevcut.has(anahtar(k.kelime)));
  const bas = m.kartlar.length;
  m.kartlar.push(...kopya(eklenen));
  const kalan = m.deste.slice(m.desteSira).concat(eklenen.map((_, i) => bas + i));
  const sirali = karistir(kalan.length, rastgele).map((i) => kalan[i]);
  m.deste = m.deste.slice(0, m.desteSira).concat(sirali);
  return m;
}

export function elBaslat(mac, simdi) {
  if (mac.kazanan) throw new Error('Oyun bitti.');
  if (mac.el) throw new Error('El zaten sürüyor.');
  const m = kopya(mac);
  m.el = { takim: m.sira, bitis: simdi + m.ayar.sure * 1000, kart: kartCek(m), pasKalan: m.ayar.pasHakki, dogru: 0, yasak: 0, pas: 0 };
  return m;
}

function eylem(mac, fn) {
  if (!mac.el) throw new Error('Şu an süren bir el yok.');
  const m = kopya(mac);
  fn(m, m.takimlar[m.el.takim]);
  m.el.kart = kartCek(m);
  return m;
}

export const dogru = (mac) => eylem(mac, (m, t) => { t.puan += 1; m.el.dogru += 1; });
export const yasakDedi = (mac) => eylem(mac, (m, t) => { t.puan -= 1; m.el.yasak += 1; });
export function pasGec(mac) {
  if (mac.el && mac.el.pasKalan <= 0) throw new Error('Pas hakkı kalmadı.');
  return eylem(mac, (m) => { m.el.pasKalan -= 1; m.el.pas += 1; });
}

export function kalanSure(mac, simdi) {
  if (!mac.el) return 0;
  return Math.max(0, Math.ceil((mac.el.bitis - simdi) / 1000));
}

export const elSurdu = (mac, simdi) => !!mac.el && simdi >= mac.el.bitis;

export function elBitir(mac) {
  if (!mac.el) throw new Error('Şu an süren bir el yok.');
  const m = kopya(mac);
  m.son = { takim: m.el.takim, dogru: m.el.dogru, yasak: m.el.yasak, pas: m.el.pas };
  m.el = null;
  m.elSayisi += 1;
  m.sira = 1 - m.sira;
  if (m.sira === 0) {
    const gecen = m.takimlar.filter((t) => t.puan >= m.ayar.hedef);
    if (gecen.length) {
      const enIyi = Math.max(...gecen.map((t) => t.puan));
      const lider = gecen.filter((t) => t.puan === enIyi);
      if (lider.length === 1) m.kazanan = lider[0].ad;
    }
  }
  return m;
}

export const serialize = (m) => JSON.stringify(m);
export function deserialize(s) {
  const m = JSON.parse(s);
  if (!m || !m.ayar || !Array.isArray(m.takimlar) || !Array.isArray(m.kartlar)) throw new Error('Kayıtlı maç okunamadı.');
  return m;
}
