// Garaj — coin defteri (saf). Bakiye hiçbir yerde yazılı durmaz; kayıtlardan (günlük hak, kupon, masa) zaman sırasıyla hesaplanır.
// Böylece kimse bakiyesini elle değiştiremez. Coin paraya çevrilmez, parayla alınmaz.
import { kuponSonucu, haftaMaclari, EN_AZ } from './iddaa-mantik.js';

export const BASLANGIC = 1000;
export const GUNLUK = 100;
const GUN = 24 * 3600_000; const TR = 3 * 3600_000;
export const gunNo = (t) => Math.floor((t + TR) / GUN);

/**
 * gunluk: {uye: {gunNo: zaman}}, kuponlar: {h16: {uye: {id: kupon}}}, maclar: hazırlanmış iddaa maçları, masalar: {id: masa}
 * → { uye(id): {bakiye, oyunda}, kupon: {h16: {uye: [sonuçlu kupon]}}, masa: {id: coin geçerli mi} }
 */
export function defter({ gunluk, kuponlar, maclar, masalar }) {
  const b = {}; const oyunda = {}; const kupon = {}; const masa = {}; const olay = [];
  const al = (u) => b[u] ?? BASLANGIC; const ekle = (u, n) => { b[u] = al(u) + n; }; const kilit = (u, n) => { oyunda[u] = (oyunda[u] ?? 0) + n; };
  const sirala = (zaman, oncelik, anahtar, yap) => olay.push({ zaman, oncelik, anahtar, yap });

  for (const [u, g] of Object.entries(gunluk ?? {})) for (const [gun, z] of Object.entries(g)) if (gunNo(z) === Number(gun)) sirala(z, 0, u + gun, () => ekle(u, GUNLUK));

  for (const [h, uyeler] of Object.entries(kuponlar ?? {})) {
    const map = haftaMaclari(maclar ?? [], Number(h.slice(1)));
    for (const [u, l] of Object.entries(uyeler)) {
      for (const [id, k] of Object.entries(l)) {
        const s = kuponSonucu(k, map); const kayit = { id, ...k, ...s }; ((kupon[h] ??= {})[u] ??= []).push(kayit);
        sirala(k.zaman, 1, id, () => {
          if (s.durum === 'gecersiz' || !Number.isInteger(k.yatir) || k.yatir < EN_AZ || k.yatir > al(u)) { kayit.durum = 'gecersiz'; kayit.odenen = 0; return; }
          ekle(u, -k.yatir); if (s.durum === 'bekliyor') kilit(u, k.yatir);
        });
        if (s.odenen) sirala(Math.max(k.zaman, ...s.ayak.map((a) => Date.parse(a.m.tarih) || 0)) + 100 * 60_000, 0, id, () => { if (kayit.durum !== 'gecersiz') ekle(u, s.odenen); });
      }
    }
  }

  for (const [id, m] of Object.entries(masalar ?? {})) {
    if (!m.katilim) continue;
    const ikisi = [m.kurucu, m.katilim.uye];
    sirala(m.katilim.zaman, 1, id, () => {
      masa[id] = Number.isInteger(m.bahis) && m.bahis >= 0 && ikisi.every((u) => al(u) >= m.bahis); if (!masa[id]) return;
      for (const u of ikisi) { ekle(u, -m.bahis); if (!m.sonuc) kilit(u, m.bahis); }
    });
    if (m.sonuc) sirala(Math.max(m.sonuc.zaman, m.katilim.zaman + 1), 0, id, () => { if (!masa[id]) return; if (m.sonuc.kazanan === 'berabere') for (const u of ikisi) ekle(u, m.bahis); else if (ikisi.includes(m.sonuc.kazanan)) ekle(m.sonuc.kazanan, 2 * m.bahis); });
  }

  olay.sort((x, y) => x.zaman - y.zaman || x.oncelik - y.oncelik || (x.anahtar < y.anahtar ? -1 : 1)).forEach((o) => o.yap());
  for (const h of Object.values(kupon)) for (const l of Object.values(h)) l.sort((x, y) => x.zaman - y.zaman);
  return { uye: (u) => ({ bakiye: al(u), oyunda: oyunda[u] ?? 0 }), kupon, masa };
}

/** Açtığı ve henüz dolmayan masalara ayırdığı coin. */
export const ayrilan = (masalar, u) => Object.values(masalar ?? {}).reduce((t, m) => t + (m.kurucu === u && !m.katilim && !m.iptal ? m.bahis : 0), 0);
