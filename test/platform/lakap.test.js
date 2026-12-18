import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lakapTemizle, LAKAP_SINIR, lakapli } from '../../src/platform/hesap.js';

test('lakap boşlukları toparlanır, en çok 20 karakter, boşsa silinir', () => {
  assert.equal(LAKAP_SINIR, 20); assert.equal(lakapTemizle('  Kara   Şimşek '), 'Kara Şimşek'); assert.equal(lakapTemizle('   '), ''); assert.equal(lakapTemizle(null), '');
  assert.equal(lakapTemizle('a'.repeat(30)).length, 20); assert.equal(lakapTemizle('<b>x</b>'), 'bx/b');
});

test('üye listesinde lakabı olanın adı lakap olur, gerçek adı saklanır', () => {
  const l = lakapli({ u1: { ad: 'Ahmet Öz', sira: 1 }, u2: { ad: 'Numan Çavdar' } }, { u1: 'Patron' });
  assert.deepEqual(l.u1, { ad: 'Patron', gercekAd: 'Ahmet Öz', sira: 1 }); assert.deepEqual(l.u2, { ad: 'Numan Çavdar', gercekAd: 'Numan Çavdar' });
});
