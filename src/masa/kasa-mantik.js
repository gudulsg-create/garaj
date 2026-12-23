// Garaj — kasaya karşı oyunlar (saf): slot, rulet, blackjack.
// Sonuç, kaydın sunucu zamanından türetilir: bahis yazıldıktan sonra belli olur, önceden bilinemez, sonradan değiştirilemez.
import { HEDEFLER, ucusHesabi, ortakHesap, turZamani, turId, GIRIS_MS } from '../oyunlar/irtifa/oyun.js';
import { girisHesap, KANAL } from '../oyunlar/ucus/tur.js';
import { karma } from './ortak.js';

export const KASA_ADI = { slot: 'Slot', rulet: 'Rulet', bj: 'Blackjack', irtifa: 'Yüksek İrtifa', ucus: 'Ortak uçuş', yi: 'Yüksek İrtifa', gp: 'Gece Postası' };
export const GUNLUK_OYUN = 250; // kişi başına günde en çok kasa oyunu
export const KASA_BAHIS = [10, 50, 100, 250, 500];
/** Bağımsız çekilişler: karma iki kez karıştırılır, 32 bitlik tam karışım yapılır. */
function sans(u, id, n, z, i) {
  let x = Math.imul((karma(`${i}#${u}|${id}|${n}|${z}`) >>> 0) ^ Math.imul(i + 1, 0x9e3779b9), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d); x = Math.imul(x ^ (x >>> 15), 0x846ca68b); return (x ^ (x >>> 16)) >>> 0;
}

// ---------- Slot ----------
export const SEMBOLLER = [['lastik', 6, 5], ['anahtar', 5, 8], ['buji', 4, 14], ['direksiyon', 3, 35], ['kupa', 2, 100]]; // ad, ağırlık (toplam 20), üçlü ödemesi
export const IKILI = { lastik: 1, kupa: 5 }; // tam iki tane gelince
const MAKARA = SEMBOLLER.flatMap(([ad, n]) => Array(n).fill(ad));
export function slotKat(m) {
  if (m[0] === m[1] && m[1] === m[2]) return SEMBOLLER.find(([a]) => a === m[0])[2];
  for (const [ad, kat] of Object.entries(IKILI)) if (m.filter((x) => x === ad).length === 2) return kat;
  return 0;
}
export const slotCek = (u, id, z) => [0, 1, 2].map((i) => MAKARA[sans(u, id, 0, z, i) % MAKARA.length]);

// ---------- Rulet ----------
export const CARK = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
export const KIRMIZI = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const RULET_ADI = { kir: 'Kırmızı', siy: 'Siyah', tek: 'Tek', cif: 'Çift', alt: '1–18', ust: '19–36', d1: '1–12', d2: '13–24', d3: '25–36' };
/** Seçim tutarsa bahsin kaç katı ödenir (bahis dahil), tutmazsa 0; tanınmayan seçim null. */
export function ruletKat(secim, n) {
  if (/^n([0-9]|[12][0-9]|3[0-6])$/.test(secim)) return Number(secim.slice(1)) === n ? 36 : 0;
  const t = { kir: KIRMIZI.has(n), siy: n > 0 && !KIRMIZI.has(n), tek: n % 2 === 1, cif: n > 0 && n % 2 === 0, alt: n >= 1 && n <= 18, ust: n >= 19, d1: n >= 1 && n <= 12, d2: n >= 13 && n <= 24, d3: n >= 25 }[secim];
  return t === undefined ? null : t ? (secim[0] === 'd' ? 3 : 2) : 0;
}
export const ruletCevir = (u, id, z) => sans(u, id, 0, z, 0) % 37;

// ---------- Blackjack (sonsuz deste; kasa 17'de durur, ikinci kartını sen durunca çeker) ----------
export const kartAdi = (k) => ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][k % 13];
export const kartRenk = (k) => Math.floor(k / 13); // 0 maça, 1 kupa, 2 karo, 3 sinek
export function elDegeri(el) {
  let t = el.reduce((a, k) => a + Math.min(10, (k % 13) + 1), 0); const as = el.some((k) => k % 13 === 0);
  if (as && t <= 11) t += 10;
  return t;
}
const puan = (k) => Math.min(10, (k % 13) + 1);
/** Eldeki ilk iki kart aynı değerdeyse el ikiye ayrılabilir (10, J, Q, K aynı sayılır). */
export const ayrilir = (el) => el.length === 2 && puan(el[0]) === puan(el[1]);

/**
 * Ayrılmış el (h.a): her kart bir elin ilki olur, ikisine de birer kart gelir; eller sırayla oynanır.
 * As ayrılınca her ele yalnız bir kart gelir. Ayrılan elde 21 blackjack sayılmaz, katlama yoktur.
 * İkinci elin bahsi katlamadaki gibi ayrıca alınır; kat iki elin ortalamasıdır.
 */
