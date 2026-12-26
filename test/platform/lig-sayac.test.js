import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ligSayaci, parcala } from '../../src/platform/lig-sayac-mantik.js';

const GUN = 86400_000; const BAS = Date.UTC(2026, 11, 28, 17, 30); const S = { 1: { gun: Object.fromEntries(Array.from({ length: 47 }, (_, g) => [`g${g}`, { a: BAS + (g - 1) * GUN, k: BAS + g * GUN }])) } };
test('süre gün, saat, dakika ve saniyeye bölünür, eksiye düşmez', () => {
  assert.deepEqual(parcala(GUN + 2 * 3600_000 + 3 * 60_000 + 4_000), ['01', '02', '03', '04']); assert.deepEqual(parcala(900), ['00', '00', '00', '01'], 'son saniye 0 görünmez'); assert.deepEqual(parcala(-5), ['00', '00', '00', '00']);
});
test('takım seçimi açıkken iki sayaç birden görünür', () => {
  const x = ligSayaci(S, BAS - 2 * GUN, null); assert.equal(x.durum, 'secim'); assert.deepEqual(x.sayac.map((y) => [y.ad, y.hedef]), [['Takım seçimine', BAS - GUN], ['İlk maçlara', BAS]]); assert.equal(x.dugme, 'Kulüp listeni gönder'); assert.equal(x.son, false);
  assert.equal(ligSayaci(S, BAS - 2 * GUN, { 1: { b: 1 } }, 'b').dugme, 'Listeni gönderdin, değiştir'); assert.equal(ligSayaci(S, BAS - GUN - 3600_000, {}, 'b').son, true);
});
test('seçim kapanınca ilk maça, sonra sıradaki maça sayar', () => {
  const a = ligSayaci(S, BAS - GUN, { 1: { b: 1 } }, 'b'); assert.equal(a.durum, 'bekle'); assert.deepEqual(a.sayac.map((y) => [y.ad, y.hedef]), [['İlk maçlara', BAS]]); assert.equal(a.dugme, 'Kulübüne git'); assert.equal(ligSayaci(S, BAS - GUN, {}, 'b').dugme, 'Ligi izle');
  const m = ligSayaci(S, BAS + 5, { 1: { b: 1 } }, 'b'); assert.equal(m.durum, 'suruyor'); assert.deepEqual(m.sayac.map((y) => [y.ad, y.hedef]), [['Sıradaki maçlara', BAS + GUN]]);
  assert.deepEqual(ligSayaci(S, BAS + 46 * GUN, {}, 'b').sayac, []); assert.equal(ligSayaci(S, BAS + 46 * GUN, {}, 'b').durum, 'bitti'); assert.equal(ligSayaci(null, BAS, null).durum, 'yok');
});
test('40 günlük açılmış kayıtta 41. günün saati aynı düzenle sürer', () => { const e = { 1: { gun: Object.fromEntries(Object.entries(S[1].gun).slice(0, 40)) } }; assert.equal(ligSayaci(e, BAS + 39 * GUN + 1, {}, 'b').sayac[0].hedef, BAS + 40 * GUN); });
