import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../src/oyunlar/ucus/tur.js';
import { turSansi } from '../../src/masa/kasa-mantik.js';
import { defter, BASLANGIC } from '../../src/platform/coin-mantik.js';

const A = Date.parse('2026-12-24T12:00:00+03:00'); const ID = `y${T.ILK}`; const K = A + 6300; const BASLA = K + T.KOSU;
const r = (kat) => () => 1 - 0.98 / (kat / 100 + 0.0001); // istenen katta kaybolan uçuş
const tur = (ek = {}) => ({ n: T.ILK, a: A, k: K, ...ek }); const giris = (ek = {}) => ({ o: 'yi', t: ID, b: 100, hedef: 0, z: A + 1000, ...ek });

test('kat: 1 kattan başlar, 50 katta durur; kayıp dağılımı kasaya küçük pay bırakır', () => {
  assert.equal(T.anKat(0), 100); assert.equal(T.anKat(1e6), 5000); for (const k of [101, 150, 237, 1000, 5000]) { assert.ok(T.anKat(T.katSuresi(k)) >= k, String(k)); assert.ok(T.anKat(T.katSuresi(k) - 60) <= k); }
  assert.equal(T.kayipKati(0), 100); assert.equal(T.kayipKati(0.9999999), 5001); const n = 200000; let iki = 0; let elli = 0; for (let i = 0; i < n; i++) { const k = T.kayipKati(turSansi(ID, A + i)); if (k > 200) iki++; if (k > 5000) elli++; }
  assert.ok(Math.abs(iki / n - 0.487) < 0.01, String(iki / n)); assert.ok(Math.abs(elli / n - 0.0196) < 0.003, String(elli / n));
});
test('giriş sonucu: elle alma, otomatik alma, kaçırma, 50 kat sınırı, iade', () => {
  const h = (g, kat, t = tur()) => T.girisHesap(`${g.t}-1`, g, t, r(kat));
  const e = h(giris({ al: BASLA + 2000 }), 400); assert.equal(e.kat, T.anKat(2000)); assert.equal(e.odeme, e.kat); assert.equal(e.bitis, BASLA + 2000);
  const o = h(giris({ hedef: 175, b: 1000 }), 400); assert.equal(o.kat, 175); assert.equal(o.odeme, 1750); assert.equal(o.bitis, BASLA + T.katSuresi(175));
  assert.equal(h(giris(), 400).odeme, 0); assert.equal(h(giris({ hedef: 500 }), 400).odeme, 0); assert.equal(h(giris({ hedef: 400 }), 400).odeme, 0, 'tam kaybolduğu kat alınamaz');
  const b = h(giris(), 100000); assert.equal(b.kat, 5000); assert.equal(b.odeme, 5000); assert.equal(h(giris({ al: BASLA + 60000 }), 400).odeme, 0); assert.equal(h(giris({ al: BASLA - 5 }), 400).odeme, 0);
  const i = h(giris(), 400, tur({ k: undefined })); assert.equal(i.odeme, 100); assert.ok(i.iade); assert.equal(i.bitis, A + T.DAMGA);
});
test('bozuk giriş sayılmaz: tutar, hedef, zaman, yuva, tur', () => {
  const h = (g, id = `${ID}-1`, t = tur()) => T.girisHesap(id, giris(g), t, r(300)); assert.ok(h({})); assert.ok(h({}, `${ID}-2`)); assert.ok(h({ b: 1000 })); assert.ok(h({ b: 10 })); assert.ok(h({ b: 137 }));
  for (const g of [{ b: 9 }, { b: 1001 }, { b: 10.5 }, { hedef: 100 }, { hedef: 5001 }, { hedef: 1.5 }, { z: A - 1 }, { z: A + T.GIRIS }, { t: 'y7' }, { o: 'gp' }, { o: 'x' }]) assert.equal(h(g), null, JSON.stringify(g)); assert.equal(h({}, `${ID}-3`), null); assert.equal(h({}, `${ID}-1`, null), null);
});
test('aşamalar: ilk binen sayacı başlatır, 6 saniye sonra kalkar, bitince yeni tur hemen açılır', () => {
  const s = r(200); const a = (t, an) => T.asama(t, 'yi', an, s); assert.deepEqual(a({}, A), { ad: 'acik', n: T.ILK, once: null }); const y = { [ID]: tur({ k: undefined }) };
  assert.equal(a(y, A + 10).ad, 'giris'); assert.equal(a(y, A + 1000).kalan, 5000); assert.equal(a(y, A + 6000).ad, 'bekle'); const o = a(y, A + T.DAMGA); assert.equal(o.ad, 'acik'); assert.equal(o.n, T.ILK + 1);
  const d = { [ID]: tur() }; assert.equal(a(d, K + 10).ad, 'kos'); assert.equal(a(d, BASLA).ad, 'havada'); const inis = BASLA + T.katSuresi(200); assert.equal(a(d, inis - 1).ad, 'havada'); const b = a(d, inis); assert.equal(b.ad, 'acik'); assert.equal(b.id, `y${T.ILK + 1}`); assert.equal(b.once.son, 200);
  assert.equal(T.asama(d, 'gp', BASLA, s).n, T.ILK, 'kanallar ayrı'); assert.deepEqual(T.gecmis(d, 'yi', inis, s), [{ n: T.ILK, kat: 200 }]); assert.deepEqual(T.gecmis(d, 'yi', inis - 1, s), []);
});
test('elle yazılan tutar ve otomatik alma, yarım pot', () => {
  for (const [m, h] of [['', 0], ['2', 200], ['1,75', 175], ['1.01', 101], ['50', 5000], [' 3,5× ', 350], ['1', null], ['0', null], ['50,01', null], ['abc', null], ['-2', null], ['1,234', null]]) assert.equal(T.hedefOku(m), h, m);
  for (const [m, b] of [['10', 10], ['1000', 1000], ['1.000', 1000], ['9', null], ['1001', null], ['', null], ['5,5', null]]) assert.equal(T.tutarOku(m), b, m);
  assert.equal(T.yarimPot(301), 150); assert.equal(T.yarimPot(9000), 1000); assert.equal(T.yarimPot(19), 0);
});
test('defter: aynı uçuşta iki giriş ayrı hesaplanır, bakiyeyi aşan giriş sayılmaz', () => {
  let k = K; while (T.kayipKati(turSansi(ID, k)) < 260 || T.kayipKati(turSansi(ID, k)) > 900) k++; const turlar = { [ID]: tur({ k }) }; const basla = k + T.KOSU;
  const kasa = { a: { [`${ID}-1`]: giris({ b: 400, hedef: 150 }), [`${ID}-2`]: giris({ b: 500, z: A + 2000, al: basla + 3000 }) }, b: { [`${ID}-1`]: giris({ b: 1000 }), [`${ID}-2`]: giris({ b: 10, z: A + 1500 }) } };
  const son = defter({ kasa, turlar, simdi: basla + 60000 }); const kat = T.anKat(3000); assert.equal(son.uye('a').bakiye, BASLANGIC - 900 + 600 + Math.floor(5 * kat)); assert.equal(son.uye('b').bakiye, BASLANGIC - 1000); assert.equal(son.kasa.b[`${ID}-2`], undefined, 'coin yetmedi');
  const once = defter({ kasa, turlar, simdi: basla + 10 }); assert.equal(once.uye('a').bakiye, BASLANGIC - 900); assert.equal(once.uye('a').oyunda, 900); assert.deepEqual(T.yolcular(once.kasa, { a: { ad: 'Ali' } }, ID).map((x) => [x.ad, x.yuva]), [['Ali', 1], ['b', 1], ['Ali', 2]]);
  const iade = defter({ kasa, turlar: { [ID]: tur({ k: undefined }) }, simdi: A + T.DAMGA }); assert.equal(iade.uye('a').bakiye, BASLANGIC); assert.equal(iade.uye('b').bakiye, BASLANGIC);
});
test('kazanma oranı: biten girişler sayılır, iade ve süren uçuş sayılmaz, oyunlar ayrıdır', () => {
  const k = { a: { o: 'gp', bitti: true, odeme: 120 }, b: { o: 'gp', bitti: true, odeme: 0 }, c: { o: 'gp', bitti: true, odeme: 50 }, d: { o: 'gp', bitti: true, odeme: 100, iade: true }, e: { o: 'gp', bitti: false, odeme: 90 }, f: { o: 'yi', bitti: true, odeme: 0 }, g: { o: 'ucus', bitti: true, odeme: 5 } };
  assert.deepEqual(T.uyeOrani(k, 'gp'), { n: 3, kazanc: 2, yuzde: 67 }); assert.deepEqual(T.uyeOrani(k, 'yi'), { n: 2, kazanc: 1, yuzde: 50 }); assert.deepEqual(T.uyeOrani(undefined, 'gp'), { n: 0, kazanc: 0, yuzde: 0 });
});
