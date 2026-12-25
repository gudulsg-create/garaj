import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kapaliMasa, iadeMasa, KALKTI } from '../../src/platform/kapali-masa.js';
import { defter, ayrilan } from '../../src/platform/coin-mantik.js';
import { oyunlari } from '../../src/platform/turnuva-mantik.js';
import { OYUN_EMOJI } from '../../src/platform/tehlike.js';

test('İstif ve Antep Turu kapalı; salonda, yardımda ve ana sayfada geçmez', () => {
  for (const o of ['istif', 'antep', 'poker', 'zar']) assert.ok(kapaliMasa(o), o); for (const o of ['pisti', 'kapak', 'tombala', undefined]) assert.ok(!kapaliMasa(o), String(o));
  assert.equal(OYUN_EMOJI.istif, undefined); assert.equal(OYUN_EMOJI.antep, undefined);
  for (const f of ['salon', 'nasil', 'ana']) assert.doesNotMatch(readFileSync(new URL(`../../src/platform/${f}.js`, import.meta.url), 'utf8'), /istif|antep/i, f);
});
test('yarım kalan masanın coini geri döner, bitmiş masanın sonucu değişmez', () => {
  const m = (oyun, z, sonuc) => ({ oyun, bahis: 200, ek: 8, sure: 60, kurucu: 'a', z: z - 5, oyuncu: { 0: { u: 'a' }, 1: { u: 'b' } }, basla: { z }, ...(sonuc ? { sonuc: { pay: sonuc, z: z + 99 } } : {}) });
  const d = (x) => { const D = defter({ kmasalar: { m: x }, simdi: KALKTI + 9999 }); return ['a', 'b'].map((u) => D.uye(u).bakiye); }; const Z = KALKTI - 60000;
  assert.deepEqual(d(m('antep', Z)), [1000, 1000]); assert.deepEqual(d(m('istif', KALKTI + 5)), [1000, 1000]); assert.deepEqual(d(m('istif', Z, { a: 400, b: 0 })), [1200, 800]);
  assert.deepEqual(d(m('kapak', Z)), [800, 800]); assert.deepEqual(d(m('antep', KALKTI - 3 * 86400000)), [800, 800]); assert.ok(!iadeMasa('poker', Z));
  const acik = { ...m('antep', Z) }; delete acik.basla; assert.equal(ayrilan({}, 'a', { m: acik }), 0);
});
test('turnuva sırasında İstif yok, oynanmış ve kaydı açık turnuvaların oyunu değişmedi', () => {
  assert.deepEqual([101, 102, 103, 104, 105, 106].map((n) => oyunlari(n)[0]), ['penalti', 'pisti', 'kapak', 'tombala', 'penalti', 'pisti']); assert.deepEqual(oyunlari(1), ['pisti', 'kapak']);
  for (let n = 1; n < 100; n++) for (const k of [n, n + 100]) assert.ok(oyunlari(k).every((o) => !kapaliMasa(o)), String(k));
});
