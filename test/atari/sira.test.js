import { test } from 'node:test';
import assert from 'node:assert/strict';
import { skorSirala, gonderilir } from '../../src/oyunlar/atari/sira-mantik.js';

test('grup sıralaması: puana göre, eşitler aynı sırada, önce yapan üstte, bozuk kayıt yok sayılır', () => {
  assert.deepEqual(skorSirala({ a: { p: 5, z: 9 }, b: { p: 12, z: 1 }, c: { p: 5, z: 2 }, d: { p: 'x' }, e: { p: 1, z: 1 }, f: null }), [{ u: 'b', p: 12, sira: 1 }, { u: 'c', p: 5, sira: 2 }, { u: 'a', p: 5, sira: 2 }, { u: 'e', p: 1, sira: 4 }]);
  assert.deepEqual(skorSirala(null), []);
});
test('yalnız daha iyi puan gönderilir', () => {
  assert.equal(gonderilir({ a: { p: 5 } }, 'a', 5), false); assert.equal(gonderilir({ a: { p: 5 } }, 'a', 6), true); assert.equal(gonderilir({}, 'a', 1), true); assert.equal(gonderilir({}, 'a', 0), false);
});
