import { test } from 'node:test';
import assert from 'node:assert/strict';
import { oynadiMi, banDurumu, banAcik, sahteKalan, HEDEF, SURE, BASI, SON } from '../../src/platform/ban-saka-mantik.js';

const DK = 60_000; const Z = BASI - 86400_000;
const iki = (a, b, ek = {}) => ({ oyun: 'tavla', kurucu: a, katilim: { uye: b }, sonuc: { kazanan: a, zaman: Z }, ...ek });
const cok = (l, ek = {}) => ({ oyun: 'batak', oyuncu: Object.fromEntries(l.map((u, i) => [i, { u }])), basla: { z: Z - DK }, sonuc: { z: Z }, ...ek });
const o = (u, d) => oynadiMi(u, { masalar: {}, kmasalar: {}, sonuc: {}, ...d });
test('onunla bir kez bile maç bitirmiş olan bulunur: salon, kalabalık masa, oda oyunu', () => {
  assert.ok(o('ali', { masalar: { a: iki('ali', HEDEF) } })); assert.ok(o('ali', { masalar: { a: iki(HEDEF, 'ali') } })); assert.ok(o('ali', { kmasalar: { a: cok(['can', HEDEF, 'ali']) } })); assert.ok(o('ali', { sonuc: { x: { o: 'dovus', z: Z, k: { ali: { g: 1 }, [HEDEF]: { g: 0 } } } } }));
  for (const d of [{ masalar: { a: iki('ali', 'can') } }, { masalar: { a: iki('ali', HEDEF, { sonuc: undefined }) } }, { kmasalar: { a: cok(['can', HEDEF]) } }, { sonuc: { x: { o: 'dovus', k: { can: { g: 1 }, [HEDEF]: { g: 0 } } } } }, {}]) assert.equal(o('ali', d), false);
  assert.equal(o(HEDEF, { masalar: { a: iki('ali', HEDEF) } }), false); assert.equal(o(null, { masalar: { a: iki('ali', HEDEF) } }), false);
});
test('ban ilk açılışta başlar, 15 dakika sürer, bir daha gelmez', () => {
  const t = BASI + DK; assert.equal(SURE, 15 * DK); assert.equal(banDurumu(null, t), 'baslat'); assert.equal(banDurumu(t, t), 'ban'); assert.equal(banDurumu(t, t + SURE - 1), 'ban'); assert.equal(banDurumu(t, t + SURE), 'bitti'); assert.equal(banDurumu(t, t + 9 * 86400_000), 'bitti');
  assert.equal(banDurumu(null, SON), 'bitti', 'şaka birkaç gün sonra kendiliğinden kalkar');
});
test('süren masa ve turnuva sayfası ban sırasında açık kalır, coin yanmaz', () => {
  const d = { masalar: { t: iki('ali', 'can', { sonuc: undefined }) }, kmasalar: { k: cok(['ali', 'can'], { sonuc: undefined }), b: cok(['ali', HEDEF]), y: { oyuncu: { 0: { u: 'ali' } } } } };
  for (const h of ['#turnuva', '#masa/t', '#oyun/k']) assert.ok(banAcik(h, 'ali', d), h); for (const h of ['', '#', '#salon', '#oyun/b', '#oyun/y', '#oyun/yok', '#oda/x', '#sudoku']) assert.ok(!banAcik(h, 'ali', d), h);
});
test('ekranda 30 günden geri sayar', () => { assert.equal(sahteKalan(0), '30 gün 0 saat 0 dakika 0 saniye'); assert.equal(sahteKalan(61_000), '29 gün 23 saat 58 dakika 59 saniye'); });
