// Magazin olayları: son tamamlanan gecenin (06.00–06.00) coin hareketleri, yalnız kayıtlardan.
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { sonGece, magazinOlaylari } from '../../src/platform/magazin-mantik.js';
const an = (x) => Date.parse(`2027-01-${x}:00+03:00`); const uyeler = { a: {}, b: {}, c: {} };
const uc = (z, bahis, odeme, ek = {}) => ({ o: 'gp', bahis, odeme, bitti: true, z, ...ek });
const veri = (ek = {}) => ({ uyeler, masalar: {}, kmasalar: {}, defter: { kasa: {}, masa: {}, kupon: {} }, ...ek });

test('gece sabah altıda biter; bitmemiş gece haber olmaz', () => {
  const g = sonGece(an('02T09:00')); assert.deepEqual([g.bas, g.bit, g.once], [an('01T06:00'), an('02T06:00'), false]); const h = sonGece(an('02T01:30')); assert.equal(h.bit, an('01T06:00')); assert.equal(h.once, true);
});
test('uçuşlarda kişi ve oyun başına net hesaplanır, en çok kaybeden ve kazanan çıkar', () => {
  const d = veri(); d.defter.kasa = { a: { 1: uc(an('01T23:00'), 1000, 0), 2: uc(an('02T01:00'), 800, 0), 3: uc(an('02T01:10'), 500, 900), 4: uc(an('02T07:00'), 1000, 0) }, b: { 1: uc(an('01T22:00'), 500, 2500) }, c: { 1: uc(an('01T22:00'), 100, 0), 2: uc(an('01T22:30'), 900, 900, { iade: true }), 3: uc(an('01T22:40'), 900, 0, { bitti: false }) } };
  const m = magazinOlaylari(d, an('02T10:00')); assert.equal(m.gece, true); assert.deepEqual(m.l.map((x) => [x.tur, x.u, x.oyun, x.n, x.kac]), [['kayip', 'a', 'Gece Postası', 1400, 3], ['kazanc', 'b', 'Gece Postası', 2000, 1]]);
});
test('gündüz oynanan oyun varsa “gece” denmez', () => { const d = veri(); d.defter.kasa = { a: { 1: uc(an('01T14:00'), 1000, 0) } }; assert.equal(magazinOlaylari(d, an('02T10:00')).gece, false); });
test('ikili masada kaybeden ve kazanan yazılır; geçersiz, berabere, turnuva ve coinsiz masa sayılmaz', () => {
  const ms = (ek) => ({ kurucu: 'a', katilim: { uye: 'b', zaman: an('01T21:00') }, bahis: 300, oyun: 'tavla', sonuc: { kazanan: 'b', zaman: an('01T21:30') }, ...ek }); const d = veri({ masalar: { m1: ms(), m2: ms({ bahis: 5000 }), m3: ms({ bahis: 900, sonuc: { kazanan: 'berabere', zaman: an('01T21:30') } }), m4: ms({ bahis: 900, tur: 't' }), m5: ms({ bahis: 0 }) } }); d.defter.masa = { m1: true, m3: true, m4: true, m5: true };
  const l = magazinOlaylari(d, an('02T10:00')).l; assert.equal(l.length, 1); assert.deepEqual([l[0].tur, l[0].u, l[0].r, l[0].n], ['masa', 'a', 'b', 300]);
});
test('sonuçlanan kupon o gecenin haberidir', () => {
  const k = (durum, yatir, odenen) => ({ id: 'k', yatir, odenen, durum, zaman: an('01T12:00'), ayak: [{ m: { tarih: '2027-01-01T20:00:00+03:00' } }] }); const d = veri(); d.defter.kupon = { h1: { a: [k('yatti', 400, 0)], b: [k('tuttu', 200, 1500), k('bekliyor', 900, 0)] } };
  assert.deepEqual(magazinOlaylari(d, an('02T10:00')).l.map((x) => [x.tur, x.u, x.n]), [['yatan', 'a', 400], ['tutan', 'b', 1300]]);
});
test('üyeler listesinde olmayan haber olmaz; hareket yoksa liste boştur', () => { const d = veri(); d.defter.kasa = { z: { 1: uc(an('01T23:00'), 1000, 0) } }; assert.deepEqual(magazinOlaylari(d, an('02T10:00')).l, []); });
