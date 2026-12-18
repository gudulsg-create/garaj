import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defter, gunNo, ayrilan } from '../../src/platform/coin-mantik.js';

const T = Date.parse('2026-12-16T10:00:00+03:00'); const g = gunNo(T);
const masa = (bahis, zaman, sonuc, ek = {}) => ({ oyun: 'dama', kurucu: 'a', bahis, sure: 600, katilim: { uye: 'b', zaman }, ...(sonuc ? { sonuc } : {}), ...ek });

test('gün Türkiye saatine göre değişir', () => {
  assert.equal(gunNo(Date.parse('2026-12-15T23:59:59+03:00')) + 1, gunNo(Date.parse('2026-12-16T00:00:00+03:00')));
});
test('1.000 ile başlanır, her gün +100 birikir, yanlış güne yazılan hak sayılmaz', () => {
  const d = defter({ gunluk: { a: { [g]: T, [g + 1]: T + 86400000, [g + 5]: T } } });
  assert.deepEqual([d.uye('a').bakiye, d.uye('b').bakiye], [1200, 1000]);
});
test('masa: coin ortaya konur, kazanan ikisini alır, beraberlikte iade', () => {
  assert.deepEqual(defter({ masalar: { m: masa(300, T) } }).uye('a'), { bakiye: 700, oyunda: 300 });
  const k = defter({ masalar: { m: masa(300, T, { kazanan: 'b', zaman: T + 9 }) } }); assert.deepEqual([k.uye('a').bakiye, k.uye('b').bakiye, k.uye('b').oyunda], [700, 1300, 0]);
  const e = defter({ masalar: { m: masa(300, T, { kazanan: 'berabere', zaman: T + 9 }) } }); assert.deepEqual([e.uye('a').bakiye, e.uye('b').bakiye], [1000, 1000]);
});
test('coini yetmeyen masa coinsiz sayılır; kazanılan coinle sonra oynanır', () => {
  const d = defter({ masalar: { m1: masa(900, T, { kazanan: 'a', zaman: T + 50 }), m2: masa(900, T + 10), m3: masa(50, T + 99) } });
  assert.deepEqual(d.masa, { m1: true, m2: false, m3: true }); assert.deepEqual([d.uye('a').bakiye, d.uye('b').bakiye], [1850, 50]);
});
test('toplam coin yalnız günlük hakla artar', () => {
  const d = defter({ gunluk: { a: { [g]: T } }, masalar: { x: masa(100, T + 1, { kazanan: 'a', zaman: T + 5 }), y: masa(70, T + 2, { kazanan: 'b', zaman: T + 6 }) } });
  assert.equal(d.uye('a').bakiye + d.uye('b').bakiye, 2100);
});
test('açık masaya ayrılan coin', () => { assert.equal(ayrilan({ x: { kurucu: 'a', bahis: 50 }, y: { kurucu: 'a', bahis: 70, iptal: 1 }, z: masa(90, T) }, 'a'), 50); });
test('çok kişilik masa: paylar ortadaki coine eşitse dağıtılır, değilse iade', () => {
  const m = (sonuc) => ({ oyun: 'poker', bahis: 200, ek: 5, sure: 60, kurucu: 'a', z: T, oyuncu: { 0: { u: 'a' }, 1: { u: 'b' }, 2: { u: 'c' } }, basla: { z: T + 5 }, ...(sonuc ? { sonuc: { pay: sonuc, neden: 'fis', z: T + 99 } } : {}) }); const b = (x) => ['a', 'b', 'c'].map((u) => defter({ kmasalar: { k: m(x) } }).uye(u).bakiye);
  assert.deepEqual(b(), [800, 800, 800]); assert.deepEqual(b({ a: 450, c: 150 }), [1250, 800, 950]); assert.deepEqual(b({ a: 9999 }), [1000, 1000, 1000]); assert.equal(ayrilan({}, 'b', { k: { ...m(), basla: undefined } }), 0);
  assert.equal(ayrilan({}, 'b', { k: { ...m(), oyun: 'batak', basla: undefined } }), 200);
});
test('yöneticinin verdiği coin bakiyeye eklenir, bozuk kayıt sayılmaz', () => {
  const d = defter({ hediye: { a1: { u: 'a', n: 1000, v: 'y', z: T }, a2: { u: 'a', n: 2.5, v: 'y', z: T }, a3: { u: 'a', n: -500, v: 'y', z: T }, a4: { u: 'a', n: 99999, v: 'y', z: T } }, masalar: { m: masa(1000, T + 5) } }); assert.equal(d.uye('a').bakiye, 1000); assert.equal(d.uye('b').bakiye, 0);
});

test('eski açık masa coin kilitlemez: 3 saatten eski, rakip beklenen masa ayrılmaz', () => {
  const S = 3 * 3600_000; const t = T + 10 * S;
  const masalar = { taze: { kurucu: 'a', bahis: 50, olusturma: t - S + 1 }, eski: { kurucu: 'a', bahis: 70, olusturma: t - S - 1 } };
  const kmasalar = { taze: { bahis: 20, z: t - 1000, oyuncu: { 0: { u: 'a' } } }, eski: { bahis: 40, z: t - S - 1, oyuncu: { 0: { u: 'a' } } } };
  assert.equal(ayrilan(masalar, 'a', kmasalar, t), 70);
});
