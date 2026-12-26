import test from 'node:test';
import assert from 'node:assert/strict';
import { macAyrintisi, macAyir } from '../../src/platform/mac-mantik.js';

test('maç ayrıntısında yalnız bilinen bilgi yazar', () => {
  assert.deepEqual(macAyrintisi({}, null), []); assert.deepEqual(macAyrintisi({ stadyum: 'Rams Park' }, undefined), [['Stadyum', 'Rams Park']]);
  assert.deepEqual(macAyrintisi({ stadyum: 'A', hakem: 'B' }, { derece: 7, durum: 'Kapalı', yagis: 40, ruzgar: 12 }).map(([a, b]) => `${a}: ${b}`), ['Stadyum: A', 'Hakem: B', 'Hava: 7°C, Kapalı, yağış %40, rüzgar 12 km/s']);
  assert.match(macAyrintisi({}, { derece: 7, durum: 'Açık', yagis: null, ruzgar: 3 })[0][1], /^7°C, Açık, rüzgar/);
});
test('maçlar gelecek ve geçmiş diye ayrılır; başlayan maç üç saat daha gelecekte durur', () => {
  const t = Date.parse('2027-01-15T20:00:00+03:00'); const m = (macId, tarih, skor) => ({ macId, tarih, skor });
  const { gelecek, gecmis } = macAyir({ maclar: [m('a', '2027-01-10T20:00:00+03:00', { ev: 1, dep: 0 }), m('b', '2027-01-15T18:00:00+03:00'), m('c', null), m('d', '2027-01-15T12:00:00+03:00'), m('e', '2027-01-20T20:00:00+03:00')], sonuclar: { e: { ev: 0, dep: 0 } } }, t);
  assert.deepEqual(gelecek.map((x) => x.macId), ['b', 'c']); assert.deepEqual(gecmis.map((x) => x.macId), ['e', 'd', 'a']);
});
