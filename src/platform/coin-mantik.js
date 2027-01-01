import { kapaliMasa, iadeMasa } from './kapali-masa.js';
import { UCUS_TURU, KANAL } from '../oyunlar/ucus/tur.js';
// Garaj — coin defteri (saf). Bakiye hiçbir yerde yazılı durmaz; kayıtlardan (günlük hak, kupon, masa) zaman sırasıyla hesaplanır.
// Böylece kimse bakiyesini elle değiştiremez. Sevap Coin paraya çevrilmez, parayla alınmaz.
import { oturanlar } from '../masa/kmasa-mantik.js';
import { oduller, girisler } from './turnuva-mantik.js';
import { kasaSonucu, GUNLUK_OYUN } from '../masa/kasa-mantik.js';
import { gunNo as gunNo0, seriHesapla, CARK } from './gunluk-mantik.js';
import { kuponSonucu, haftaMaclari, EN_AZ } from './iddaa-mantik.js';
import { katEki, coinKati, ucusEki, ucusSiniri } from './onemli-gun.js';
import { haftaOdulu } from './hafta-mantik.js';
import { yilbasiHediyeleri, HEDIYE_AN } from './yilbasi-mantik.js';

const KASA_KAPANIS = 1797628705395; // Kasa oyunlarının kapanış anı
export const BASLANGIC = 1000;
export const HEDIYE_EN_COK = 10000; // yöneticinin bir seferde verebileceği
const BOT_BAHIS = [10, 25, 50];
const BOT_GUNLUK = 10; // eski coinli bot oyunlarında günlük sınır
/** Bu andan sonra başlayan bot oyunu deftere işlemez: botlara karşı coin ne kazanılır ne kaybedilir. */
export const BOT_COIN_SON = 1798236900000;
const GUN = 24 * 3600_000;
export const gunNo = gunNo0;

/**
 * gunluk: {uye: {gunNo: zaman}}, kuponlar: {h16: {uye: {id: kupon}}}, maclar: hazırlanmış iddaa maçları, masalar: {id: masa}
 * → { uye(id): {bakiye, oyunda}, kupon: {h16: {uye: [sonuçlu kupon]}}, masa: {id: coin geçerli mi}, kasa: {uye: {id: {bahis, odeme, bitti}}} (yalnız geçerliler) }
 */
