import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as Y from '../../src/masa/yuzbir.js';
import { KMASA } from '../../src/masa/kmasa-mantik.js';

const OK = { r: 3, n: 5 };
const oyunda = (ek, ek2 = {}) => ({ ...Y.yuzbirKur({ ilk: 0, bahis: 100, ek }), faz: 'oyna', okey: OK, cekti: true, p: 5, tas: [['0-0'], ['1-0', '1-1'], ['2-0', '2-1'], ['3-0', '3-1']], ...ek2 });

test('101 masasında tekli ve eşli seçilir', () => {
  assert.deepEqual(KMASA.yuzbir.ek, [[1, 'Tekli'], [2, 'Eşli']]);
  assert.equal(Y.yuzbirKur({ ilk: 0, bahis: 100, ek: 1 }).esli, false); assert.equal(Y.yuzbirKur({ ilk: 0, bahis: 100, ek: 2 }).esli, true);
  assert.deepEqual(Y.yuzbirTakim(Y.yuzbirKur({ ek: 2 }), 1), [1, 3]); assert.deepEqual(Y.yuzbirTakim(Y.yuzbirKur({ ek: 1 }), 1), [1]);
});

test('eşli: elini bitirenin karşısındaki eşi de kazanır, coin ikiye bölünür', () => {
  const s = oyunda(2); Y.yuzbirUygula(s, 0, 't|0-0', () => 7);
  assert.deepEqual(s.bitti.kazanan, [0, 2]); assert.deepEqual(s.bitti.pay, [200, 0, 200, 0]);
  const t = oyunda(1); Y.yuzbirUygula(t, 0, 't|0-0', () => 7); assert.deepEqual(t.bitti.pay, [400, 0, 0, 0]);
});

test('eşli: ortada taş bitince iki eşin cezası toplanır, az olan takım kazanır', () => {
  // değer: taş adının son hanesi + 1 → 0-0:1 ... (okey değil)
  const deger = (_, r) => ({ '0-0': 0, '0-1': 1, '1-0': 2, '1-1': 3, '2-0': 4, '2-1': 5, '3-0': 6, '3-1': 7 })[r];
  const s = { ...oyunda(2), faz: 'say', sira: -1, acti: ['seri', 'seri', 'seri', 'seri'], tas: [['0-0', '0-1'], ['1-0'], ['2-0', '2-1'], ['3-0']] };
  // cezalar: 0→1+2=3, 1→3, 2→5+6=11, 3→7 ; takım A (0,2)=14, takım B (1,3)=10
  Y.yuzbirIlerle(s, { deste: () => true, deger }); assert.deepEqual(s.ceza, [3, 3, 11, 7]);
  assert.deepEqual(s.bitti.kazanan, [1, 3]); assert.deepEqual(s.bitti.pay, [0, 200, 0, 200]);
});

test('eşli: bir takımın iki oyuncusu da düşerse karşı takım kazanır; biri düşünce oyun sürer', () => {
  const s = oyunda(2); Y.yuzbirDus(s, 1); assert.equal(s.bitti, null);
  Y.yuzbirDus(s, 3); assert.deepEqual(s.bitti.kazanan, [0, 2]); assert.deepEqual(s.bitti.pay, [200, 0, 200, 0]);
});

test('eşli: elini bitiren eşi masadan düşmüşse coinin hepsi bitirene gider', () => {
  const s = oyunda(2); Y.yuzbirDus(s, 2); Y.yuzbirUygula(s, 0, 't|0-0', () => 7);
  assert.deepEqual(s.bitti.kazanan, [0]); assert.deepEqual(s.bitti.pay, [400, 0, 0, 0]);
});
