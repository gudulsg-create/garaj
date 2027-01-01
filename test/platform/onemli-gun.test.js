import test from 'node:test';
import assert from 'node:assert/strict';
import { coinKati, katEki, ucusEki, UCUS_SINIR, ucusSiniri, iyelik, onemliGunler, odaSusu, gunYazisi, katHaberi } from '../../src/platform/onemli-gun.js';
import { defter } from '../../src/platform/coin-mantik.js';
import { tvKartlari, kartYazisi, kartEylemi } from '../../src/platform/tv-mantik.js';
import { turAdi, girisAdi, turHesap } from '../../src/oyunlar/ucus/tur.js';
import { turSansi } from '../../src/masa/kasa-mantik.js';
import * as T from '../../src/platform/turnuva-mantik.js';

const an = (s) => Date.parse(`${s}+03:00`); const Y = an('2026-12-30T20:00:00'); const DK = 60_000; const U = { u13: { ad: 'Cem Su' }, a: { ad: 'Ada Ay' }, b: { ad: 'Bora Tan' }, c: { ad: 'Can Er' } };
const masa = (z, kazanan, sure = 5 * DK, ek = {}) => ({ oyun: 'tavla', kurucu: 'a', bahis: 100, sure: 600, katilim: { uye: 'b', zaman: z - sure }, sonuc: { kazanan, zaman: z }, ...ek });
const bak = (d, ...u) => { const D = defter({ simdi: an('2027-01-10T00:00:00'), ...d }); return u.map((x) => D.uye(x).bakiye); };

