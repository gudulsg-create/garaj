import { test } from 'node:test';
import assert from 'node:assert/strict';
import { macSonucu, tahminPuani, puanTablosu, kilitliMi, tahminGecerli } from '../../src/platform/tahmin.js';

test('macSonucu: 1 ev kazanır, X berabere, 2 deplasman kazanır', () => {
  assert.equal(macSonucu({ ev: 2, dep: 1 }), '1');
  assert.equal(macSonucu({ ev: 1, dep: 1 }), 'X');
  assert.equal(macSonucu({ ev: 0, dep: 3 }), '2');
  assert.equal(macSonucu(null), null);
});

test('tahminPuani: doğru tahmin 1, yanlış 0, oynanmamış null', () => {
  assert.equal(tahminPuani({ sonuc: '1' }, { ev: 2, dep: 1 }), 1);
  assert.equal(tahminPuani({ sonuc: 'X' }, { ev: 2, dep: 1 }), 0);
  assert.equal(tahminPuani({ sonuc: 'X' }, { ev: 0, dep: 0 }), 1);
  assert.equal(tahminPuani({ sonuc: '2' }, null), null);
});

test('puanTablosu toplar ve sıralar', () => {
  const t = puanTablosu({ m1: { u1: { sonuc: '1' }, u2: { sonuc: 'X' } }, m2: { u2: { sonuc: 'X' } }, m3: { u1: { sonuc: '2' } } }, { m1: { ev: 2, dep: 1 }, m2: { ev: 1, dep: 1 } });
  assert.deepEqual(t, [{ uyeId: 'u1', puan: 1, dogru: 1, tahmin: 1 }, { uyeId: 'u2', puan: 1, dogru: 1, tahmin: 2 }]);
});

test('kilitliMi maç saatinde kilitlenir; tahminGecerli yalnız 1, X, 2', () => {
  const mac = { tarih: '2026-12-13T19:00:00+03:00' };
  assert.equal(kilitliMi(mac, Date.parse('2026-12-13T15:59:59Z')), false);
  assert.equal(kilitliMi(mac, Date.parse('2026-12-13T16:00:00Z')), true);
  for (const s of ['1', 'X', '2']) assert.ok(tahminGecerli({ sonuc: s }));
  for (const s of ['x', '0', '', null]) assert.ok(!tahminGecerli({ sonuc: s }));
});
