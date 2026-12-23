import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defter, BASLANGIC } from '../../src/platform/coin-mantik.js';

const Z = 1798053675515; const uyeler = { a: { ad: 'A' }, b: { ad: 'B' }, c: { ad: 'C' }, d: { ad: 'D' } }; const h = (u, n, z = Z - 1000) => ({ u, n, v: 'a', z });
test('bu geceye özel: 3000 altı 3000 olur, 3000 ve üstüne 1200 eklenir, bir kez', () => {
  const s = defter({ uyeler, hediye: { 1: h('b', 1999), 2: h('c', 2000), 3: h('d', 4000) }, dokum: 'a', simdi: Z + 5 });
  assert.equal(s.uye('a').bakiye, 3000); assert.equal(s.uye('b').bakiye, 3000); assert.equal(s.uye('c').bakiye, 4200); assert.equal(s.uye('d').bakiye, BASLANGIC + 4000 + 1200); assert.deepEqual(s.satir.map((x) => [x.t, x.n]), [['gece', 3000 - BASLANGIC]]);
});
test('bu geceye özel: hediyeden sonraki kazanç ve harcama değişmeden işler, üye listesi yoksa bir şey olmaz', () => {
  assert.equal(defter({ uyeler, hediye: { 1: h('a', 500, Z + 1000) }, simdi: Z + 5000 }).uye('a').bakiye, 3500); assert.equal(defter({ simdi: Z + 5000 }).uye('a').bakiye, BASLANGIC);
});
