import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tehlikeMesaji, tehlikeHtml, OYUN_EMOJI } from '../../src/platform/tehlike.js';

test('hak ve coin varken uyarı yok', () => {
  assert.equal(tehlikeMesaji({ hak: 5, elde: 500, enAz: 10 }), null);
});
test('günlük hak bitince tehlike uyarısı çıkar', () => {
  const m = tehlikeMesaji({ hak: 0, elde: 500, enAz: 10, tohum: 0 });
  assert.equal(m.tur, 'hak'); assert.match(m.baslik, /hakkın bitti/i); assert.ok(m.metin.length > 10);
});
test('coin en küçük bahse yetmeyince de çıkar', () => {
  assert.equal(tehlikeMesaji({ hak: 3, elde: 9, enAz: 10, tohum: 0 }).tur, 'coin');
});
test('metin tohuma göre değişir ama hep "Kumar oynamak böyle bir şey işte" der', () => {
  const l = [0, 1, 2, 3].map((t) => tehlikeMesaji({ hak: 0, elde: 0, enAz: 10, tohum: t }));
  assert.ok(new Set(l.map((m) => m.metin)).size > 1);
  for (const m of l) assert.match(tehlikeHtml(m), /Kumar oynamak böyle bir şey işte/);
});
test('html tehlike bandı ve uyarı rolü taşır; boş mesajda boş', () => {
  const h = tehlikeHtml(tehlikeMesaji({ hak: 0, elde: 0, enAz: 10, tohum: 0 }));
  assert.match(h, /class="tehlike"/); assert.match(h, /role="alert"/); assert.equal(tehlikeHtml(null), '');
});
test('salondaki her oyunun mini emojisi var', () => {
  for (const k of ['yuzbir', 'batak', 'pisti', 'tavla', 'tombala', 'satranc', 'dama', 'sudoku', 'penalti', 'kapak', 'bilardo', 'lingo', 'kelimeislem']) assert.ok(OYUN_EMOJI[k], k);
  for (const k of ['poker','zar','istif','antep','slot','rulet','blackjack','irtifa']) assert.equal(OYUN_EMOJI[k],undefined);
});
