import { test } from 'node:test';
import assert from 'node:assert/strict';
import { YUVA, istakaGuncelle, istakaTasi, istakaSirala } from '../../src/masa/istaka.js';

test('ıstaka iki katlı, 30 yuva', () => { assert.equal(YUVA, 30); });

test('elde kalan taş yerinde durur, giden boşalır, yeni gelen ilk boş yuvaya girer', () => {
  const d = Array(YUVA).fill(null); d[0] = 'a'; d[2] = 'b'; d[5] = 'c';
  const y = istakaGuncelle(d, ['a', 'c', 'x']);
  assert.equal(y.length, YUVA); assert.equal(y[0], 'a'); assert.equal(y[5], 'c'); assert.equal(y[1], 'x'); assert.equal(y[2], null); assert.equal(y.filter(Boolean).length, 3);
  assert.deepEqual(istakaGuncelle(null, ['p', 'q']).slice(0, 2), ['p', 'q']);
});

test('seçili taşlar dokunulan yuvadan başlayarak yan yana dizilir', () => {
  const d = Array(YUVA).fill(null); d[0] = 'a'; d[1] = 'b'; d[2] = 'c'; d[10] = 'z';
  const y = istakaTasi(d, ['a', 'c'], 9);
  assert.equal(y[9], 'a'); assert.equal(y[11], 'c'); assert.equal(y[10], 'z'); assert.equal(y[0], null); assert.equal(y[1], 'b'); assert.equal(y.filter(Boolean).length, 4);
  const sona = istakaTasi(d, ['a', 'b'], 29); assert.equal(sona[29], 'a'); assert.ok(sona.includes('b')); assert.equal(sona.filter(Boolean).length, 4);
});

test('sıralama perleri arada bir boşlukla dizer, sığmazsa boşluksuz', () => {
  const y = istakaSirala([['a', 'b', 'c'], ['d', 'e', 'f']], ['g']);
  assert.deepEqual(y.slice(0, 9), ['a', 'b', 'c', null, 'd', 'e', 'f', null, 'g']);
  const cok = Array.from({ length: 10 }, (_, i) => [`${i}a`, `${i}b`, `${i}c`]);
  const s = istakaSirala(cok, []); assert.equal(s.filter(Boolean).length, 30); assert.equal(s[3], '1a');
});
