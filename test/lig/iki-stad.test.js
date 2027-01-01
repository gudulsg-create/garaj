// Bugüne özel ikinci stadyum basamağı: yalnız ilk sezonun 2 Ocak 2027 gününde.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { fiyatlari, harcaEngel, ikiStad, statBasamagi } from '../../src/oyunlar/lig/tribun.js'; import { sezonuKur, coinHareketleri } from '../../src/oyunlar/lig/grup.js'; import { sezonKaydi, aksam } from '../../src/oyunlar/lig/canli.js';
import { tribunEkrani } from '../../src/oyunlar/lig/ui-tribun.js'; import { ligCoinleri } from '../../src/platform/coin-mantik.js'; import { Benzetim } from '../platform/kural-benzetim.js';
const L = (islem = {}, no = 1) => ({ no, tohum: 'st', onceki: null, sira: ['a', 'b'], tercih: { a: 'gs', b: 'fb' }, karar: {}, islem }); const x = (t, n, z) => ({ u: 'b', z, tur: 'harca', t, n });
test('aynı gün ikinci basamak yalnız 6. günde çıkar, sırayla ve bir kez', () => {
  const bir = { 6: { p: x('stad', 10000, 5) } }; const s = sezonuKur(L(bir), 6, 'b'); const k = s.kulup; assert.ok(ikiStad(s)); assert.match(harcaEngel(s, k, 'stad', 20000), /yarın|Bugün/); assert.equal(harcaEngel(s, k, 'stadb', 20000), null); assert.ok(harcaEngel(s, k, 'stadb', 50000)); assert.deepEqual(fiyatlari(s, k, 'stadb'), fiyatlari(s, k, 'stad'));
  const iki = { 6: { ...bir[6], q: x('stadb', 20000, 6), r: x('stadb', 50000, 7) } }; const y = sezonuKur(L(iki), 6, 'b'); assert.equal(statBasamagi(y, k), 2); assert.ok(harcaEngel(y, k, 'stadb', 50000)); assert.deepEqual(coinHareketleri(y).filter((h) => h.ne === 'Stadyumu geliştir').map((h) => h.n), [-10000, -20000]); assert.equal(statBasamagi(sezonuKur(L(iki), 8, 'b'), k), 2);
  const ilk = sezonuKur(L(), 6, 'b'); assert.ok(harcaEngel(ilk, k, 'stadb', 10000), 'önce olağan basamak'); assert.equal(harcaEngel(ilk, k, 'stad', 10000), null);
  for (const [g, no] of [[5, 1], [7, 1], [6, 2]]) { const o = sezonuKur(L({ [g]: { p: x('stad', 10000, 5), q: x('stadb', 20000, 6) } }, no), g, 'b'); assert.equal(ikiStad(o), false); assert.equal(statBasamagi(o, o.kulup), 1, `g${g} sezon ${no}`); }
});
test('ekran: ilk basamaktan sonra ikinci düğme açılır, sonra kapanır', () => {
  const ek = { coin: 9e4, gercek: true, uc: false, soru: null, mesaj: '' }; const h = (i) => tribunEkrani(sezonuKur(L(i), 6, 'b'), ek); const bir = { p: x('stad', 10000, 5) };
  assert.match(h({}), /data-harca="stad\|10000"/); assert.match(h({ 6: bir }), /data-harca="stadb\|20000" id="[^"]+">/); assert.match(h({ 6: bir }), /Bugüne özel/); assert.doesNotMatch(h({ 6: { ...bir, q: x('stadb', 20000, 6) } }), /data-harca="stadb?\|50000"[^>]*[^d]>/); assert.doesNotMatch(tribunEkrani(sezonuKur(L({ 7: bir }), 7, 'b'), ek), /stadb|Bugüne özel/);
});
test('defter basamakları birlikte sayar', () => {
  const d = (o) => ligCoinleri({ katilim: { 1: { b: 1 } }, harca: { 1: { b: o } } }).map((y) => y.n); assert.deepEqual(d({ 'g1-stad': { n: 10000, z: 1 }, 'g6-stad': { n: 20000, z: 2 }, 'g6-stadb': { n: 50000, z: 3 } }), [10000, 20000, 50000]); assert.deepEqual(d({ 'g6-stad': { n: 10000, z: 2 }, 'g6-stadb': { n: 50000, z: 3 } }), [10000]);
});
test('veritabanı kuralı ikinci basamağı yalnız o gün ve ilk sezonda kabul eder', () => {
  const R = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' }; const T0 = Date.now(); const BAS = aksam(T0, 2); const GUN = 86400_000;
  for (const no of [1, 2]) { const d = new Benzetim(R, { uyeler: { a: { ad: 'A', yonetici: true }, b: { ad: 'B' } }, uidler: { ua: 'a', ub: 'b' } }); assert.ok(d.yaz('ua', `lig/sezon/${no}`, sezonKaydi({ bas: BAS, sira: ['a', 'b'], puan: [4, 1], tohum: 't1', v: 'a' }), T0)); assert.ok(d.yaz('ub', `lig/katilim/${no}/b`, TS, T0));
    const y = (id, n, g, u = 'ub') => d.yaz(u, `lig/harca/${no}/b/${id}`, { n, z: TS }, BAS + g * GUN - 9); if (no === 2) { assert.equal(y('g6-stadb', 20000, 6), false); continue; }
    assert.equal(y('g5-stadb', 20000, 5), false); assert.equal(y('g7-stadb', 20000, 7), false); assert.equal(y('g6-stadb', 20000, 5), false); assert.equal(y('g6-stadb', 30000, 6), false); assert.equal(y('g6-stadb', 20000, 6, 'ua'), false); assert.ok(y('g6-stadb', 20000, 6)); assert.equal(y('g6-stadb', 50000, 6), false); assert.ok(y('g6-stad', 10000, 6)); }
});