function ayriOyna(s, kart, kayit) {
  const za = kayit.h.a.z; const [x, y] = s.ben; s.ayri = true; s.cift = true; s.ciftZaman = za; s.son = za; s.eller = [[x, kart(99, za, 0)], [y, kart(99, za, 1)]]; s.katlar = [null, null];
  const bitti = [x % 13 === 0, x % 13 === 0]; const durum = () => { s.eller.forEach((e, i) => { if (elDegeri(e) >= 21) bitti[i] = true; }); s.aktif = bitti.indexOf(false); }; durum(); let sonN = 99; let i = 2;
  for (let n = 0; kayit.h[n] && s.aktif >= 0; n++) {
    const h = kayit.h[n]; s.n = n + 1; if (h.z < za || h.k === 'd') continue; s.son = h.z; sonN = n + 1; i = 1;
    if (h.k === 'k') bitti[s.aktif] = true; else s.eller[s.aktif].push(kart(n + 1, h.z, 0)); durum();
  }
  s.ben = s.eller[Math.max(0, s.aktif)]; if (s.aktif >= 0) return s;
  const v = s.eller.map(elDegeri); if (v.some((t) => t <= 21)) while (elDegeri(s.kasa) < 17) s.kasa.push(kart(sonN, s.son, i++));
  const b = elDegeri(s.kasa); s.katlar = v.map((t) => (t > 21 ? 0 : b > 21 || t > b ? 2 : t === b ? 1 : 0)); s.kat = (s.katlar[0] + s.katlar[1]) / 2; s.bitti = true; s.neden = 'ayri'; return s;
}

/** hamleler: {0:{k:'c'|'k'|'d', z}} c: kart çek, k: kal, d: ikiye katla. Ayırma ilk hamleden önce "a" anahtarıyla yazılır. */
export function bjOynat(u, id, kayit) {
  const kart = (n, z, i) => sans(u, id, n, z, i) % 52; const z0 = kayit.z;
  const s = { ben: [kart(0, z0, 0), kart(0, z0, 1)], kasa: [kart(0, z0, 2)], bitti: false, kat: 0, cift: false, ciftZaman: 0, n: 0, son: z0, neden: '' };
  const bitir = (kat, neden) => { s.bitti = true; s.kat = kat; s.neden = neden; };
  const kasaOyna = (n, z, i) => { while (elDegeri(s.kasa) < 17) s.kasa.push(kart(n, z, i++)); const a = elDegeri(s.ben); const b = elDegeri(s.kasa); if (b > 21) bitir(2, 'kasapatladi'); else bitir(a > b ? 2 : a === b ? 1 : 0, a > b ? 'kazandin' : a === b ? 'berabere' : 'kasa'); };
  if (elDegeri(s.ben) === 21) { s.kasa.push(kart(0, z0, 3)); if (elDegeri(s.kasa) === 21) bitir(1, 'berabere'); else bitir(2.5, 'blackjack'); }
  if (!s.bitti && kayit.h?.a && ayrilir(s.ben) && !(kayit.h[0]?.z < kayit.h.a.z)) return ayriOyna(s, kart, kayit);
  for (let n = 0; kayit.h?.[n] && !s.bitti; n++) {
    const h = kayit.h[n]; s.n = n + 1; s.son = h.z;
    if (h.k === 'k') { kasaOyna(n + 1, h.z, 0); break; }
    if (h.k === 'd' && n > 0) continue; // katlama yalnız ilk iki kartta
    if (h.k === 'd') { s.cift = true; s.ciftZaman = h.z; }
    s.ben.push(kart(n + 1, h.z, 0)); const t = elDegeri(s.ben);
    if (t > 21) bitir(0, 'patladin'); else if (t === 21 || h.k === 'd') kasaOyna(n + 1, h.z, 1);
  }
  return s;
}

/** Uçuş turunun kalkış damgasından gelen ortak şansı: [0, 1) */
export const turSansi = (id, damga) => sans('ortak', id, 'tur', damga, 0) / 4294967296;

/** Kaydın coin karşılığı: bahis, ödeme, bitiş zamanı. Bozuk kayıtta null. */
export function kasaSonucu(u, id, k, ucuslar = {}, turlar = {}) {
  if (KANAL[k.o]) return girisHesap(id, k, turlar[k.t], turSansi);
  const tam = (x) => Number.isInteger(x) && x >= 10 && x <= 500;
  if (k.o === 'ucus') {
    if (!KASA_BAHIS.includes(k.b) || !HEDEFLER.includes(k.hedef) || !Number.isSafeInteger(k.z)) return null;
    if (k.tur !== turZamani(k.z) || id !== turId(k.tur) || k.z >= k.tur + GIRIS_MS) return null;
    return ortakHesap(k, ucuslar[id], z => sans('ortak', id, 'ucus', z, 0) / 4294967296);
  }
  if (k.o === 'irtifa') {
    if (!KASA_BAHIS.includes(k.b) || !HEDEFLER.includes(k.hedef) || !Number.isSafeInteger(k.z)) return null;
    return ucusHesabi(k, sans(u, id, 'irtifa', k.z, 0) / 4294967296);
  }
  if (k.o === 'slot') { if (!tam(k.b)) return null; const m = slotCek(u, id, k.z); return { bahis: k.b, odeme: k.b * slotKat(m), bitis: k.z, makara: m }; }
  if (k.o === 'rulet') {
    const l = Object.entries(k.s ?? {}); if (!l.length) return null; const n = ruletCevir(u, id, k.z); let bahis = 0; let odeme = 0;
    for (const [s, b] of l) { const kat = ruletKat(s, n); if (kat === null || !tam(b)) return null; bahis += b; odeme += b * kat; }
    return { bahis, odeme, bitis: k.z, sayi: n };
  }
  if (k.o === 'bj') { if (!tam(k.b)) return null; const s = bjOynat(u, id, k); return { bahis: k.b, odeme: Math.floor(k.b * s.kat), bitis: s.bitti ? s.son : null, el: s }; }
  return null;
}
