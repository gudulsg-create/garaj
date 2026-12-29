import test from 'node:test';
import assert from 'node:assert/strict';
import { sabitDuyuru } from '../../src/platform/duyuru-mantik.js';
import { bildirimListesi } from '../../src/platform/bildirimler-mantik.js';

const an = (s) => Date.parse(`2026-12-27T${s}:00+03:00`);
test('lig duyurusu takım seçimi kapanana kadar iki saati de söyler', () => {
  const d = sabitDuyuru(an('15:30')); assert.equal(d.href, '#lig'); assert.match(d.baslik, /bu akşam 20\.30/); assert.match(d.alt, /18\.00/); assert.match(d.alt, /öne çekildi/);
});
test('takım seçimi kapanınca seçim yazısı kalkar, ilk maçlar başlayınca duyuru kendiliğinden iner', () => {
  const d = sabitDuyuru(an('18:00')); assert.match(d.baslik, /20\.30/); assert.doesNotMatch(d.alt, /18\.00/); assert.match(d.alt, /kadro/i); assert.ok(sabitDuyuru(an('20:29'))); assert.equal(sabitDuyuru(an('20:30')), null);
});
test('sabit duyuru bildirimlerin en üstünde durur, açık maçın bile', () => {
  const l = bildirimListesi({ duyuru: sabitDuyuru(an('15:30')), mac: { baslik: 'Maçın başladı', alt: '', acik: true }, sohbet: 1 }); assert.deepEqual(l.map((x) => x.tur), ['duyuru', 'mac', 'sohbet']); assert.equal(l[0].href, '#lig'); assert.ok(l[0].dugme);
});
test('altyapı duyurusu gençler geldikten sonra çıkar, iki maç günü durur, kişi adı taşımaz', () => {
  const z = (x) => Date.parse(`${x}:00+03:00`); assert.equal(sabitDuyuru(z('2026-12-28T23:44')), null); const d = sabitDuyuru(z('2026-12-28T23:50')); assert.equal(d.href, '#lig'); assert.match(d.baslik, /[Aa]ltyapı/); assert.match(d.alt, /Lig sekmesi/); assert.ok(sabitDuyuru(z('2026-12-30T20:29'))); assert.notEqual(sabitDuyuru(z('2026-12-30T20:30'))?.id, d.id); assert.equal(d.bas, undefined);
});
test('Türkiye Kupası duyurusu ön elemeye kadar tarihi söyler, her kuradan sonra iki gün çıkar, final gününü hatırlatır', () => {
  const z = (x) => sabitDuyuru(Date.parse(`${x}:00+03:00`)); assert.match(z('2026-12-30T20:31').baslik, /Türkiye Kupası/); assert.match(z('2026-12-30T20:31').alt, /4 Ocak 20\.30/); assert.ok(z('2027-01-04T20:29')); 
  for (const [gun, son, ad] of [['2027-01-04', '2027-01-06', /son 16/i], ['2027-01-12', '2027-01-14', /çeyrek final/i], ['2027-01-21', '2027-01-23', /yarı final/i], ['2027-01-29', '2027-01-31', /final/i]]) { const d = z(`${gun}T20:35`); assert.match(d.baslik, ad); assert.match(d.alt, /Lig sekmesi/); assert.ok(z(`${son}T20:29`)); assert.equal(z(`${son}T20:31`), null); }
  assert.match(z('2027-02-06T12:00').baslik, /finali bu akşam/); assert.equal(z('2027-02-06T20:30'), null);
});
