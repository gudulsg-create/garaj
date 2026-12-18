// Garaj — coin defteri (saf). Bakiye hiçbir yerde yazılı durmaz; kayıtlardan (günlük hak, kupon, masa) zaman sırasıyla hesaplanır.
// Böylece kimse bakiyesini elle değiştiremez. Sevap Coin paraya çevrilmez, parayla alınmaz.
import { oturanlar } from '../masa/kmasa-mantik.js';
import { oduller, girisler, GIRIS } from './turnuva-mantik.js';
import { kasaSonucu, GUNLUK_OYUN } from '../masa/kasa-mantik.js';
import { kuponSonucu, haftaMaclari, EN_AZ } from './iddaa-mantik.js';

export const BASLANGIC = 1000;
export const GUNLUK = 100;
export const HEDIYE_EN_COK = 10000; // yöneticinin bir seferde verebileceği
export const BOT_BAHIS = [10, 25, 50];
export const BOT_GUNLUK = 10; // kişi başına günde en çok coinli bot oyunu
const GUN = 24 * 3600_000; const TR = 3 * 3600_000;
export const gunNo = (t) => Math.floor((t + TR) / GUN);
// Haftanın Kumarbazı: hafta salı 00:00 (TR) başlar. Biten haftanın oyunlardan en çok net coin kazananına ödül verilir.
export const haftaNo = (t) => Math.floor((gunNo(t) - 5) / 7);
export const haftaBas = (h) => (h * 7 + 5) * GUN - TR;
export const KUMARBAZ_ODUL = 1500;
export const ODUL_BASLA = haftaNo(Date.parse('2026-12-15T00:00:00+03:00')); // ilk ödül 22 Aralık 2026'da
const KAZANC_DISI = new Set(['gunluk', 'hediye', 'odul']);

/**
 * gunluk: {uye: {gunNo: zaman}}, kuponlar: {h16: {uye: {id: kupon}}}, maclar: hazırlanmış iddaa maçları, masalar: {id: masa}
 * → { uye(id): {bakiye, oyunda}, kupon: {h16: {uye: [sonuçlu kupon]}}, masa: {id: coin geçerli mi}, kasa: {uye: {id: {bahis, odeme, bitti}}} (yalnız geçerliler) }
 */