export function defter({ gunluk, hediye, turnuva, bot, simdi, kuponlar, maclar, masalar, kasa, kmasalar, dokum, ucuslar, turlar, uyeler, borc, lig }) {
  const satir = []; let su = null; // dokum: hareketleri satır satır istenen üye
  const b = {}; const oyunda = {}; const kupon = {}; const masa = {}; const kasaKayit = {}; const olay = []; const ucusEk = {}; const ucusGun = (u, z) => `${u}|${gunNo(z)}`; // üyenin o gün uçuşlardan aldığı ek coin
  const al = (u) => b[u] ?? BASLANGIC; const ekle = (u, n) => { b[u] = al(u) + n; if (u === dokum && n) satir.push({ z: su.zaman, t: su.t, id: su.id, n, b: b[u] }); }; const kilit = (u, n) => { oyunda[u] = (oyunda[u] ?? 0) + n; };
  let tur = ''; let kimlik = null; const sirala = (zaman, oncelik, anahtar, yap) => olay.push({ zaman, oncelik, anahtar, yap, t: tur, id: kimlik ?? anahtar });

  tur = 'gunluk';
  const seri = Object.fromEntries(Object.entries(gunluk ?? {}).map(([u, g]) => [u, seriHesapla(u, g)]));
  for (const [u, s] of Object.entries(seri)) for (const x of s.gunler) sirala(x.z, 0, u + x.gun, () => ekle(u, x.coin));
  tur = 'cark';
  for (const [u, s] of Object.entries(seri)) for (const x of s.gunler) if (x.cark !== null && CARK[x.cark].coin) sirala(x.z, 0, `${u}${x.gun}c`, () => ekle(u, CARK[x.cark].coin));

  // Yöneticinin verdiği coinler: {id: {u: kime, n: kaç, v: veren, z: zaman}}
  for (const [id, h] of Object.entries(hediye ?? {})) if (Number.isInteger(h.n) && h.n > 0 && h.n <= HEDIYE_EN_COK) { tur = ligOdulu(id) ? 'lig' : haftaOdulu(id) ? 'hafta' : 'hediye'; sirala(h.z, 0, id, () => ekle(h.u, h.n)); }
  // Önemli günde oynanan lig maçının ödülü de katlanır; maçın günü sayılır, ödülün yazıldığı an değil
  tur = 'bayram';
  for (const [id, h] of Object.entries(hediye ?? {})) { const z = ligMacAni(id, lig?.sezon); if (z && Number.isInteger(h.n) && h.n > 0 && h.n <= HEDIYE_EN_COK && coinKati(z) > 1) sirala(h.z, 0, id + 'k', () => ekle(h.u, h.n * (coinKati(z) - 1))); }

  // Bir geceye özel tamamlama: o andaki bakiyesi sınırın altında olan sınıra tamamlanır, olmayana ek coin verilir
  tur = 'gece';
  for (const t of TAMAMLAMA) for (const u of Object.keys(uyeler ?? {})) sirala(t.z, 0, `${t.id}-${u}`, () => ekle(u, al(u) < t.sinir ? t.sinir - al(u) : t.ek));

  // Yılbaşı paketleri: yeni yıla girince herkesinki hesabına geçer
  tur = 'yilbasi';
  if ((simdi ?? 0) >= HEDIYE_AN) for (const [u, n] of Object.entries(yilbasiHediyeleri(uyeler, gunluk).pay)) sirala(HEDIYE_AN, 0, `yilbasi-${u}`, () => ekle(u, n));

  // Yanlış verilen hediyenin fazlası geri alınır; bakiye eksiye düşmez, geçmiş oyunlar değişmez
  tur = 'duzeltme';
  for (const t of DUZELTME) if (uyeler?.[t.u]) sirala(t.z, 0, t.id, () => ekle(t.u, -Math.min(t.n, Math.max(0, al(t.u)))));

  // Borç özelliği kapalı (kodu kenar/borc dalında). Kapanmadan onaylanan borçlar bakiyelerde durur: coin verenden alana geçer, toplam değişmez
  tur = 'borc'; const borcHesap = {};
  for (const [id, x] of Object.entries(borc ?? {})) {
    if (!x.ok || x.red || x.a === x.v || !Number.isInteger(x.n) || x.n < 1) continue; const h = borcHesap[id] = { gecerli: false, kalan: x.n, odenen: 0 }; kimlik = id;
    sirala(x.ok, 1, id, () => { if (al(x.v) < x.n) return; h.gecerli = true; ekle(x.v, -x.n); ekle(x.a, x.n); });
    for (const [p, o] of Object.entries(x.o ?? {})) sirala(Math.max(o.z, x.ok + 1), 1, id + p, () => { const n = Math.min(o.n, h.kalan); if (!h.gecerli || (x.sil && x.sil <= o.z) || !Number.isInteger(n) || n < 1 || al(x.a) < n) return; h.kalan -= n; h.odenen += n; ekle(x.a, -n); ekle(x.v, n); });
  }
  kimlik = null;

  // Turnuva: giriş kayıt anında düşer, turnuva kurulamazsa geri gelir, şampiyona toplu ödenir
  tur = 'turnuva';
  const odul = oduller(turnuva, masalar, kmasalar, simdi ?? 0);
  for (const g of girisler(turnuva, simdi ?? 0)) {
    const ad = `g${g.no}${g.oyun}${g.u}`; let odenen = 0; const surer = !g.iade && !odul.some((o) => o.no === g.no && o.oyun === g.oyun);
    sirala(g.z, 1, ad, () => { odenen = Math.min(g.n, Math.max(0, al(g.u))); ekle(g.u, -odenen); if (surer) kilit(g.u, odenen); });
    if (g.iade) sirala(g.iade, 0, ad, () => ekle(g.u, odenen));
  }
  for (const o of odul) sirala(o.z, 0, `t${o.no}${o.oyun}`, () => ekle(o.u, o.n));

  // Garaj Ligi: sezona giriş ve kulüp kasasına eklenen coin. Maç ve sezon ödülleri yönetici hediyesi olarak gelir (yukarıda). Bakiye eksiye düşmez.
  tur = 'lig';
  for (const x of ligCoinleri(lig)) sirala(x.z, 1, x.id, () => ekle(x.u, -Math.min(x.n, Math.max(0, al(x.u)))));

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
  // Önemli günlerde masadan kazanılanın üstüne ek coin gelir (onemli-gun.js); dökümde ayrı satırdır
  const bayram = (id, bas, son, yap) => { if (!katEki(1, bas, son)) return; tur = 'bayram'; kimlik = id; sirala(Math.max(son, bas + 1), 0, id + 'k', () => { if (masa[id]) yap(); }); tur = 'masa'; kimlik = null; };
  for (const [id, m] of Object.entries(masalar ?? {})) {
    if (!m.katilim || m.tur) continue;
    const ikisi = [m.kurucu, m.katilim.uye];
    sirala(m.katilim.zaman, 1, id, () => {
      masa[id] = Number.isInteger(m.bahis) && m.bahis >= 0 && ikisi.every((u) => al(u) >= m.bahis); if (!masa[id]) return;
      for (const u of ikisi) { ekle(u, -m.bahis); if (!m.sonuc) kilit(u, m.bahis); }
    });
    if (m.sonuc) sirala(Math.max(m.sonuc.zaman, m.katilim.zaman + 1), 0, id, () => { if (!masa[id]) return; if (m.sonuc.kazanan === 'berabere') for (const u of ikisi) ekle(u, m.bahis); else if (ikisi.includes(m.sonuc.kazanan)) ekle(m.sonuc.kazanan, 2 * m.bahis); });
    if (m.sonuc && ikisi.includes(m.sonuc.kazanan)) bayram(id, m.katilim.zaman, m.sonuc.zaman, () => ekle(m.sonuc.kazanan, katEki(m.bahis, m.katilim.zaman, m.sonuc.zaman)));
  }

  for (const [id, m] of Object.entries(kmasalar ?? {})) {
    if (!m.basla || m.tur || (!m.sonuc && iadeMasa(m.oyun, m.basla.z))) continue; const kim = oturanlar(m).map((x) => x.u); const top = kim.length * m.bahis; const kar = {};
    sirala(m.basla.z, 1, id, () => {
      masa[id] = kim.length > 1 && Number.isInteger(m.bahis) && m.bahis >= 0 && kim.every((u) => al(u) >= m.bahis); if (!masa[id]) return;
      for (const u of kim) { ekle(u, -m.bahis); if (!m.sonuc) kilit(u, m.bahis); }
    });
    // Dağıtılan coin ortadakine eşit değilse kayıt geçersizdir, herkes kendi coinini geri alır
    if (m.sonuc) sirala(Math.max(m.sonuc.z, m.basla.z + 1), 0, id, () => { if (!masa[id]) return; const p = m.sonuc.pay ?? {}; const d = kim.every((u) => Number.isInteger(p[u] ?? 0) && (p[u] ?? 0) >= 0) && kim.reduce((t, u) => t + (p[u] ?? 0), 0) === top; for (const u of kim) { ekle(u, d ? p[u] ?? 0 : m.bahis); if (d) kar[u] = (p[u] ?? 0) - m.bahis; } });
    if (m.sonuc) bayram(id, m.basla.z, m.sonuc.z, () => { for (const [u, n] of Object.entries(kar)) ekle(u, katEki(n, m.basla.z, m.sonuc.z)); });
  }

  // Botlu oyunlar: coin başlarken düşer, sonuç yazılınca kazanılan eklenir; sonucu yazılmayan oyunun coini gider
  tur = 'bot';
  for (const [u, l] of Object.entries(bot ?? {})) {
    const gunde = {};
    for (const [id, k] of Object.entries(l)) {
      let gecerli = false; if (!(k.z < BOT_COIN_SON) || !BOT_BAHIS.includes(k.b) || !Number.isInteger(k.n) || k.n < 2 || k.n > 10 || (!k.s && iadeMasa(k.o, k.z))) continue;
      sirala(k.z, 1, id, () => { const g = gunNo(k.z); if (al(u) < k.b || (gunde[g] ?? 0) >= BOT_GUNLUK) return; gunde[g] = (gunde[g] ?? 0) + 1; gecerli = true; ekle(u, -k.b); if (!k.s && (simdi ?? 0) - k.z < GUN) kilit(u, k.b); });
      if (k.s && Number.isInteger(k.s.p) && k.s.p > 0 && k.s.p <= k.b * k.n) sirala(Math.max(k.s.z, k.z + 1), 0, id, () => { if (gecerli) ekle(u, k.s.p); });
    }
  }

  for (const [u, l] of Object.entries(kasa ?? {})) {
    const gunde = {};
    for (const [id, k] of Object.entries(l)) {
      const s = kasaSonucu(u, id, k, ucuslar, turlar); if (!s) continue; let kayit = null; tur = k.o; kimlik = id;
      sirala(k.z, 1, id, () => {
        const g = gunNo(k.z); if (al(u) < s.bahis) return;
        if (!KANAL[k.o]) { if ((gunde[g] ?? 0) >= GUNLUK_OYUN) return; gunde[g] = (gunde[g] ?? 0) + 1; } // ortak uçuşlarda günlük sınır yok
        ekle(u, -s.bahis); kayit = { ...s, o: k.o, z: k.z, bitti: s.bitis !== null }; (kasaKayit[u] ??= {})[id] = kayit;
        if (UCUS_TURU.has(k.o)) {
          kayit.bitti = s.bitis <= (simdi ?? Date.now());
          if (!kayit.bitti) kilit(u, s.bahis);
          return;
        }
        if (!kayit.bitti) kilit(u, s.bahis); else if (k.o !== 'bj') ekle(u, s.odeme);
      });
      if (UCUS_TURU.has(k.o)) {
        sirala(s.bitis, 2, id + 'z', () => { if (kayit?.bitti) ekle(u, s.odeme); });
        tur = 'bayram';
        if (ucusEki(s.odeme - s.bahis, s.bitis, 0)) sirala(s.bitis, 2, id + 'zk', () => { if (!kayit?.bitti) return; const g = ucusGun(u, s.bitis); const n = ucusEki(s.odeme - s.bahis, s.bitis, ucusEk[g] ?? 0, ucusSiniri(uyeler?.[u])); ucusEk[g] = (ucusEk[g] ?? 0) + n; kayit.ek = n; ekle(u, n); });
        continue;
      }
      if (k.o !== 'bj') continue;
      // İkiye katlama: o anda coini yetmiyorsa el kaybedilmiş sayılır
      if (s.el.cift) sirala(s.el.ciftZaman, 1, `${id}d`, () => { if (!kayit) return; if (al(u) < s.bahis) kayit.odeme = 0; else { ekle(u, -s.bahis); kayit.bahis += s.bahis; kayit.odeme *= 2; if (!kayit.bitti) kilit(u, s.bahis); } });
      // Kapanışta bitmemiş elin yalnızca geçerli girişini iade et.
      if (s.bitis === null) sirala(Math.max(KASA_KAPANIS, k.z + 1, (s.el.ciftZaman ?? 0) + 1), 2, id + 'iade', () => {
        if (!kayit || (simdi ?? 0) < KASA_KAPANIS) return;
        kayit.bitti = true;
        kayit.odeme = kayit.bahis;
        kilit(u, -kayit.bahis);
        ekle(u, kayit.bahis);
      });
      if (s.bitis !== null) sirala(s.bitis, 2, `${id}z`, () => { if (kayit) ekle(u, kayit.odeme); });
    }
  }

  kimlik = null; olay.sort((x, y) => x.zaman - y.zaman || x.oncelik - y.oncelik || (x.anahtar < y.anahtar ? -1 : 1)).forEach((o) => { su = o; o.yap(); });
  for (const h of Object.values(kupon)) for (const l of Object.values(h)) l.sort((x, y) => x.zaman - y.zaman);
  let kasaNet = 0; for (const l of Object.values(kasaKayit)) for (const x of Object.values(l)) if (x.bitti) kasaNet += x.bahis - x.odeme; // kaybedilenler eksi ödenenler
  return { seri, borc: borcHesap, kasaNet, uye: (u) => ({ bakiye: al(u), oyunda: oyunda[u] ?? 0 }), kupon, masa, kasa: kasaKayit, satir, ucusEk: (u, z) => ucusEk[ucusGun(u, z)] ?? 0 };
}