test('coin 29 Aralık’ta iki kat, 31 Aralık 00.00 ile 3 Ocak 23.59 arasında üç kattır', () => {
  assert.deepEqual(['2026-12-28T23:59:59', '2026-12-29T00:00:00', '2026-12-30T23:59:59', '2026-12-31T00:00:00', '2027-01-03T23:59:59', '2027-01-04T00:00:00', '2027-03-15T12:00:00'].map((s) => coinKati(an(s))), [1, 2, 2, 3, 3, 1, 1]);
  assert.deepEqual([katEki(100, Y - DK, Y), katEki(100, Y - DK + 1, Y), katEki(-100, Y - DK, Y)], [100, 0, 0]); assert.equal(katEki(100, Y + 86400_000 - DK, Y + 86400_000), 200, 'üç katta iki pay daha eklenir'); assert.match(katHaberi(Y + 86400_000), /üç katına/);
  assert.match(gunYazisi(onemliGunler(an('2027-01-01T10:00:00'), {})[0]).alt, /üç kat/); assert.equal(onemliGunler(Y, {})[0].kat, 2);
});
test('iki kişilik masada kazananın kazancı ikiye katlanır, kaybeden yalnız koyduğunu verir', () => {
  assert.deepEqual(bak({ masalar: { x: masa(Y, 'a') } }, 'a', 'b'), [1200, 900]); assert.deepEqual(bak({ masalar: { x: masa(Y, 'berabere') } }, 'a', 'b'), [1000, 1000]);
  assert.deepEqual(bak({ masalar: { x: masa(an('2027-01-04T00:00:01'), 'a') } }, 'a', 'b'), [1100, 900], 'gün bitince eski düzen'); assert.deepEqual(bak({ masalar: { x: masa(Y, 'a', 30_000) } }, 'a', 'b'), [1100, 900], 'bir dakikadan kısa oyun katlanmaz');
  assert.deepEqual(bak({ masalar: { x: masa(Y, 'a', 5 * DK, { bahis: 5000 }) } }, 'a', 'b'), [1000, 1000], 'coini yetmeyen masa ek coin de vermez');
});
test('kalabalık masada ortadan kârlı kalkanların kârı katlanır', () => {
  const k = (pay) => ({ oyun: 'batak', bahis: 100, kurucu: 'a', z: Y - 9 * DK, oyuncu: { 0: { u: 'a', z: 1 }, 1: { u: 'b', z: 2 }, 2: { u: 'c', z: 3 } }, basla: { z: Y - 5 * DK }, sonuc: { z: Y, pay } });
  assert.deepEqual(bak({ kmasalar: { x: k({ a: 300 }) } }, 'a', 'b', 'c'), [1400, 900, 900]); assert.deepEqual(bak({ kmasalar: { x: k({ a: 150, b: 100, c: 50 }) } }, 'a', 'b', 'c'), [1100, 1000, 950]); assert.deepEqual(bak({ kmasalar: { x: k({ a: 999 }) } }, 'a', 'b', 'c'), [1000, 1000, 1000], 'geçersiz dağıtım');
});
test('lig maç ödülü maçın oynandığı güne göre katlanır, ödemenin yazıldığı saate göre değil', () => {
  const lig = { sezon: { 1: { gun: { g0: { k: an('2026-12-28T20:30:00') } } } } }; const h = (gun, z, n = 3000) => ({ hediye: { [`mac1-${gun}-a`]: { u: 'a', n, v: 'b', z } }, lig });
  assert.deepEqual(bak(h(0, an('2026-12-29T09:00:00')), 'a'), [4000], '28 Aralık maçı ertesi gün ödense de tek kat'); assert.deepEqual(bak(h(1, an('2027-01-05T09:00:00')), 'a'), [7000], '29 Aralık maçı geç ödense de iki kat');
  assert.deepEqual(bak({ hediye: { dogum: { u: 'a', n: 500, v: 'b', z: Y } }, lig }, 'a'), [1500], 'yöneticinin verdiği coin katlanmaz');
});
test('ek coin dökümde ayrı kaynaktır', () => { const D = defter({ simdi: Y + DK, dokum: 'a', masalar: { x: masa(Y, 'a') } }); assert.deepEqual(D.satir.map((x) => [x.t, x.n]), [['masa', -100], ['masa', 200], ['bayram', 100]]); });
test('o günlerin turnuva ödülü de katlanır', () => { const no = [...Array(20)].map((_, i) => 101 + i); for (const n of no) assert.equal(T.odul(n, T.oyunlari(n)[0], {}), 2500 * coinKati(T.baslama(n)), String(n)); assert.deepEqual([5000, 7500].map((o) => no.filter((n) => T.odul(n, 'x', {}) === o).length), [2, 4]); });
test('günler yakından uzağa sıralanır, biten gün ve üye olmayanın günü gösterilmez', () => {
  assert.deepEqual(onemliGunler(an('2026-12-27T12:00:00'), U).map((g) => [g.id, g.sus, g.geldi]), [['yilbasi', false, false], ['dugun', false, false]]); assert.deepEqual(onemliGunler(an('2027-01-01T00:00:00'), {}).map((g) => [g.id, g.sus, g.geldi]), [['yilbasi', true, true]]);
  assert.deepEqual(onemliGunler(an('2027-01-04T00:00:00'), U).map((g) => g.id), ['dugun']); assert.deepEqual(onemliGunler(an('2027-03-16T00:00:00'), U), []);
  assert.deepEqual([an('2026-12-28T12:00:00'), Y, an('2027-02-01T00:00:00'), an('2027-03-10T00:00:00')].map((z) => odaSusu(z, U)), [null, 'yilbasi', null, 'dugun']);
});
test('adın iyelik eki ses uyumuna uyar', () => assert.deepEqual(['Ada', 'Cem', 'Oğuz', 'Gül', 'Ali', 'Barış'].map(iyelik), ['Ada’nın', 'Cem’in', 'Oğuz’un', 'Gül’ün', 'Ali’nin', 'Barış’ın']));
test('soyadı kısaltılmış adda ek yalnız ada gelir', () => assert.equal(gunYazisi({ id: 'dugun' }, 'Cem S.').etiket, 'Cem’in düğünü'));
test('sayaç kartı televizyonda başta durur; ikinci gün ve lig arada kalır', () => {
  const ad = (u) => U[u].ad.split(' ')[0]; const l = tvKartlari({ uyeler: U, simdi: an('2026-12-27T12:00:00'), gunler: onemliGunler(an('2026-12-27T12:00:00'), U), masalar: { x: masa(Y - 9e8, 'a'), y: masa(Y - 6e8, 'b') } }).slice(); assert.deepEqual(l.map((k) => k.id.split('-')[0]), ['g', 'm', 'g', 'm']); assert.deepEqual([l[0].gun, l[2].gun, l[2].kim], ['yilbasi', 'dugun', ['u13']]);
  const y = kartYazisi(l[0], ad); assert.match(y.alt, /iki kat coin/); assert.equal(kartYazisi(l[2], ad).etiket, 'Cem’in düğünü'); assert.deepEqual(kartEylemi(l[0], 'a').href, '#oyunlar'); assert.equal(kartEylemi(l[2], 'a').href, '#sohbet'); assert.match(gunYazisi({ id: 'yilbasi', geldi: true }).baslik, /Mutlu yıllar/);
});
const BAS = an('2027-01-01T22:49:00'); const F = BAS + 1000; const SON = an('2027-01-02T00:00:00'); // uçuşlar yalnız 1 Ocak gecesi, yayından 23.59'a kadar katlanır
/** Kaybolmadan önce alınan bir uçuş: hedef 2 kat, giriş b coin. bas: turun açıldığı an; kalkış damgası, uçağın 2 katı geçtiği ilk an seçilir. */
const ucus = (o, n, bas, b = 1000) => { const t = turAdi(o, n); let k = bas + 6000; while (turHesap(t, { n, a: bas, k }, turSansi).son <= 200) k++; return { t, tur: { n, a: bas, k }, g: { o, t, b, hedef: 200, z: bas + 1 } }; };
const ucuslar = (l) => { const turlar = {}; const kasa = {}; for (const x of l) { turlar[x.t] = x.tur; kasa[girisAdi(x.t, 1)] = x.g; } return { turlar, kasa: { a: kasa }, hediye: { h: { u: 'a', n: 9000, v: 'b', z: 1 } } }; };
test('Gece Postası ve Yüksek İrtifa: kâr üçe katlanır, ek kazanç iki oyunda birlikte günde en çok 25.000 coindir', () => {
  assert.equal(UCUS_SINIR, 25000); assert.deepEqual([ucusEki(100, F, 0), ucusEki(-100, F, 0), ucusEki(100, BAS - 1, 0), ucusEki(100, SON, 0), ucusEki(20000, F, 0), ucusEki(100, F, 24900), ucusEki(100, F, 25000)], [200, 0, 0, 0, 25000, 100, 0]);
  for (const o of ['gp', 'yi']) { const D = defter({ simdi: an('2027-01-10T00:00:00'), dokum: 'a', ...ucuslar([ucus(o, 1, F)]) }); assert.equal(D.uye('a').bakiye, 13000); assert.deepEqual(D.satir.slice(-3).map((x) => [x.t, x.n]), [[o, -1000], [o, 2000], ['bayram', 2000]]); assert.equal(Object.values(D.kasa.a)[0].ek, 2000); assert.equal(D.ucusEk('a', F), 2000); }
  const l = Array.from({ length: 15 }, (_, i) => ucus(i % 2 ? 'gp' : 'yi', i + 1, F + i * DK / 2)); const D = defter({ simdi: an('2027-01-10T00:00:00'), ...ucuslar(l) }); assert.equal(D.uye('a').bakiye, 10000 + 15000 + 25000); assert.equal(D.ucusEk('a', F), 25000); assert.equal(D.ucusEk('a', F + 864e5), 0);
  const iki = defter({ simdi: an('2027-01-10T00:00:00'), ...ucuslar([...l, ucus('gp', 40, an('2027-01-02T00:10:00'))]) }); assert.equal(iki.uye('a').bakiye, 50000 + 1000, 'gece yarısından sonra uçuş katlanmaz');
});
test('kaçırılan ve iade edilen uçuşta ek coin yok, uçuş bitmeden ek verilmez', () => {
  const x = ucus('gp', 1, F); const son = turHesap(x.t, x.tur, turSansi); const once = defter({ simdi: F + 7000, ...ucuslar([x]) }); assert.equal(once.uye('a').bakiye, 9000); assert.equal(once.ucusEk('a', F), 0); assert.ok(son.son > 200);
  const iade = { ...x, tur: { n: 1, a: F } }; assert.equal(defter({ simdi: F + DK, ...ucuslar([iade]) }).uye('a').bakiye, 10000); const kacti = { ...x, g: { ...x.g, hedef: 0 } }; assert.equal(defter({ simdi: F + 10 * DK, ...ucuslar([kacti]) }).uye('a').bakiye, son.son > 5000 ? 10000 + 49000 + 25000 : 9000);
});
test('başlamadan önceki uçuşlar ve bakiyeler değişmez', () => { const D = defter({ simdi: an('2027-01-10T00:00:00'), ...ucuslar([ucus('gp', 1, an('2027-01-01T21:50:00'))]) }); assert.equal(D.uye('a').bakiye, 11000); assert.equal(D.ucusEk('a', an('2027-01-01T21:50:00')), 0); });
test('kat haberi uçuşları ve sınırı yalnız sürerken anlatır', () => { assert.doesNotMatch(katHaberi(BAS - 1), /Gece Postası/); assert.match(katHaberi(F), /Gece Postası ve Yüksek İrtifa.*25\.000/); assert.doesNotMatch(katHaberi(SON), /Gece Postası/); assert.match(katHaberi(SON), /üç katına/); });
test('yöneticide uçuş ek kazancının sınırı yoktur, öteki üyelerde vardır', () => {
  const l = Array.from({ length: 15 }, (_, i) => ucus('gp', i + 1, F + i * DK / 2)); const d = { simdi: an('2027-01-10T00:00:00'), ...ucuslar(l) };
  const y = defter({ ...d, uyeler: { a: { ad: 'Ada Ay', yonetici: true } } }); const o = defter({ ...d, uyeler: { a: { ad: 'Ada Ay' } } }); assert.deepEqual([y.ucusEk('a', F), o.ucusEk('a', F)], [30000, 25000]);
  assert.equal(y.uye('a').bakiye - o.uye('a').bakiye, 5000); assert.deepEqual([ucusSiniri({ yonetici: true }), ucusSiniri({}), ucusSiniri(undefined)], [Infinity, 25000, 25000]);
});
