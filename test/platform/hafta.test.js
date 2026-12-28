import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { haftaNo, haftaBas, ILK_HAFTA, HAFTA_ODUL, GEC_KALAN, haftaVerisi, haftaBolumleri, haftaSkor, altinlar, haftaOdemeleri, odenecekHafta, haftaOdulu, kalanYazi, haftaEkle, haftaBirlestir, haftaKapandi } from '../../src/platform/hafta-mantik.js';
import { siralamaBolumleri, ligSirasi, siraOyunAdi } from '../../src/platform/siralama-mantik.js';
import { defter } from '../../src/platform/coin-mantik.js';
import { Benzetim } from './kural-benzetim.js';

const an = (s) => Date.parse(`${s}+03:00`); const H = ILK_HAFTA; const B = haftaBas(H); const G = 86400_000;
const U = { a: { ad: 'Ali' }, b: { ad: 'Bora' }, c: { ad: 'Cem' }, 'uzun-adli-bir-uye-kimligi-olabilir': { ad: 'Uzun' } };
const masa = (k, u, kazanan, z) => ({ oyun: 'dama', bahis: 10, kurucu: k, katilim: { uye: u, zaman: z - 5 }, sonuc: { kazanan, zaman: z } });
const D = (x = {}) => ({ uyeler: U, masalar: {}, kmasalar: {}, turnuva: {}, hediye: {}, skor: {}, tekil: {}, sonuc: {}, haftalik: {}, defter: { masa: {}, kasa: {}, kupon: {}, seri: {}, uye: () => ({ bakiye: 1000 }) }, ...x });