/** Hediye kaydı Garaj Ligi ödülü mü? 'mac': maç ödülü, 'lig': sezon sonu ödülü, değilse null. */
export const ligOdulu = (id) => /^(mac|lig)\d+-/.exec(id)?.[1] ?? null;
const LIG_GUN = 47;
/** Lig maç ödülü kaydının ait olduğu maçın saati; maç ödülü değilse ya da sezon bilinmiyorsa null. */
function ligMacAni(id, sezon) { const m = /^mac(\d+)-(\d+)-/.exec(id); const gun = m && sezon?.[m[1]]?.gun; return gun?.g0 ? gun[`g${m[2]}`]?.k ?? gun.g0.k + m[2] * 86400_000 : null; }
/** Son sezon ve o âna kadar oynanan gün sayısı. */
export function ligGunu(sezonlar, an) {
  const no = Math.max(0, ...Object.keys(sezonlar ?? {}).filter((x) => sezonlar[x]).map(Number)); if (!no) return { no, n: 0 }; const { gun } = sezonlar[no];
  let n = 0; while (n < LIG_GUN && (gun[`g${n}`]?.k ?? gun.g0.k + n * 86400_000) <= an) n++; return { no, n };
}
export const LIG_GIRIS = 500; const LIG_EK = 5000; const LIG_DONEM = [[0, 12], [23, 28]]; // transfer dönemlerinin günleri; ilk sezonda 4. gün kapalıydı
/** Garaj Ligi'nde taraftar, prim ve stat fiyatları; src/oyunlar/lig/tribun.js'teki HARCA ile aynı olmalı. */
export const LIG_HARCA = { yemek: [300], bilet: [250, 500], ates: [600], prim: [500, 1000, 2000], stat: [2000, 3000, 5000, 8000, 12000], kprim: [1000, 5000, 10000], saha: [1000, 5000, 10000], stad: [10000, 20000, 50000], stadb: [10000, 20000, 50000], hkal: [3000], hstp: [3000], hbek: [3000], hort: [3000], hfor: [3000], ...Object.fromEntries(['a', 'b', 'c', 'd'].flatMap((h) => [[`tg${h}`, [10000, 15000, 25000, 40000]], [`pk${h}`, [5000]]])) };
/** Fiyatı kulübe göre değişenlerin taban fiyatları; gerçek fiyat bunun 0,4–4 katıdır ve 50'nin katıdır. Kulübün kendi fiyatını oyun denetler. */
export const LIG_ORANLI = { oates: [600], oprim: [1000, 5000, 10000], okal: [3000], ostp: [3000], obek: [3000], oort: [3000], ofor: [3000], rehab: [10000, 12500, 15000], birey: [10000], bireyb: [10000] };
/** Katı 1'in altına inmeyenler. */
const LIG_TAM = new Set(['rehab', 'birey', 'bireyb']);
const oranliMi = (t, n) => Number.isInteger(n) && n % 50 === 0 && n >= LIG_ORANLI[t][0] * (LIG_TAM.has(t) ? 1 : 0.4) && n <= LIG_ORANLI[t].at(-1) * 4; const LIG_BIR = new Set(['okal', 'ostp', 'obek', 'oort', 'ofor']);
/** Basamak basamak alınanlar; hocalar tek basamaktır, sezonda bir kez sayılır. */
const LIG_BASAMAK = new Set(['stat', 'saha', 'stad', 'stadb', 'hkal', 'hstp', 'hbek', 'hort', 'hfor', 'tga', 'tgb', 'tgc', 'tgd']);
const basamakAdi = (t) => (t === 'stadb' ? 'stad' : t); // 2 Ocak 2027'nin ikinci stadyum basamağı aynı sıradan sayılır
/** Üyenin bir sezondaki harcamaları: {'g3-prim': {n, z}} → [{id, z, n}]. Fiyatı listede olmayan sayılmaz, basamaklar sırayla sayılır. */
function harcananlar(kayit) {
  const say = {}; return Object.entries(kayit ?? {}).map(([id, x]) => ({ id, g: /^g(\d+)-([a-z]+)$/.exec(id), ...x })).filter((x) => x.g && (Object.hasOwn(LIG_HARCA, x.g[2]) || Object.hasOwn(LIG_ORANLI, x.g[2]))).sort((a, b) => a.g[1] - b.g[1] || a.z - b.z).filter((x) => (Object.hasOwn(LIG_ORANLI, x.g[2]) ? oranliMi(x.g[2], x.n) && !(LIG_BIR.has(x.g[2]) && say[x.g[2]]) && (say[x.g[2]] = 1) : LIG_BASAMAK.has(x.g[2]) ? LIG_HARCA[x.g[2]][say[basamakAdi(x.g[2])] ?? 0] === x.n && (say[basamakAdi(x.g[2])] = (say[basamakAdi(x.g[2])] ?? 0) + 1) : LIG_HARCA[x.g[2]].includes(x.n)));
}
/** lig: {katilim: {no: {üye: z}}, harca: {no: {üye: {'g3-prim': {n, z}}}}, coin: {no: {üye: {id: {g: 'g3', n, z}}}}} → düşülecek coinler; dönem başına en çok 5.000. */
export function ligCoinleri(lig) {
  const l = []; for (const [no, k] of Object.entries(lig?.katilim ?? {})) for (const [u, z] of Object.entries(k ?? {})) {
    if (Number(no) !== 1) l.push({ id: `lg${no}${u}`, u, z, n: LIG_GIRIS }); /* ilk sezon ücretsiz */ const top = [0, 0];
    for (const [id, x] of Object.entries(lig.coin?.[no]?.[u] ?? {}).sort((a, b) => a[1].z - b[1].z || (a[0] < b[0] ? -1 : 1))) { const g = Number(String(x.g).slice(1)); const d = LIG_DONEM.findIndex(([a, b]) => g >= a && g <= b); const n = d < 0 || (Number(no) === 1 && g === 4) || !Number.isInteger(x.n) || x.n < 1 ? 0 : Math.min(x.n, LIG_EK - top[d]); if (n > 0) { top[d] += n; l.push({ id, u, z: x.z, n }); } }
    for (const x of harcananlar(lig.harca?.[no]?.[u])) l.push({ id: `${u}-${x.id}`, u, z: x.z, n: x.n });
  }
  return l;
}
/** Açtığı ve henüz dolmayan masalara ayırdığı coin. */
/** Rakip beklenen masa bu süreden eskiyse terk edilmiş sayılır, coini kilitlemez. */
export const ACIK_SURE = 3 * 3600_000;
const tazeMi = (z, simdi) => simdi === undefined || typeof z !== 'number' || simdi - z <= ACIK_SURE;
export const ayrilan = (masalar, u, kmasalar, simdi) => Object.values(masalar ?? {}).reduce((t, m) => t + (m.kurucu === u && !m.tur && !m.katilim && !m.iptal && tazeMi(m.olusturma, simdi) ? m.bahis : 0), 0)
  + Object.values(kmasalar ?? {}).reduce((t, m) => t + (!kapaliMasa(m.oyun) && !m.tur && !m.basla && !m.iptal && tazeMi(m.z, simdi) && oturanlar(m).some((x) => x.u === u) ? m.bahis : 0), 0);

