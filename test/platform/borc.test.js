import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defter } from '../../src/platform/coin-mantik.js';
import { turAdi, girisAdi } from '../../src/oyunlar/ucus/tur.js';
import { Benzetim } from './kural-benzetim.js';

const b = (ek = {}) => ({ a: 'x', v: 'y', n: 600, y: 'x', z: 100, ...ek });
const hesap = (borc, ek = {}) => { const d = defter({ borc, ...ek }); return { d, x: d.uye('x').bakiye, y: d.uye('y').bakiye, h: d.borc }; };

test('borç: onaylanınca coin el değiştirir, bekleyen ve reddedilen etkilemez', () => {
  let r = hesap({ i: b() }); assert.deepEqual([r.x, r.y], [1000, 1000]); r = hesap({ i: b({ red: 200 }) }); assert.deepEqual([r.x, r.y], [1000, 1000]);
  r = hesap({ i: b({ ok: 200 }) }); assert.deepEqual([r.x, r.y], [1600, 400]); assert.equal(r.h.i.kalan, 600);
});
test('borç: verenin coini yetmezse geçersizdir, toplam coin hep aynı kalır', () => {
  let r = hesap({ i: b({ n: 1001, ok: 200 }) }); assert.deepEqual([r.x, r.y], [1000, 1000]);
  r = hesap({ i: b({ ok: 200 }), j: b({ ok: 201 }) }); assert.deepEqual([r.x, r.y], [1600, 400]); assert.equal(r.h.j.gecerli, false);
});
test('borç: parça parça ödenir, kalandan fazlası ve silindikten sonraki ödeme alınmaz', () => {
  let r = hesap({ i: b({ ok: 200, o: { p: { n: 250, z: 300 } } }) }); assert.deepEqual([r.x, r.y, r.h.i.kalan], [1350, 650, 350]);
  r = hesap({ i: b({ ok: 200, o: { p: { n: 250, z: 300 }, q: { n: 600, z: 301 } } }) }); assert.deepEqual([r.x, r.y, r.h.i.kalan], [1000, 1000, 0]);
  r = hesap({ i: b({ ok: 200, sil: 250, o: { p: { n: 250, z: 300 } } }) }); assert.deepEqual([r.x, r.y], [1600, 400]);
});
test('kasa: oyuncuların uçuşlarda kaybettiği kadar artar, kazandığı kadar azalır; süren uçuş sayılmaz', () => {
  assert.equal(defter({}).kasaNet, 0); const a = 1798100000000; const son = a + 3600_000; const turlar = {}; const kasa = { x: {}, y: {} };
  for (let n = 1; n <= 40; n++) { const t = turAdi('yi', n); const z = a + n * 60_000; turlar[t] = { n, a: z, k: z + 6000 }; kasa.x[girisAdi(t, 1)] = { o: 'yi', t, b: 20, hedef: 0, z: z + 1 }; kasa.y[girisAdi(t, 1)] = { o: 'yi', t, b: 10, hedef: 150, z: z + 2 }; }
  const d = defter({ kasa, turlar, simdi: son }); assert.notEqual(d.kasaNet, 0); assert.equal(d.kasaNet, 2000 - d.uye('x').bakiye - d.uye('y').bakiye);
  const t = turAdi('yi', 1); const suren = defter({ kasa: { x: { [girisAdi(t, 1)]: kasa.x[girisAdi(t, 1)] } }, turlar: { [t]: turlar[t] }, simdi: turlar[t].k + 1 }); assert.equal(suren.kasaNet, 0); assert.equal(suren.uye('x').bakiye, 980);
});

const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' };
const kur = () => new Benzetim(K, { uyeler: { a: { ad: 'A', yonetici: true }, b: { ad: 'B' }, c: { ad: 'C' } }, uidler: { ua: 'a', ub: 'b', uc: 'c' } });
test('borç kapalı: kimse yeni kayıt, onay ya da ödeme yazamaz', () => {
  const d = kur(); for (const u of ['ua', 'ub', 'uc', null]) for (const [p, v] of [['borc/i', { a: 'b', v: 'c', n: 500, y: 'b', z: TS }], ['borc/i/ok', TS], ['borc/i/red', TS], ['borc/i/o/p', { n: 5, z: TS }], ['borc', null]]) assert.equal(d.yaz(u, p, v), false, `${u} ${p}`);
});
