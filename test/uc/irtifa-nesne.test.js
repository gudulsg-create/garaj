import { test } from 'node:test';
import assert from 'node:assert/strict';
import { yukselti, yol } from '../../src/oyunlar/irtifa/irtifa-uc.js';
import { NESNE } from '../../src/platform/nesne-uc.js';

test('irtifa arazisi dikişsiz tekrarlar, pist çevresi düzdür, yol geri gitmez', () => {
  for (const z of [-100, -300, -700, -1000]) assert.ok(Math.abs(yukselti(0, z) - yukselti(900, z)) < 1e-6, `z ${z}`);
  for (const x of [0, 200, 777]) assert.equal(yukselti(x, 0), 0);
  let o = -1; for (let s = 0; s < 60; s += 0.1) { const y = yol(s); assert.ok(y > o); o = y; }
});
test('parti nesneleri: her parçanın her anda sayısal bir duruşu var', () => {
  for (const [ad, n] of Object.entries(NESNE)) {
    const p = n.parca(); for (const v of Object.values(p)) assert.ok(v.length > 0 && v.every(Number.isFinite), ad);
    for (const t of [0, 0.7, 1.3, 9.9]) { const d = n.diz(t); assert.deepEqual(Object.keys(d).sort(), Object.keys(p).sort(), ad); for (const v of Object.values(d)) for (const x of Array.isArray(v) ? v : [{ m: v }]) assert.ok([...x.m].every(Number.isFinite), ad); }
  }
});