/** Üyenin uygulamaya en son hangi gün girdiği. kayit: {gunNo: o günün ilk giriş zamanı} */
export function sonGiris(kayit, t) {
  const z = Math.max(0, ...Object.values(kayit ?? {})); if (!z) return 'henüz giriş kaydı yok'; const fark = gunNo(t) - gunNo(z);
  if (fark <= 0) return 'bugün girdi'; if (fark === 1) return 'dün girdi'; return `${fark} gün önce girdi (${new Date(z).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' })})`;
}

const TAMAMLAMA = [{ id: 'gece1', sinir: 3000, ek: 1200, z: 1798053675515 }]; // 23 Aralık 2026
const DUZELTME = [{ id: 'duzelt1', u: 'u03', n: 3500, z: 1798054320817 }]; // kisi1 5000 yerine 1500
/** Herkese birden verilen coinler. Yönetici hediyesi gibi deftere girer; yeni toplu hediye için satır eklenir, eski satır silinmez. */
const TOPLU_HEDIYE = [
  { id: 'toplu1', n: 1000, z: 1797629195162 }, // 19 Aralık 2026
  { id: 'toplu2', n: 2000, z: 1798052552949 }, // 23 Aralık 2026, Gece Postası açılışı
  { id: 'kisi1', n: 5000, z: 1798053899648, u: 'u03' }, // yalnız bu üyeye
];
export function topluHediye(uyeler) {
  const l = Object.entries(uyeler ?? {}); const v = l.find(([, u]) => u.yonetici)?.[0] ?? null;
  return Object.fromEntries(TOPLU_HEDIYE.flatMap((t) => l.filter(([u]) => !t.u || t.u === u).map(([u]) => [`${t.id}-${u}`, { u, n: t.n, v, z: t.z }])));
}
