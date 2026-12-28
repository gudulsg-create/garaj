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
  const z = (x) => Date.parse(`${x}:00+03:00`); assert.equal(sabitDuyuru(z('2026-12-28T23:44')), null); const d = sabitDuyuru(z('2026-12-28T23:50')); assert.equal(d.href, '#lig'); assert.match(d.baslik, /[Aa]ltyapı/); assert.match(d.alt, /Lig sekmesi/); assert.ok(sabitDuyuru(z('2026-12-30T20:29'))); assert.equal(sabitDuyuru(z('2026-12-30T20:30')), null); assert.equal(d.bas, undefined);
});
