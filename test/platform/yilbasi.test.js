import test from 'node:test';
import assert from 'node:assert/strict';
import { yilbasiHediyeleri, HEDIYE_AN, EN_AZ_HEDIYE, BUYUK_HEDIYE } from '../../src/platform/yilbasi-mantik.js';
import { defter } from '../../src/platform/coin-mantik.js';
import { gunNo } from '../../src/platform/gunluk-mantik.js';
import { sabitDuyuru } from '../../src/platform/duyuru-mantik.js';
import { paketYerleri } from '../../src/platform/yilbasi-uc.js';

const G = gunNo(HEDIYE_AN - 1); const U = Object.fromEntries(Array.from({ length: 17 }, (_, i) => [`u${i}`, { ad: `Üye ${i}` }]));
const girisler = (tohum = 0) => Object.fromEntries(Object.keys(U).map((u, i) => [u, { [G]: HEDIYE_AN - 3600_000 - i * 1234 - tohum }]));
test('her üyeye 1.000 ile 10.000 arası paket çıkar, 10.000 yalnız bir kişiye', () => {
  for (let t = 0; t < 300; t++) { const { pay, buyuk } = yilbasiHediyeleri(U, girisler(t * 7)); const l = Object.values(pay); assert.equal(l.length, 17); assert.ok(l.every((n) => n >= EN_AZ_HEDIYE && n <= BUYUK_HEDIYE && n % 100 === 0)); assert.equal(l.filter((n) => n === BUYUK_HEDIYE).length, 1); assert.equal(pay[buyuk], BUYUK_HEDIYE); }
});
test('büyük hediye herkese çıkabilir, kimse kayırılmaz', () => { const say = {}; for (let t = 0; t < 3400; t++) { const { buyuk } = yilbasiHediyeleri(U, girisler(t * 13)); say[buyuk] = (say[buyuk] ?? 0) + 1; } assert.equal(Object.keys(say).length, 17); assert.ok(Object.values(say).every((n) => n > 120 && n < 290), JSON.stringify(say)); });
test('kura yılbaşından sonraki girişlerden, uydurma günlerden ve yeni üyeden etkilenmez', () => {
  const a = yilbasiHediyeleri(U, girisler()); const g = girisler(); for (const u of Object.keys(g)) g[u][G + 1] = HEDIYE_AN + 5; g.u3[G + 9] = HEDIYE_AN - 50; assert.deepEqual(yilbasiHediyeleri(U, g), a);
  const y = yilbasiHediyeleri({ ...U, zz: { ad: 'Yeni' } }, { ...g, zz: { [G + 1]: HEDIYE_AN + 9 } }); assert.equal(y.buyuk, a.buyuk); assert.ok(y.pay.zz >= EN_AZ_HEDIYE && y.pay.zz < BUYUK_HEDIYE); assert.deepEqual({ ...y.pay, zz: 0 }, { ...a.pay, zz: 0 }); assert.deepEqual(yilbasiHediyeleri({}, {}), { pay: {}, buyuk: null });
});
test('coin yeni yıla girince bir kez hesaba geçer, dökümde ayrı kaynaktır', () => {
  const g = girisler(); const { pay } = yilbasiHediyeleri(U, g); const d = (simdi) => defter({ uyeler: U, gunluk: g, simdi, dokum: 'u4' }); const once = d(HEDIYE_AN - 1); const sonra = d(HEDIYE_AN); assert.equal(sonra.uye('u4').bakiye - once.uye('u4').bakiye, pay.u4); assert.deepEqual(sonra.satir.filter((x) => x.t === 'yilbasi').map((x) => x.n), [pay.u4]); assert.equal(d(HEDIYE_AN + 9e9).uye('u4').bakiye, sonra.uye('u4').bakiye);
});
test('duyuru yılbaşı gecesi hediyeyi haber verir; paketler üst üste binmez', () => {
  assert.equal(sabitDuyuru(HEDIYE_AN - 1000).href, '#hediye'); assert.match(sabitDuyuru(HEDIYE_AN).baslik, /Paketini aç/); assert.equal(sabitDuyuru(Date.parse('2027-01-03T00:00:00+03:00')).id, 'lig-1-antrenman'); assert.equal(sabitDuyuru(Date.parse('2027-01-04T18:00:00+03:00')).id, 'lig-1-kupa');
  const l = paketYerleri(24); for (const [i, a] of l.entries()) for (const b of l.slice(i + 1)) assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 0.5, `${JSON.stringify(a)} ${JSON.stringify(b)}`); assert.equal(paketYerleri(40).length, 40);
});
