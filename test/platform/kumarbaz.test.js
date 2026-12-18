import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defter, haftaNo, haftaBas, KUMARBAZ_ODUL, ODUL_BASLA } from '../../src/platform/coin-mantik.js';

const SALI = Date.parse('2026-12-15T00:00:00+03:00'); const GUN = 86400000;
const masa = (kurucu, uye, bahis, zaman, kazanan) => ({ oyun: 'dama', kurucu, bahis, sure: 600, katilim: { uye, zaman }, sonuc: { kazanan, zaman: zaman + 60_000 } });
const SONRAKI = SALI + 7 * GUN;

test('hafta salı 00:00 (TR) başlar, pazartesi 23:59 biter', () => {
  assert.equal(haftaNo(SALI), ODUL_BASLA);
  assert.equal(haftaNo(SALI - 1), ODUL_BASLA - 1);
  assert.equal(haftaNo(SONRAKI - 1), ODUL_BASLA);
  assert.equal(haftaNo(SONRAKI), ODUL_BASLA + 1);
  assert.equal(haftaBas(ODUL_BASLA), SALI);
});

test('hafta bitince en çok net coin kazanana 1500 coin ödül verilir', () => {
  const masalar = { m1: masa('a', 'b', 300, SALI + GUN, 'a'), m2: masa('c', 'b', 100, SALI + 2 * GUN, 'c') };
  const once = defter({ masalar, simdi: SONRAKI - 1 });
  assert.equal(once.uye('a').bakiye, 1300); assert.equal(once.son, null);
  const d = defter({ masalar, simdi: SONRAKI + 5 });
  assert.equal(KUMARBAZ_ODUL, 1500);
  assert.deepEqual([d.uye('a').bakiye, d.uye('b').bakiye, d.uye('c').bakiye], [1300 + 1500, 600, 1100]);
  assert.deepEqual(d.son, { hafta: ODUL_BASLA, kazananlar: ['a'], n: 300, bas: SALI, bit: SONRAKI });
  assert.deepEqual(d.kupa, { a: 1 });
});

test('günlük hak ve yönetici hediyesi kazanç sayılmaz', () => {
  const d = defter({ hediye: { h: { u: 'b', n: 5000, v: 'y', z: SALI + GUN } }, masalar: { m: masa('a', 'c', 50, SALI + GUN, 'a') }, simdi: SONRAKI + 5 });
  assert.deepEqual(d.son.kazananlar, ['a']);
});

test('eşitlikte hepsi ödül alır; kimse kârda değilse kumarbaz yok', () => {
  const es = defter({ masalar: { m1: masa('a', 'c', 100, SALI + GUN, 'a'), m2: masa('b', 'c', 100, SALI + GUN, 'b') }, simdi: SONRAKI + 5 });
  assert.deepEqual(es.son.kazananlar, ['a', 'b']); assert.deepEqual([es.uye('a').bakiye, es.uye('b').bakiye], [2600, 2600]);
  const yok = defter({ masalar: { m: masa('a', 'b', 100, SALI + GUN, 'berabere') }, simdi: SONRAKI + 5 });
  assert.equal(yok.son, null); assert.deepEqual(yok.kupa, {});
});

test('ödül sonraki haftanın kazancına sayılmaz; kupalar birikir; özellikten önceki haftalar ödüllenmez', () => {
  const masalar = { eski: masa('b', 'c', 400, SALI - 3 * GUN, 'b'), m1: masa('a', 'b', 100, SALI + GUN, 'a'), m2: masa('a', 'c', 10, SONRAKI + GUN, 'a') };
  const d = defter({ masalar, simdi: SONRAKI + 7 * GUN + 5 });
  assert.deepEqual(d.kupa, { a: 2 }); assert.equal(d.son.n, 10); assert.equal(d.son.hafta, ODUL_BASLA + 1);
  assert.equal(d.uye('a').bakiye, 1110 + 2 * 1500);
});

test('ödül coin dökümünde ayrı satır olarak görünür', () => {
  const d = defter({ masalar: { m: masa('a', 'b', 100, SALI + GUN, 'a') }, simdi: SONRAKI + 5, dokum: 'a' });
  assert.deepEqual(d.satir.at(-1), { z: SONRAKI, t: 'odul', id: `k${ODUL_BASLA}`, n: 1500, b: 2600 });
});
