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
