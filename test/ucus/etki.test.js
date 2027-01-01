import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kademe, sonucYazisi } from '../../src/oyunlar/ucus/etki.js';

const g = (bahis, kat, odeme, bitti = true) => ({ bahis, kat, odeme, bitti });
test('kazanma yazısı: ada özel, çarpan büyüdükçe kademe artar', () => {
  assert.deepEqual([101, 199, 200, 499, 500, 999, 1000, 5000].map(kademe), [0, 0, 1, 1, 2, 2, 3, 3]);
  const a = g(200, 219, 438); assert.deepEqual(sonucYazisi('Kara Şimşek', [a], [a]), { kazandi: true, kademe: 1, ust: 'Harika Kara!', orta: '+438 coin', alt: '2,19× aldın, kârın 238' }); assert.equal(sonucYazisi('', [a], [a]).ust, 'Harika!');
  const suren = g(100, 0, 0, false); assert.equal(sonucYazisi('Ali', [a], [a, suren]).alt, '2,19× aldın, kârın 238', 'öbür giriş uçuyorsa toplam yazılmaz');
});
test('kaybetme yazısı: giden coin ve iki girişte uçuşun toplamı', () => {
  const k = g(100, 300, 0); const y = sonucYazisi('Ali Veli', [k], [k], 1); assert.equal(y.kazandi, false); assert.equal(y.orta, '−100 coin'); assert.match(y.ust, /, Ali$/);
  const a = g(200, 219, 438); assert.equal(sonucYazisi('Ali', [k], [a, k]).alt, 'Bu uçuşta toplam +138 coin'); const iki = sonucYazisi('Ali', [k, g(50, 300, 0)], [k, g(50, 300, 0)]); assert.equal(iki.orta, '−150 coin'); assert.equal(iki.alt, 'Bu uçuşta toplam −150 coin');
  const karma = sonucYazisi('Ali', [a, k], [a, k]); assert.equal(karma.kazandi, false); assert.equal(karma.orta, '−100 coin');
});
test('özel günde ek coin sonuç yazısına katılır', () => { const a = { ...g(200, 219, 438), ek: 476 }; assert.deepEqual([sonucYazisi('Ali', [a], [a]).orta, sonucYazisi('Ali', [a], [a]).alt], ['+914 coin', '2,19× aldın, ek coinle kârın 714']); const k = g(100, 300, 0); assert.equal(sonucYazisi('Ali', [k], [a, k]).alt, 'Bu uçuşta toplam +614 coin'); });
