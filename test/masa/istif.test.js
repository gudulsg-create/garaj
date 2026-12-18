import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as I from '../../src/masa/istif.js';
import { kmasaOynat, TOPLU } from '../../src/masa/kmasa-mantik.js';

const kasa = (...s) => Array.from({ length: I.EN }, (_, x) => [...(s[x] ?? [])]);
test('istif: yük sırası herkese aynı, her 14 yükte bir vinç', () => {
  for (let n = 0; n < 60; n++) { assert.deepEqual(I.yuk('a', n), I.yuk('a', n)); assert.equal(I.yuk('a', n).m === I.VINC, n % 14 === 13); } const say = [0, 0, 0, 0]; for (let n = 0; n < 4000; n++) { const m = I.yuk('b', n).m; if (m < 4) say[m]++; } assert.ok(Math.min(...say) > 800);
  for (let x = 0; x < I.EN; x++) for (let d = 0; d < 4; d++) assert.deepEqual(I.coz(I.kodla(x, d)), [x, d]);
});
test('istif: aynı maldan 8 kutu sevk edilir, 7 kalır', () => {
  const a = I.yerlestir(kasa([0], [0], [0], [0]), { b: 2, m: 0 }, 4, 0); assert.equal(a.puan, 0); assert.equal(a.kasa.flat().length, 7);
  const b = I.yerlestir(a.kasa, { b: 0, m: 0 }, 0, 0); assert.equal(b.puan, 80); assert.equal(b.kasa.flat().length, 0);
  const c = I.yerlestir(a.kasa, { b: 4, m: 0 }, 0, 0); assert.equal(c.puan, 130 + 5 * 25); // 13 kutu
});
test('istif: üsttekiler iner, zincir katlanır', () => {
  // 0'lar gidince üstteki 1'ler yere iner, yandaki 1'lerle birleşip ikinci sevkiyat olur
  const r = I.yerlestir(kasa([0, 0, 1, 1], [0, 0, 1, 1], [0, 0, 1, 1], [0], [1, 1]), { b: 0, m: 0 }, 3, 0); assert.equal(r.adim.length, 1); assert.equal(r.kasa[0].length, 2);
  const z = I.yerlestir(kasa([1, 1], [1, 1], [0, 0, 1, 1], [0, 0, 1, 1], [0, 0], [0]), { b: 0, m: 0 }, 5, 0); assert.equal(z.adim.length, 2); assert.equal(z.adim[1].kat, 2); assert.equal(z.puan, 80 + 160); assert.equal(z.kasa.flat().length, 0);
});
test('istif: vinç altındaki malın hepsini kaldırır, yere konunca bir şey olmaz; taşan kasa oyunu bitirir', () => {
  const r = I.yerlestir(kasa([1, 2], [2], [1]), { b: 0, m: I.VINC }, 0, 0); assert.equal(r.kasa.flat().filter((m) => m === 2).length, 0); assert.equal(r.puan, 10); assert.equal(I.yerlestir(kasa(), { b: 0, m: I.VINC }, 3, 0).kasa.flat().length, 0);
  const dolu = Array.from({ length: I.BOY }, (_, i) => i % 2); assert.ok(I.yerlestir(kasa(dolu), { b: 0, m: 2 }, 0, 0).tasti); assert.throws(() => I.yerlestir(kasa(), { b: 2, m: 0 }, 5, 0));
});
const oyun = (tohum, adet) => { const o = I.istifBasla(); let l = ''; let t = 7; while (!o.bitti) { t = (t * 73 + 11) % 997; const d = t % 4; const x = t % (I.EN + 1 - I.genislik(I.kutular(I.yuk(tohum, o.n).b, d))); const c = I.kodla(x, d); I.istifKoy(o, tohum, adet, c); l += c; assert.ok(o.kasa.every((s) => s.length <= I.BOY)); } return [l, o]; };
test('istif masası: puan kayıttan hesaplanır, tekrar paket sayılmaz, en çok puan kazanır', () => {
  const m = { oyun: 'istif', bahis: 100, ek: 1, sure: 600, basla: { z: 1000 }, oyuncu: { 0: { u: 'a' }, 1: { u: 'b' } } }; const [l, o] = oyun('q|1000', 40); const h = [{ h: `y|0|${l.slice(0, 6)}`, u: 'a', z: 2000 }, { h: `y|0|${l.slice(0, 6)}`, u: 'a', z: 2100 }, { h: `y|6|${l.slice(6)}`, u: 'a', z: 3000 }];
  const s = kmasaOynat('q', m, h).s; assert.equal(s.oyuncu[0].puan, o.puan); assert.equal(s.oyuncu[0].n, l.length); assert.ok(s.oyuncu[0].bitti && !s.bitti && s.aktif[0]);
  const t = kmasaOynat('q', m, [...h, { h: 'x|0', u: 'a', z: 5000 }, { h: 'x|0', u: 'a', z: 1000 + TOPLU.istif * 1000 + 1 }]).s; assert.equal(t.bitti.neden, 'istif'); assert.equal(t.bitti.pay[0] + t.bitti.pay[1], 200);
  const k = kmasaOynat('q', m, [{ h: 'y|0|zz', u: 'a', z: 2000 }]); assert.equal(k.uyari[0].k, 'kural'); assert.deepEqual(k.s.bitti.kazanan, [1]); assert.deepEqual(kmasaOynat('q', m, [{ h: 'q', u: 'b', z: 2000 }]).s.bitti.pay, [200, 0]);
});
