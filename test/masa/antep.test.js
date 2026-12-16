import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as N from '../../src/masa/antep.js';
import { kmasaOynat } from '../../src/masa/kmasa-mantik.js';

const kur = (n = 3, ek = 8) => N.antepKur({ n, ilk: 0, bahis: 100, ek, tohum: 'x' });
const koy = (s, faz, ek = {}) => Object.assign(s, { faz, devir: null }, ek);
test('antep: 24 durak, 4 gruptan dörder mekân', () => {
  assert.equal(N.DURAK.length, 24); assert.equal(N.MEKAN.length, 16); for (const g of [0, 1, 2, 3]) assert.equal(N.MEKAN.filter((i) => N.DURAK[i].grup === g).length, 4); assert.equal(new Set(N.MEKAN.map((i) => N.DURAK[i].ad)).size, 16);
});
test('antep: zar seçimi, satın alma, hesap, zincir ve devralma', () => {
  const s = koy(kur(), 'sec', { zar: [1, 3] }); N.antepUygula(s, 0, 'g|0', null, 5); assert.equal(s.yerim[0], 1); assert.equal(s.faz, 'is'); N.antepUygula(s, 0, 'al', null, 6); assert.deepEqual(s.yer[1], { o: 0, k: 0 }); assert.equal(s.para[0], 880);
  N.antepUygula(s, 0, 'i|1', null, 7); assert.equal(s.yer[1].k, 1); assert.equal(s.sira, 1, 'yapacak iş kalmayınca sıra geçer');
  const u = N.ucret(s, 1); s.yer[7] = { o: 0, k: 0 }; assert.ok(N.ucret(s, 1) > u); const h = N.ucret(s, 1); const once = [...s.para];
  koy(s, 'sec', { zar: [1, 4] }); N.antepUygula(s, 1, 'g|0', null, 8); assert.equal(s.para[1], once[1] - h); assert.equal(s.para[0], once[0] + h); assert.equal(s.devir, 1); const f = N.devirFiyati(s, 1); N.antepUygula(s, 1, 'dv', null, 9); assert.equal(s.yer[1].o, 1); assert.equal(s.para[0], once[0] + h + f);
  s.yer[1].k = 3; koy(s, 'sec', { zar: [1, 4], sira: 2 }); N.antepUygula(s, 2, 'g|0', null, 10); assert.notEqual(s.devir, 1, '3 yıldızlı devralınamaz');
});
test('antep: parası yetmeyen mekân bırakır, para eksiye düşmez', () => {
  const s = koy(kur(), 'sec', { zar: [1, 2] }); s.yer = { 1: { o: 1, k: 3 }, 7: { o: 0, k: 0 }, 8: { o: 0, k: 0 } }; s.para[0] = 10; N.antepUygula(s, 0, 'g|0', null, 5); assert.ok(s.para[0] >= 0); assert.ok(!s.yer[7]); assert.ok(s.para[1] > 1020);
});
test('antep: kural dışı hamleler reddedilir', () => {
  const s = kur(); for (const h of ['g|0', 'al', 'b', 'c|3', 'x']) assert.throws(() => N.antepUygula(s, 0, h, null, 1)); assert.throws(() => N.antepUygula(s, 1, 'z', null, 1));
  koy(s, 'sec', { zar: [2, 2] }); for (const h of ['g|3', 'g|-1', 'g|x', 'z']) assert.throws(() => N.antepUygula(s, 0, h, null, 1)); koy(s, 'tramvay'); for (const h of ['c|15', 'c|99', 'c|x', 'b']) assert.throws(() => N.antepUygula(s, 0, h, null, 1));
});
test('antep: süre dolunca sıra tamamlanır, 3 kez kaçıran kalkar; oyun hep biter, coin korunur', () => {
  const m = { oyun: 'antep', bahis: 100, ek: 8, sure: 60, basla: { z: 1000 }, oyuncu: Object.fromEntries([0, 1, 2].map((i) => [i, { u: `u${i}` }])) };
  const ilk = kmasaOynat('a', m, [], {}, {}).s.sira; const g = (d, z) => ({ h: `o|${d}`, u: `u${(d + 1) % 3}`, z }); assert.equal(kmasaOynat('a', m, [g(ilk, 5000)], {}, {}).s.sira, ilk);
  const b = kmasaOynat('a', m, [g(ilk, 62000), g(ilk, 62500)], {}, {}); assert.equal(b.s.sira, (ilk + 1) % 3); assert.equal(b.uyari[0].k, 'gec'); assert.ok(b.s.aktif.every(Boolean));
  let z = 1000; const h = []; for (let t = 0; t < 60; t++) { const o = kmasaOynat('a', m, h, {}, {}); if (o.s.bitti) break; h.push(g(o.s.sira, (z += 61000))); } const c = kmasaOynat('a', m, h, {}, {}); assert.equal(c.s.bitti.neden, 'kalan'); assert.equal(c.s.bitti.pay.reduce((x, y) => x + y, 0), 300);
});
test('antep: rastgele oyunlar kilitlenmeden biter, en zengin kazanır', () => {
  for (let t = 0; t < 400; t++) {
    const n = 2 + (t % 5); const s = N.antepKur({ n, ilk: t % n, bahis: 50, ek: 8, tohum: `t${t}` }); let z = t * 1e6; let a = 0;
    while (!s.bitti) { const o = s.sira; assert.ok(++a < 2000); const x = N.isler(s, o); const l = { zar: ['z'], sec: ['g|0', 'g|1', 'g|2'], tramvay: ['c|0', 'c|20', 'c|9'], is: ['b', ...(x.al ? ['al'] : []), ...(x.devir ? ['dv'] : []), ...x.yildiz.map((i) => `i|${i}`)] }[s.faz]; z += 997; if (z % 211 === 0 && s.aktif.filter(Boolean).length > 2) N.antepDus(s, o); else N.antepUygula(s, o, l[z % l.length], null, z); assert.ok(s.para.every((p) => Number.isInteger(p) && p >= 0)); }
    assert.equal(s.bitti.pay.reduce((x, y) => x + y, 0), n * 50); if (s.bitti.neden === 'zengin') { const v = s.aktif.map((q, i) => (q ? N.servet(s, i) : -1)); assert.equal(v[s.bitti.kazanan[0]], Math.max(...v)); }
  }
});
