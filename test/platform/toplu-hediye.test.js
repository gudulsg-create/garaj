import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defter, topluHediye } from '../../src/platform/coin-mantik.js';

test('toplu hediyeler: her üyeye birer kez 1000 ve 2000 coin, veren yönetici', () => {
  const uyeler = { a: { ad: 'A' }, b: { ad: 'B', yonetici: true } }; const h = topluHediye(uyeler);
  assert.deepEqual(Object.values(h).filter((x) => x.u === 'a').map((x) => x.n), [1000, 2000]); assert.equal(Object.keys(h).length, 4); assert.ok(Object.values(h).every((x) => x.v === 'b' && x.z <= 1798052552949));
  const once = defter({}); const d = defter({ hediye: { ...h, ...topluHediye(uyeler) } });
  for (const u of ['a', 'b']) assert.equal(d.uye(u).bakiye, once.uye(u).bakiye + 3000);
  assert.deepEqual(topluHediye({}), {});
});
test('kişiye özel hediye yalnız o üyeye gider', () => {
  const uyeler = { u01: { ad: 'A', yonetici: true }, u03: { ad: 'B' } }; const h = Object.values(topluHediye(uyeler)); const kisi = h.filter((x) => x.n === 5000);
  assert.deepEqual(kisi.map((x) => x.u), ['u03']); assert.equal(kisi[0].v, 'u01'); const s = (l) => defter({ hediye: Object.fromEntries(l.map((x, i) => [i, x])) }); assert.equal(s(h).uye('u03').bakiye - s(h).uye('u01').bakiye, 5000);
});
test('düzeltme: 5000 hediyenin 3500ü geri alınır, bakiye eksiye düşmez, arada oynanan oyun geçerli kalır', () => {
  const uyeler = { u01: { ad: 'A', yonetici: true }, u03: { ad: 'B' } }; const hediye = topluHediye(uyeler); const d = defter({ hediye, uyeler, dokum: 'u03' });
  const e = d.satir.find((x) => x.t === 'duzeltme'); assert.equal(e.n, -3500); assert.equal(d.uye('u03').bakiye - defter({ hediye, uyeler }).uye('u01').bakiye, 1500 - 1200 + (d.satir.find((x) => x.t === 'gece')?.n ?? 0));
  assert.ok(defter({ uyeler }).uye('u03').bakiye >= 0); assert.equal(defter({ hediye, uyeler, dokum: 'u01' }).satir.some((x) => x.t === 'duzeltme'), false);
});
