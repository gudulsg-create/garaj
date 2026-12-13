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

test('haftaPenceresi: son salı 00:00 (TR) öncesindeki 7 gün', async () => {
  const { haftaPenceresi } = await import('../../src/platform/tahmin.js');
  // 16 Aralık 2026 Çarşamba 10:00 TR → pencere 8 Ara Salı 00:00 – 15 Ara Salı 00:00
  const p = haftaPenceresi(Date.parse('2026-12-16T10:00:00+03:00'));
  assert.equal(new Date(p.bas).toISOString(), '2026-12-07T21:00:00.000Z');
  assert.equal(new Date(p.bit).toISOString(), '2026-12-14T21:00:00.000Z');
  // Salı 00:30 → yeni hafta açıklanmış olur
  const q = haftaPenceresi(Date.parse('2026-12-15T00:30:00+03:00'));
  assert.equal(new Date(q.bit).toISOString(), '2026-12-14T21:00:00.000Z');
  // Pazartesi 23:30 → hâlâ bir önceki pencere
  const r = haftaPenceresi(Date.parse('2026-12-14T23:30:00+03:00'));
  assert.equal(new Date(r.bit).toISOString(), '2026-12-07T21:00:00.000Z');
});

test('haftaninKumarbazi: penceredeki maçlarda en çok doğru; eşitlikte hepsi; yoksa null', async () => {
  const { haftaninKumarbazi } = await import('../../src/platform/tahmin.js');
  const maclar = [
    { macId: 'a', tarih: '2026-12-13T19:00:00+03:00' },
    { macId: 'b', tarih: '2026-12-14T20:00:00+03:00' },
    { macId: 'c', tarih: '2026-12-06T19:00:00+03:00' }, // önceki hafta
  ];
  const sonuclar = { a: { ev: 2, dep: 0 }, b: { ev: 1, dep: 1 }, c: { ev: 0, dep: 1 } };
  const tahminler = { a: { u1: { sonuc: '1' }, u2: { sonuc: '1' }, u3: { sonuc: '2' } }, b: { u1: { sonuc: 'X' }, u2: { sonuc: '1' } }, c: { u3: { sonuc: '2' } } };
  const simdi = Date.parse('2026-12-16T10:00:00+03:00');
  assert.deepEqual(haftaninKumarbazi(maclar, sonuclar, tahminler, simdi).kazananlar, ['u1']);
  assert.equal(haftaninKumarbazi(maclar, sonuclar, tahminler, simdi).dogru, 2);
  const esit = { a: { u1: { sonuc: '1' }, u2: { sonuc: '1' } } };
  assert.deepEqual(haftaninKumarbazi(maclar, sonuclar, esit, simdi).kazananlar, ['u1', 'u2']);
  assert.equal(haftaninKumarbazi(maclar, sonuclar, { a: { u1: { sonuc: 'X' } } }, simdi), null);
});
