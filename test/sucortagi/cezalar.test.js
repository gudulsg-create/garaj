import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CEZALAR, cezaIstemi, cezaCevabiniCoz } from '../../src/oyunlar/sucortagi/cezalar.js';

test('CEZALAR en az 25, tekrarsız ve kısa', () => {
  assert.ok(CEZALAR.length >= 25);
  assert.equal(new Set(CEZALAR.map((c) => c.toLocaleLowerCase('tr'))).size, CEZALAR.length);
  assert.ok(CEZALAR.every((c) => c.trim() && c.length <= 120));
});

test('cezaIstemi kaybeden, adet, mevcut ve JSON içerir', () => {
  const s = cezaIstemi('kötüler', 10, ['Şarkı söyle']);
  for (const p of ['kötüler', '10', 'Şarkı söyle', 'JSON']) assert.ok(s.includes(p), p);
});

test('cezaCevabiniCoz temizler, tekrarı ve uzunu atar', () => {
  const r = cezaCevabiniCoz('```json\n' + JSON.stringify(['Bir', 'İki', 'bir', '', 'x'.repeat(121), 'Üç', 5]) + '\n```');
  assert.deepEqual(r, ['Bir', 'İki', 'Üç']);
});

test('cezaCevabiniCoz bozuk veya azsa hata verir', () => {
  assert.throws(() => cezaCevabiniCoz('yok'), /Cezalar okunamadı/);
  assert.throws(() => cezaCevabiniCoz('["a","b"]'), /Cezalar okunamadı/);
});
