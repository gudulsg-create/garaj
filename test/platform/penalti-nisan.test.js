import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nisanOku } from '../../src/platform/penalti-ekran.js';

const kutu = { left: 100, top: 200, width: 104, height: 104 };
test('nişan: ortası 4-4, kenarlar 0–8 arasında', () => {
  assert.deepEqual(nisanOku(kutu, 152, 252), [4, 4]);
  for (const [x, y] of [[-900, -900], [900, 252], [152, 900], [100, 200]]) for (const v of nisanOku(kutu, x, y)) assert.ok(Number.isInteger(v) && v >= 0 && v <= 8, `${x},${y}: ${v}`);
});
test('nişan: ekran yenilenince kalkan topun boyu 0 olur, bozuk nişan çıkmaz (Ek–Sarıbaba maçı)', () => {
  assert.equal(nisanOku({ left: 0, top: 0, width: 0, height: 0 }, 180, 600), null);
  assert.equal(nisanOku(kutu, undefined, 252), null);
});
