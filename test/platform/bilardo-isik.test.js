import { test } from 'node:test'; import assert from 'node:assert/strict';
import { GOLGE_YARI, LAMBALAR, topDizisi, delikDizisi, bilardoIsik } from '../../src/platform/bilardo-isik.js';
import { DELIK } from '../../src/masa/bilardo-fizik.js';
test('ışık hesabına giden toplar: masadakiler sahne yerinde, girenler yok sayılır, en çok 16', () => {
  const d = topDizisi([[50, 150], null, [10, 20, 0, 0]]); assert.equal(d.length, 64); assert.deepEqual([...d.slice(0, 4)], [0, 2.859999895095825, 50, 1]); assert.equal(d[7], 0); assert.deepEqual([...d.slice(8, 12)].map((x) => Math.round(x)), [-40, 3, -80, 1]); assert.equal(d[15], 0);
});
test('delikler gölgelendiriciye sahne yeriyle gider; deliksiz masada hiç delik açılmaz', () => { const d = delikDizisi(true); assert.equal(d.length, 18); assert.deepEqual([...d.slice(0, 2)].map((x) => x.toFixed(2)), [(DELIK[0][0] - 50).toFixed(2), (DELIK[0][1] - 100).toFixed(2)]); assert.ok(d[2] > 3); assert.ok([...delikDizisi(false)].every((x) => x === 0)); });
test('üç lamba masanın üstünde, uzun eksende sıralı; gölgelendirici motorun girdilerini kullanır', () => { assert.equal(LAMBALAR.length, 3); for (const [x, y, z] of LAMBALAR) assert.ok(x === 0 && y > 80 && Math.abs(z) < 100); const s = bilardoIsik(true).fs(''); for (const a of ['vN', 'vR', 'vW', 'vU', 'vG', 'uGoz', 'uGo', 'uTop[16]', 'uDel[6]', 'uLa[3]']) assert.ok(s.includes(a), a); assert.ok(s.startsWith('#version 300 es')); });
test('gölge levhası lambanın en eğik ışığında bile topun gölgesini içine alır', () => { const egim = Math.sqrt(1 - 0.42 ** 2) / 0.42; assert.ok(GOLGE_YARI >= 2 * 2.86 * egim, `${2 * 2.86 * egim}`); });
