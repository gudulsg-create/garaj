import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DESTE } from '../../src/oyunlar/soyleme/deste.js';

const k = (s) => s.trim().toLocaleLowerCase('tr');

test('destede en az 150 benzersiz kart', () => {
  assert.ok(DESTE.length >= 150, `${DESTE.length} kart`);
  const kelimeler = DESTE.map((x) => k(x.kelime));
  const tekrar = kelimeler.filter((w, i) => kelimeler.indexOf(w) !== i);
  assert.deepEqual(tekrar, []);
});

test('her kartta 5 farklı yasak, kelimenin kendisi yasaklarda yok', () => {
  for (const x of DESTE) {
    const y = x.yasak.map(k);
    assert.equal(y.length, 5, x.kelime);
    assert.equal(new Set(y).size, 5, `${x.kelime} tekrarlı yasak`);
    assert.ok(!y.includes(k(x.kelime)), `${x.kelime} kendi yasağında`);
  }
});