export function defter({ gunluk, hediye, turnuva, bot, simdi, kuponlar, maclar, masalar, kasa, kmasalar, dokum, ucuslar }) {
  const satir = []; let su = null; // dokum: hareketleri satır satır istenen üye
  const b = {}; const oyunda = {}; const kupon = {}; const masa = {}; const kasaKayit = {}; const olay = [];
  const haftalik = {}; const kumarbaz = []; const kupa = {}; // haftalik: {hafta: {uye: oyunlardan net coin}}
  const al = (u) => b[u] ?? BASLANGIC; const ekle = (u, n) => { b[u] = al(u) + n; if (su && !KAZANC_DISI.has(su.t)) { const h = haftalik[haftaNo(su.zaman)] ??= {}; h[u] = (h[u] ?? 0) + n; } if (u === dokum && n) satir.push({ z: su.zaman, t: su.t, id: su.id, n, b: b[u] }); }; const kilit = (u, n) => { oyunda[u] = (oyunda[u] ?? 0) + n; };
  let tur = ''; let kimlik = null; const sirala = (zaman, oncelik, anahtar, yap) => olay.push({ zaman, oncelik, anahtar, yap, t: tur, id: kimlik ?? anahtar });

  tur = 'gunluk';
  for (const [u, g] of Object.entries(gunluk ?? {})) for (const [gun, z] of Object.entries(g)) if (gunNo(z) === Number(gun)) sirala(z, 0, u + gun, () => ekle(u, GUNLUK));

  // Yöneticinin verdiği coinler: {id: {u: kime, n: kaç, v: veren, z: zaman}}
  tur = 'hediye';
  for (const [id, h] of Object.entries(hediye ?? {})) if (Number.isInteger(h.n) && h.n > 0 && h.n <= HEDIYE_EN_COK) sirala(h.z, 0, id, () => ekle(h.u, h.n));

  // Turnuva: giriş kayıt anında düşer, turnuva kurulamazsa geri gelir, şampiyona toplu ödenir
  tur = 'turnuva';
  const odul = oduller(turnuva, masalar, kmasalar, simdi ?? 0);
  for (const g of girisler(turnuva, simdi ?? 0)) {
    const ad = `g${g.no}${g.oyun}${g.u}`; let odenen = 0; const surer = !g.iade && !odul.some((o) => o.no === g.no && o.oyun === g.oyun);
    sirala(g.z, 1, ad, () => { odenen = Math.min(GIRIS, Math.max(0, al(g.u))); ekle(g.u, -odenen); if (surer) kilit(g.u, odenen); });
    if (g.iade) sirala(g.iade, 0, ad, () => ekle(g.u, odenen));
  }
  for (const o of odul) sirala(o.z, 0, `t${o.no}${o.oyun}`, () => ekle(o.u, o.n));

  tur = 'iddaa';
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

  tur = 'masa';
  for (const [id, m] of Object.entries(masalar ?? {})) {
    if (!m.katilim || m.tur) continue;
    const ikisi = [m.kurucu, m.katilim.uye];
    sirala(m.katilim.zaman, 1, id, () => {
      masa[id] = Number.isInteger(m.bahis) && m.bahis >= 0 && ikisi.every((u) => al(u) >= m.bahis); if (!masa[id]) return;
      for (const u of ikisi) { ekle(u, -m.bahis); if (!m.sonuc) kilit(u, m.bahis); }
    });
    if (m.sonuc) sirala(Math.max(m.sonuc.zaman, m.katilim.zaman + 1), 0, id, () => { if (!masa[id]) return; if (m.sonuc.kazanan === 'berabere') for (const u of ikisi) ekle(u, m.bahis); else if (ikisi.includes(m.sonuc.kazanan)) ekle(m.sonuc.kazanan, 2 * m.bahis); });
  }

  for (const [id, m] of Object.entries(kmasalar ?? {})) {
    if (!m.basla || m.tur) continue; const kim = oturanlar(m).map((x) => x.u); const top = kim.length * m.bahis;
    sirala(m.basla.z, 1, id, () => {
      masa[id] = kim.length > 1 && Number.isInteger(m.bahis) && m.bahis >= 0 && kim.every((u) => al(u) >= m.bahis); if (!masa[id]) return;
      for (const u of kim) { ekle(u, -m.bahis); if (!m.sonuc) kilit(u, m.bahis); }
    });
    // Dağıtılan coin ortadakine eşit değilse kayıt geçersizdir, herkes kendi coinini geri alır
    if (m.sonuc) sirala(Math.max(m.sonuc.z, m.basla.z + 1), 0, id, () => { if (!masa[id]) return; const p = m.sonuc.pay ?? {}; const d = kim.every((u) => Number.isInteger(p[u] ?? 0) && (p[u] ?? 0) >= 0) && kim.reduce((t, u) => t + (p[u] ?? 0), 0) === top; for (const u of kim) ekle(u, d ? p[u] ?? 0 : m.bahis); });
  }

  // Botlu oyunlar: coin başlarken düşer, sonuç yazılınca kazanılan eklenir; sonucu yazılmayan oyunun coini gider
  tur = 'bot';
  for (const [u, l] of Object.entries(bot ?? {})) {
    const gunde = {};
    for (const [id, k] of Object.entries(l)) {
      let gecerli = false; if (!BOT_BAHIS.includes(k.b) || !Number.isInteger(k.n) || k.n < 2 || k.n > 10) continue;
      sirala(k.z, 1, id, () => { const g = gunNo(k.z); if (al(u) < k.b || (gunde[g] ?? 0) >= BOT_GUNLUK) return; gunde[g] = (gunde[g] ?? 0) + 1; gecerli = true; ekle(u, -k.b); if (!k.s && (simdi ?? 0) - k.z < GUN) kilit(u, k.b); });
      if (k.s && Number.isInteger(k.s.p) && k.s.p > 0 && k.s.p <= k.b * k.n) sirala(Math.max(k.s.z, k.z + 1), 0, id, () => { if (gecerli) ekle(u, k.s.p); });
    }
  }

  for (const [u, l] of Object.entries(kasa ?? {})) {
    const gunde = {};
    for (const [id, k] of Object.entries(l)) {
      const s = kasaSonucu(u, id, k, ucuslar); if (!s) continue; let kayit = null; tur = k.o; kimlik = id;
      sirala(k.z, 1, id, () => {
        const g = gunNo(k.z); if (al(u) < s.bahis || (gunde[g] ?? 0) >= GUNLUK_OYUN) return;
        gunde[g] = (gunde[g] ?? 0) + 1; ekle(u, -s.bahis); kayit = { ...s, o: k.o, z: k.z, bitti: s.bitis !== null }; (kasaKayit[u] ??= {})[id] = kayit;
        if (k.o === 'irtifa' || k.o === 'ucus') {
          kayit.bitti = s.bitis <= (simdi ?? Date.now());
          if (!kayit.bitti) kilit(u, s.bahis);
          return;
        }
        if (!kayit.bitti) kilit(u, s.bahis); else if (k.o !== 'bj') ekle(u, s.odeme);
      });
      if (k.o === 'irtifa' || k.o === 'ucus') {
        sirala(s.bitis, 2, id + 'z', () => { if (kayit?.bitti) ekle(u, s.odeme); });
        continue;
      }
      if (k.o !== 'bj') continue;
      // İkiye katlama: o anda coini yetmiyorsa el kaybedilmiş sayılır
      if (s.el.cift) sirala(s.el.ciftZaman, 1, `${id}d`, () => { if (!kayit) return; if (al(u) < s.bahis) kayit.odeme = 0; else { ekle(u, -s.bahis); kayit.bahis += s.bahis; kayit.odeme *= 2; if (!kayit.bitti) kilit(u, s.bahis); } });
      if (s.bitis !== null) sirala(s.bitis, 2, `${id}z`, () => { if (kayit) ekle(u, kayit.odeme); });
    }
  }

  // Biten her haftanın sonunda (o haftanın bütün olaylarından sonra) en çok net kazanana ödül
  tur = 'odul'; kimlik = null;
  for (let h = ODUL_BASLA; haftaBas(h + 1) <= (simdi ?? 0); h++) sirala(haftaBas(h + 1), -1, `k${h}`, () => {
    const l = haftalik[h] ?? {}; const n = Math.max(0, ...Object.values(l)); if (n <= 0) return;
    const kazananlar = Object.keys(l).filter((u) => l[u] === n).sort();
    for (const u of kazananlar) { ekle(u, KUMARBAZ_ODUL); kupa[u] = (kupa[u] ?? 0) + 1; }
    kumarbaz.push({ hafta: h, kazananlar, n, bas: haftaBas(h), bit: haftaBas(h + 1) });
  });

  kimlik = null; olay.sort((x, y) => x.zaman - y.zaman || x.oncelik - y.oncelik || (x.anahtar < y.anahtar ? -1 : 1)).forEach((o) => { su = o; o.yap(); });
  for (const h of Object.values(kupon)) for (const l of Object.values(h)) l.sort((x, y) => x.zaman - y.zaman);
  return { uye: (u) => ({ bakiye: al(u), oyunda: oyunda[u] ?? 0 }), kupon, masa, kasa: kasaKayit, satir, son: kumarbaz.at(-1) ?? null, kumarbaz, kupa };
}

