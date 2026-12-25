import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HARFLER, SORULAR } from '../../src/oyunlar/pasaparolla/sorular.js';
import { sade } from '../../src/oyunlar/pasaparolla/oyun.js';

test('Ğ dışında bütün harfler alfabe sırasıyla var, her harfte en az 15 soru', () => {
  assert.equal(HARFLER.join(''), 'ABCÇDEFGHIİJKLMNOÖPRSŞTUÜVYZ');
  for (const h of HARFLER) assert.ok(SORULAR[h].length >= 15, `${h}: ${SORULAR[h].length}`);
});
test('her cevap kendi harfiyle başlar, soru dolu ve cevabı ele vermez, tekrar yok', () => {
  const c = new Set(); const s = new Set();
  for (const h of HARFLER) for (const x of SORULAR[h]) {
    for (const y of x.c) assert.equal(y[0].toLocaleUpperCase('tr'), h, y);
    assert.ok(x.s?.length > 8 && x.s.length <= 90, `${x.c[0]}: ${x.s?.length}`);
    const kelimeler = x.s.split(/[^\p{L}]+/u).map(sade);
    assert.ok(!kelimeler.some((k) => k === sade(x.c[0]) || (sade(x.c[0]).length > 3 && k.startsWith(sade(x.c[0])))), `${x.c[0]} soruda geçiyor`);
    assert.ok(!c.has(sade(x.c[0])), `${x.c[0]} iki kez`); c.add(sade(x.c[0]));
    assert.ok(!s.has(x.s), x.s); s.add(x.s);
  }
});
