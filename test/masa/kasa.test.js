import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../src/masa/kasa-mantik.js';
import { defter } from '../../src/platform/coin-mantik.js';

const Z = Date.parse('2026-12-16T12:00:00+03:00');
test('slot: geri ödeme oranı hesapla ve denemeyle tutuyor', () => {
  let t = 0; const s = K.SEMBOLLER; for (const a of s) for (const b of s) for (const c of s) t += a[1] * b[1] * c[1] * K.slotKat([a[0], b[0], c[0]]);
  assert.ok(t / 8000 > 0.9 && t / 8000 < 0.93, `${t / 8000}`);
  let o = 0; for (let i = 0; i < 200000; i++) o += K.slotKat(K.slotCek('u', `i${i}`, Z + i * 13)); assert.ok(Math.abs(o / 200000 - t / 8000) < 0.04, `${o / 200000}`);
});
test('çekilişler birbirinden bağımsız (ki-kare)', () => {
  const N = 160000; const c = Array(400).fill(0); const ad = Object.fromEntries(K.SEMBOLLER.map(([a], i) => [a, i])); const p = K.SEMBOLLER.map(([, n]) => n / 20);
  for (let i = 0; i < N; i++) { const m = K.slotCek('serhat', `mx${i.toString(36)}`, Z + i * 7); c[ad[m[0]] * 25 + ad[m[1]] * 5 + ad[m[2]]]++; }
  let k = 0; for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let d = 0; d < 5; d++) { const e = N * p[a] * p[b] * p[d]; k += (c[a * 25 + b * 5 + d] - e) ** 2 / e; } assert.ok(k < 190, `${k}`); // 124 serbestlik, %0,01 sınırı ~190
});
test('rulet: her sayı eşit gelir, ödemeler doğru, kasanın payı 1/37', () => {
  const say = Array(37).fill(0); for (let i = 0; i < 37000; i++) say[K.ruletCevir('u', `r${i}`, Z + i)]++; assert.ok(Math.min(...say) > 850 && Math.max(...say) < 1150);
  for (const s of ['n0', 'n17', ...Object.keys(K.RULET_ADI)]) { let t = 0; for (let n = 0; n <= 36; n++) t += K.ruletKat(s, n); assert.equal(t, 36, s); }
  assert.equal(K.ruletKat('n37', 1), null); assert.equal(K.ruletKat('xx', 1), null); assert.equal(new Set(K.CARK).size, 37);
});
test('blackjack: el değeri ve oyun akışı', () => {
  assert.deepEqual([[0, 12], [0, 0], [0, 0, 8], [9, 9, 1], [0, 5, 9]].map(K.elDegeri), [21, 12, 21, 22, 17]);
  let odenen = 0; let biten = 0; const neden = new Set(); const N = 40000;
  for (let i = 0; i < N; i++) { const k = { o: 'bj', b: 100, z: Z + i, h: {} }; let s = K.bjOynat('u', `b${i}`, k); for (let n = 0; !s.bitti; n++) { k.h[n] = { k: K.elDegeri(s.ben) < 17 ? 'c' : 'k', z: Z + i + 1000 * (n + 1) }; s = K.bjOynat('u', `b${i}`, k); } biten++; neden.add(s.neden); odenen += s.kat; if (s.neden === 'kasa' || s.neden === 'kazandin') assert.ok(K.elDegeri(s.kasa) >= 17 && K.elDegeri(s.kasa) <= 21); }
  assert.equal(biten, N); assert.equal(neden.size, 6); assert.ok(odenen / N > 0.9 && odenen / N < 0.98, `${odenen / N}`);
});
const bul = (o, kosul, ek = {}) => { for (let i = 0; ; i++) { const k = { o, b: 100, z: Z, ...ek }; const s = K.kasaSonucu('u', `t${i}`, k); if (kosul(s)) return [`t${i}`, k, s]; } };
test('defter: kazanç, kayıp, açık el, ikiye katlama', () => {
  const [a, ka, sa] = bul('slot', (s) => s.odeme === 800); assert.deepEqual(defter({ kasa: { u: { [a]: ka } } }).uye('u'), { bakiye: 1700, oyunda: 0 }); assert.equal(sa.makara.length, 3);
  const [b, kb] = bul('bj', (s) => s.bitis === null); assert.deepEqual(defter({ kasa: { u: { [b]: kb } } }).uye('u'), { bakiye: 900, oyunda: 100 });
  const h = { 0: { k: 'd', z: Z + 50 } };
  const [c, kc] = bul('bj', (s) => s.el.cift && s.el.kat === 2, { h }); assert.equal(defter({ kasa: { u: { [c]: kc } } }).uye('u').bakiye, 1200);
  const [d, kd] = bul('bj', (s) => s.el.cift && s.el.kat === 0, { h }); assert.equal(defter({ kasa: { u: { [d]: kd } } }).uye('u').bakiye, 800);
});
test('defter: coini yetmeyen, bozuk ve günlük sınırı aşan oyun sayılmaz', () => {
  const [a, k] = bul('slot', (s) => s.odeme === 0, { b: 500 }); const l = { [a]: k }; l.x = { o: 'slot', b: 5000, z: Z + 1 }; l.y = { o: 'rulet', s: { n99: 50 }, z: Z + 1 }; assert.equal(defter({ kasa: { u: l } }).uye('u').bakiye, 500);
  const cok = {}; for (let i = 0; i < 280; i++) cok[`c${i}`] = { o: 'rulet', s: { kir: 10, siy: 10 }, z: Z + i }; assert.equal(Object.keys(defter({ kasa: { u: cok } }).kasa.u).length, K.GUNLUK_OYUN);
});
test('blackjack: ayırma', () => {
  assert.ok(K.ayrilir([7, 20]) && K.ayrilir([9, 12]) && !K.ayrilir([7, 8]) && !K.ayrilir([7, 20, 1]));
  const h = { a: { k: 'c', z: Z + 50 } }; const cift = (as) => bul('bj', (s) => s.el.ayri && (s.el.eller[0][0] % 13 === 0) === as && (as || s.el.aktif === 0), { h });
  const [id, k, s] = cift(false); assert.equal(s.bitis, null); assert.deepEqual(defter({ kasa: { u: { [id]: k } } }).uye('u'), { bakiye: 800, oyunda: 200 });
  const b = K.kasaSonucu('u', id, { ...k, h: { ...h, 0: { k: 'k', z: Z + 60 }, 1: { k: 'k', z: Z + 70 } } }); assert.ok(b.el.bitti); assert.equal(b.el.eller[0].length, 2);
  assert.equal(defter({ kasa: { u: { [id]: { ...k, h: { ...h, 0: { k: 'k', z: Z + 60 }, 1: { k: 'k', z: Z + 70 } } } } } }).uye('u').bakiye, 800 + 100 * (b.el.katlar[0] + b.el.katlar[1]));
  const as = cift(true)[2]; assert.ok(as.el.bitti && as.el.eller.every((e) => e.length === 2));
  // hamleden sonra yazılan ayırma ve eşit olmayan elde ayırma sayılmaz
  assert.ok(!K.bjOynat('u', id, { ...k, h: { 0: { k: 'c', z: Z + 10 }, a: { k: 'c', z: Z + 50 } } }).ayri); const [, , tek] = bul('bj', (x) => !K.ayrilir(x.el.ben) && x.el.n === 0 && !x.el.bitti, { h }); assert.ok(!tek.el.ayri);
  // coini yetmeyen ayıramaz: el kaybedilir, bakiye eksiye düşmez
  const b5 = { ...k, b: 500 }; const c = defter({ kasa: { u: { [id]: b5, son: { o: 'rulet', s: { n36: 500 }, z: Z + 20 } } } }).uye('u').bakiye; assert.ok(c >= 0);
});
test('blackjack: ayırmayla da kasa makul payla önde', () => {
  let ode = 0; let konan = 0; let ayri = 0;
  for (let i = 0; i < 60000; i++) { const k = { o: 'bj', b: 100, z: Z + i, h: {} }; let s = K.bjOynat('v', `s${i}`, k); if (!s.bitti && K.ayrilir(s.ben) && s.ben[0] % 13 < 9) { k.h.a = { k: 'c', z: Z + i + 500 }; s = K.bjOynat('v', `s${i}`, k); ayri++; } for (let n = 0; !s.bitti; n++) { assert.ok(n < 40); k.h[n] = { k: K.elDegeri(s.ben) < 17 ? 'c' : 'k', z: Z + i + 1000 * (n + 1) }; s = K.bjOynat('v', `s${i}`, k); } const c = s.ayri ? 2 : 1; konan += c; ode += s.kat * c; }
  assert.ok(ayri > 2500); assert.ok(ode / konan > 0.88 && ode / konan < 1, `${ode / konan}`);
});
