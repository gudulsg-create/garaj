import test from 'node:test';
import assert from 'node:assert/strict';
import { kmasaOynat, masaSuresi, sureliMi, SURESIZ, SUDOKU_SURE } from '../../src/masa/kmasa-mantik.js';
import { botAgaci, botDurumu, botIsi, agacYaz } from '../../src/masa/bot-masa.js';

const GUN = 86400_000; const m = (ek) => ({ oyun: 'sudoku', bahis: 50, ek: 1, basla: { z: 1000 }, oyuncu: { 0: { u: 'a' }, 1: { u: 'b' } }, ...ek });
test('süresiz sudoku masası 30 dakikada bitmez, kimse çözemezse 7 gün sonra coinler iade edilir', () => {
  assert.equal(masaSuresi(m({ sure: SURESIZ })), SURESIZ); assert.equal(masaSuresi(m({ sure: SUDOKU_SURE })), SUDOKU_SURE); assert.equal(masaSuresi(m({ sure: 60 })), SUDOKU_SURE, 'eski kayıt'); assert.equal(masaSuresi({ oyun: 'tavla', sure: 120 }), 120);
  assert.equal(masaSuresi({ oyun: 'lingo', sure: SURESIZ }) === SURESIZ, false, 'yalnız sudoku süresiz olur'); assert.equal(sureliMi(m({ sure: SURESIZ })), false); assert.equal(sureliMi(m({ sure: SUDOKU_SURE })), true);
  const son = (sure, z) => kmasaOynat('q', m({ sure }), [{ u: 'a', h: 'x|0', z }]).s.bitti; assert.equal(son(SURESIZ, 1000 + 3 * GUN), null); assert.equal(son(SUDOKU_SURE, 1000 + SUDOKU_SURE * 1000).neden, 'suredoldu'); assert.deepEqual(son(SURESIZ, 1000 + 7 * GUN).pay, [50, 50]);
});
test('tek başına sudoku: bot yok, çözünce biter, kalkınca yarım kalır', () => {
  const kur = () => botAgaci('tek1', { oyun: 'sudoku', bahis: 0, ek: 1, bot: 0, sure: SURESIZ }, { id: 'ben', ad: 'Ben' }, 1000);
  const a = kur(); assert.deepEqual(Object.values(a.masa.tek1.oyuncu).map((x) => x.u), ['ben']); assert.equal(a.masa.tek1.sure, SURESIZ); assert.equal(botIsi(a, 'tek1', () => {}, () => 5000), null);
  const { s } = botDurumu(a, 'tek1'); assert.equal(s.n, 1); agacYaz(a, 'hamle/tek1/0', { u: 'ben', h: `b|${s.cozum.join('')}`, z: 9000 }, 9000); assert.deepEqual(botDurumu(a, 'tek1').s.bitti.kazanan, [0]);
  const b = kur(); agacYaz(b, 'hamle/tek1/0', { u: 'ben', h: 'q', z: 9000 }, 9000); const { bitti } = botDurumu(b, 'tek1').s; assert.deepEqual(bitti.kazanan, []); assert.equal(bitti.neden, 'yarim');
});
test('botlu sudoku süre verilmezse yine 30 dakika', () => { assert.equal(botAgaci('x', { oyun: 'sudoku', bahis: 0, ek: 1, bot: 2 }, { id: 'ben' }, 1).masa.x.sure, SUDOKU_SURE); });
