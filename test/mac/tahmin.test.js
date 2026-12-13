import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tahminPuani, puanTablosu, kilitliMi, tahminGecerli } from '../../src/platform/tahmin.js';

test('tahminPuani: tam skor 3, doğru sonuç 1, yanlış 0', () => {
  assert.equal(tahminPuani({ ev: 2, dep: 1 }, { ev: 2, dep: 1 }), 3);
  assert.equal(tahminPuani({ ev: 3, dep: 0 }, { ev: 2, dep: 1 }), 1);
  assert.equal(tahminPuani({ ev: 1, dep: 1 }, { ev: 0, dep: 0 }), 1);
  assert.equal(tahminPuani({ ev: 0, dep: 1 }, { ev: 2, dep: 1 }), 0);
  assert.equal(tahminPuani({ ev: 1, dep: 0 }, null), null, 'oynanmamış');
});

test('puanTablosu toplar ve sıralar', () => {
  const t = puanTablosu({ m1: { u1: { ev: 2, dep: 1 }, u2: { ev: 1, dep: 0 } }, m2: { u2: { ev: 0, dep: 0 } }, m3: { u1: { ev: 5, dep: 0 } } }, { m1: { ev: 2, dep: 1 }, m2: { ev: 1, dep: 1 } });
  assert.deepEqual(t, [{ uyeId: 'u1', puan: 3, tam: 1, dogru: 0, tahmin: 1 }, { uyeId: 'u2', puan: 2, tam: 0, dogru: 2, tahmin: 2 }]);
});

test('kilitliMi maç saatinde kilitlenir; tahminGecerli 0-20 tam sayı', () => {
  const mac = { tarih: '2026-12-13T19:00:00+03:00' };
  assert.equal(kilitliMi(mac, Date.parse('2026-12-13T15:59:59Z')), false);
  assert.equal(kilitliMi(mac, Date.parse('2026-12-13T16:00:00Z')), true);
  assert.equal(kilitliMi({ tarih: null }, 0), false);
  assert.ok(tahminGecerli({ ev: 0, dep: 3 }));
  assert.ok(!tahminGecerli({ ev: -1, dep: 3 }));
  assert.ok(!tahminGecerli({ ev: 1.5, dep: 3 }));
  assert.ok(!tahminGecerli({ ev: 21, dep: 0 }));
});