/** Açtığı ve henüz dolmayan masalara ayırdığı coin. */
/** Rakip beklenen masa bu süreden eskiyse terk edilmiş sayılır, coini kilitlemez. */
export const ACIK_SURE = 3 * 3600_000;
const tazeMi = (z, simdi) => simdi === undefined || typeof z !== 'number' || simdi - z <= ACIK_SURE;
export const ayrilan = (masalar, u, kmasalar, simdi) => Object.values(masalar ?? {}).reduce((t, m) => t + (m.kurucu === u && !m.tur && !m.katilim && !m.iptal && tazeMi(m.olusturma, simdi) ? m.bahis : 0), 0)
  + Object.values(kmasalar ?? {}).reduce((t, m) => t + (!m.tur && !m.basla && !m.iptal && tazeMi(m.z, simdi) && oturanlar(m).some((x) => x.u === u) ? m.bahis : 0), 0);

/** Üyenin uygulamaya en son hangi gün girdiği. kayit: {gunNo: o günün ilk giriş zamanı} */
export function sonGiris(kayit, t) {
  const z = Math.max(0, ...Object.values(kayit ?? {})); if (!z) return 'henüz giriş kaydı yok'; const fark = gunNo(t) - gunNo(z);
  if (fark <= 0) return 'bugün girdi'; if (fark === 1) return 'dün girdi'; return `${fark} gün önce girdi (${new Date(z).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' })})`;
}
