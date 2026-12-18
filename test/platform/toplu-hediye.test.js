import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defter, topluHediye } from '../../src/platform/coin-mantik.js';

test('toplu hediye: her üyeye bir kez 1000 coin, veren yönetici', () => {
  const uyeler = { a: { ad: 'A' }, b: { ad: 'B', yonetici: true } }; const h = topluHediye(uyeler);
  assert.equal(Object.keys(h).length, 2); assert.ok(Object.values(h).every((x) => x.n === 1000 && x.v === 'b' && x.z === 1797629195162));
  const once = defter({}); const d = defter({ hediye: { ...h, ...topluHediye(uyeler) } });
  for (const u of ['a', 'b']) assert.equal(d.uye(u).bakiye, once.uye(u).bakiye + 1000);
  assert.deepEqual(topluHediye({}), {});
});
