import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defter } from '../../src/platform/coin-mantik.js';
import { turAdi, girisAdi } from '../../src/oyunlar/ucus/tur.js';

test('uçuş oyunlarında günlük giriş sınırı yok', () => {
  const a = 1798070400000; const kasa = {}; const turlar = {}; // aynı gün içinde 300 uçuş, iki oyunda
  for (const o of ['yi', 'gp']) for (let n = 1; n <= 150; n++) { const t = turAdi(o, n); const z = a + n * 60_000; turlar[t] = { n, a: z, k: z + 6000 }; for (const y of [1, 2]) kasa[girisAdi(t, y)] = { o, t, b: 10, hedef: 101, z: z + y }; }
  const hediye = { h: { u: 'x', n: 9000, v: 'x', z: a - 1 } }; const d = defter({ kasa: { x: kasa }, turlar, hediye, simdi: a + 80_000_000 }); assert.equal(Object.keys(d.kasa.x).length, 600);
});