test('hafta pazartesi 00.00’da Türkiye saatiyle başlar', () => {
  assert.equal(haftaNo(an('2026-12-28T00:00:00')), H); assert.equal(haftaNo(an('2027-01-03T23:59:59')), H); assert.equal(haftaNo(an('2027-01-04T00:00:00')), H + 1); assert.equal(haftaNo(an('2026-12-27T23:59:59')), H - 1); assert.equal(B, an('2026-12-28T00:00:00'));
  assert.equal(kalanYazi(an('2026-12-31T20:00:00')), '3 gün 4 saat'); assert.equal(kalanYazi(an('2027-01-03T23:30:00')), '30 dakika');
});
test('haftalık sıralama yalnız o haftanın oyunlarını sayar; tüm zamanlar aynı kalır', () => {
  const d = D({ masalar: { 1: masa('a', 'b', 'a', B - 1000), 2: masa('b', 'c', 'b', B + 1000), 3: masa('a', 'c', 'c', B + 7 * G) }, sonuc: { x: { o: 'kapis', z: B - 5, y: 'a', k: { a: { g: 1 }, b: { g: 0 } } }, y: { o: 'kapis', z: B + 5, y: 'a', k: { a: { g: 0 }, b: { g: 1 } } } }, defter: { masa: {}, kupon: {}, seri: {}, uye: () => ({ bakiye: 1 }), kasa: { a: { 1: { o: 'gp', z: B - 9, bahis: 10, odeme: 90, bitti: true }, 2: { o: 'gp', z: B + 9, bahis: 10, odeme: 20, bitti: true } } } } });
  const h = siralamaBolumleri(haftaVerisi(d, H)); const ilk = (l, id) => l.find((x) => x.id === id)?.olcutler[0].liste.map((x) => [x.u, x.v]); assert.deepEqual(ilk(h, 'dama'), [['b', 1]]); assert.deepEqual(ilk(h, 'kapis'), [['b', 1]]); assert.deepEqual(ilk(h, 'gece'), [['a', 10]]);
  assert.ok(!h.find((x) => x.id === 'genel').olcutler.some((o) => ['coin', 'giris', 'kupon', 'kupa'].includes(o.id)), 'bakiye haftalık değildir'); assert.deepEqual(ilk(siralamaBolumleri(d), 'kapis'), [['a', 1], ['b', 1]]); assert.deepEqual(siralamaBolumleri(haftaVerisi(d, H + 3)), []);
});
test('tek kişilik oyunda haftanın en iyisi sayılır; bu hafta kırılan rekor da haftaya girer', () => {
  const haft = { [H]: { ucus: { a: { h: H, p: 12, n: 3, t: 20, z: B + 1 } }, sapan: { b: { h: H, p: 40, n: 1, t: 40, z: B + 1 } } } }; const skor = { ucus: { a: { p: 90, z: B - 1 }, b: { p: 30, z: B + 4 } }, sapan: { a: { p: 900, z: B + 4 } } };
  assert.deepEqual(Object.fromEntries(Object.entries(haftaSkor(haft[H].ucus, skor.ucus, 'ucus', H)).map(([u, x]) => [u, x.p])), { a: 12, b: 30 }); assert.deepEqual(Object.keys(haftaSkor(haft[H].sapan, skor.sapan, 'sapan', H)), ['b'], 'sapanda rekor bölümlerin toplamıdır, haftayla karışmaz');
  const b = haftaBolumleri(D({ haftalik: haft, skor }), H).find((x) => x.id === 'ucankafa'); assert.deepEqual(b.olcutler[0].liste.map((x) => [x.u, x.v, x.sira]), [['b', 30, 1], ['a', 12, 2]]); assert.equal(b.olcutler[0].id, 'rekor'); assert.notEqual(b.olcutler[0].ad, 'Rekor');
});
const uclu = (z) => ({ ucus: { a: { h: H, p: 50, n: 1, t: 50, z }, b: { h: H, p: 50, n: 1, t: 50, z }, 'uzun-adli-bir-uye-kimligi-olabilir': { h: H, p: 9, n: 1, t: 9, z } }, balik: { a: { h: H, p: 5, n: 1, t: 5, z }, b: { h: H, p: 3, n: 1, t: 3, z } }, teker: { c: { h: H, p: 5, n: 1, t: 5, z }, b: { h: H, p: 4, n: 1, t: 4, z }, a: { h: H, p: 3, n: 1, t: 3, z } } });
test('her altına 1.000 coin: eşit birincilerin ikisi de alır, üç kişiden az oynanan oyun vermez', () => {
  assert.equal(HAFTA_ODUL, 1000); const d = D({ haftalik: { [H]: uclu(B + 5) } }); const l = altinlar(siralamaBolumleri(haftaVerisi(d, H))); assert.deepEqual(l.map((x) => [x.oyun, x.u]).sort(), [['teker', 'c'], ['ucankafa', 'a'], ['ucankafa', 'b']]);
  const say = ligSirasi(siralamaBolumleri(haftaVerisi(d, H)), Object.keys(U)); for (const u of Object.keys(U)) assert.equal(say.find((x) => x.u === u).altin, l.filter((x) => x.u === u).length, 'ekrandaki madalya sayısıyla aynı');
  assert.deepEqual(['teker', 'kapis', 'dama', 'gece'].map(siraOyunAdi), ['Koliye Düşür', 'Kapış!', 'Dama', 'Gece Postası']); const o = haftaOdemeleri(d, H); assert.equal(o.length, 3); assert.ok(o.every(([id, x]) => id.length <= 30 && x.n === 1000 && haftaOdulu(id).h === H)); assert.equal(new Set(o.map(([id]) => id)).size, 3);
});
test('ödeme hafta bitip geç kalanlar geldikten sonra bir kez yapılır', () => {
  const son = haftaBas(H + 1); assert.equal(odenecekHafta({}, son + GEC_KALAN - 1), null); assert.equal(odenecekHafta({}, son + GEC_KALAN + 600_000), H); assert.equal(odenecekHafta({ [`alt${H}-ucankafa-0`]: { u: 'a' } }, son + GEC_KALAN + 600_000), null); assert.equal(odenecekHafta({}, B + G), null, 'başlamadan önceki haftalara ödenmez');
  assert.equal(odenecekHafta({}, haftaBas(H + 3) + G), H, 'yönetici geç açarsa eski haftadan başlar'); assert.equal(odenecekHafta({}, haftaBas(H + 3) + G, [H]), H + 1, 'altını olmayan hafta atlanır');
});
test('defter: haftanın altını bakiyeye ayrı satırla girer, yönetici hediyesi sayılmaz', () => {
  const z = haftaBas(H + 1) + 9e6; const d = defter({ uyeler: U, simdi: z + 1, dokum: 'a', hediye: { [`alt${H}-ucankafa-0`]: { u: 'a', n: 1000, v: 'b', z } } }); assert.equal(d.satir.at(-1).t, 'hafta'); assert.equal(d.satir.at(-1).n, 1000); assert.equal(d.uye('a').bakiye - d.uye('b').bakiye, 1000);
});
const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' };
test('kural: üye yalnız kendi puanını, yalnız içinde bulunulan haftaya yazar; geri düşüremez', () => {
  const h = haftaNo(Date.now()); const d = new Benzetim(K, { uyeler: { a: { ad: 'A' }, b: { ad: 'B' } }, uidler: { ua: 'a', ub: 'b' } }); const x = (y = {}) => ({ h, p: 10, n: 1, t: 10, z: TS, ...y }); const yol = `haftalik/${h}/ucus/a`;
  assert.equal(d.yaz('ub', yol, x()), false); assert.ok(d.yaz('ua', yol, x())); assert.ok(d.yaz('ua', yol, x({ p: 12, n: 2, t: 22 }))); assert.equal(d.yaz('ua', yol, x({ p: 11, n: 3, t: 30 })), false, 'puan düşmez'); assert.equal(d.yaz('ua', yol, x({ p: 12, n: 2, t: 22 })), false, 'oyun sayısı artmalı'); assert.equal(d.yaz('ua', yol, null), false);
  for (const y of [h - 2, h + 1]) { assert.equal(d.yaz('ua', `haftalik/${y}/ucus/a`, x({ h: y })), false); assert.equal(d.yaz('ua', `haftalik/${y}/ucus/a`, x()), false, 'başka haftanın adına yazılmaz'); }
  assert.equal(d.yaz('ua', `haftalik/${h}/baska/a`, x()), false); assert.ok(d.oku('ub', `haftalik/${h}`)); assert.equal(d.oku('uz', `haftalik/${h}`), false);
});
test('telefondaki sıra: haftanın en iyisi, oyun sayısı ve toplam birikir; eski puan silinmez', () => {
  const k = {}; haftaEkle(k, H, 'ucus', 12); haftaEkle(k, H, 'ucus', 7); haftaEkle(k, H + 1, 'ucus', 3); assert.deepEqual(k, { [`${H}/ucus`]: { p: 12, n: 2, t: 19 }, [`${H + 1}/ucus`]: { p: 3, n: 1, t: 3 } });
  assert.deepEqual(haftaBirlestir(null, k[`${H}/ucus`], H), { h: H, p: 12, n: 2, t: 19 }); assert.deepEqual(haftaBirlestir({ h: H, p: 40, n: 5, t: 90, z: 1 }, k[`${H}/ucus`], H), { h: H, p: 40, n: 7, t: 109 }); assert.equal(haftaKapandi(H, haftaBas(H + 1) + GEC_KALAN - 1), false); assert.equal(haftaKapandi(H, haftaBas(H + 1) + GEC_KALAN + 1), true);
});
