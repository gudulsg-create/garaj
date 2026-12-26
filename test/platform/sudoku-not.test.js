import test from 'node:test';
import assert from 'node:assert/strict';
import { notBos, notDegistir, notHtml, notOku, notlariDuzelt } from '../../src/platform/sudoku-not.js';

test('orta ve köşe notu ayrı tutulur, ikinci basış o notu siler', () => {
  let n = notBos(); n = notDegistir(n, 'orta', 5); n = notDegistir(n, 'kose', 5); n = notDegistir(n, 'orta', 2); assert.deepEqual(n, { orta: [2, 5], kose: [5] });
  n = notDegistir(n, 'orta', 5); assert.deepEqual(n, { orta: [2], kose: [5] }); assert.deepEqual(notBos(), { orta: [], kose: [] });
});
test('her karenin notu kendine aittir', () => { const l = [notBos(), notBos()]; l[0] = notDegistir(l[0], 'kose', 1); assert.deepEqual(l[1], notBos()); });
test('köşe notları önce dört köşeye dağılır, dokuzu da ayrı yere oturur', () => {
  let n = notBos(); for (let d = 1; d <= 9; d++) n = notDegistir(n, 'kose', d); const yer = [...notHtml(n).matchAll(/grid-area:(\d)\/(\d)/g)].map((x) => x[1] + x[2]); assert.deepEqual(yer.slice(0, 4), ['11', '13', '31', '33']); assert.equal(new Set(yer).size, 9);
});
test('boş not çizilmez; ekran okuyucu ikisini ayrı okur', () => { assert.equal(notHtml(notBos()), ''); assert.equal(notOku(notBos()), ''); assert.equal(notOku({ orta: [1, 2], kose: [7] }), ', orta not 1 2, köşe not 7'); });
test('notlar sayfa yenilenince geri gelir, bozuk kayıt boş sayılır', () => {
  const l = Array.from({ length: 81 }, notBos); l[4] = notDegistir(notDegistir(l[4], 'orta', 3), 'kose', 7); assert.deepEqual(notlariDuzelt(JSON.parse(JSON.stringify(l))), l);
  for (const x of [null, [], 'x', Array(81).fill({ orta: '<b>', kose: [0, 12, 'a'] })]) assert.deepEqual(notlariDuzelt(x), Array.from({ length: 81 }, notBos));
});
