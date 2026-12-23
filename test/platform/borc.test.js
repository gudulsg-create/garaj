import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { defter } from '../../src/platform/coin-mantik.js';
import { borcOzeti, borcDurumu, borcTutar } from '../../src/platform/borc-mantik.js';
import { turAdi, girisAdi } from '../../src/oyunlar/ucus/tur.js';
import { Benzetim } from './kural-benzetim.js';

const b = (ek = {}) => ({ a: 'x', v: 'y', n: 600, y: 'x', z: 100, ...ek });
const hesap = (borc, ek = {}) => { const d = defter({ borc, ...ek }); return { d, x: d.uye('x').bakiye, y: d.uye('y').bakiye, h: d.borc }; };

test('borç: onaylanınca coin el değiştirir, bekleyen ve reddedilen etkilemez', () => {
  let r = hesap({ i: b() }); assert.deepEqual([r.x, r.y], [1000, 1000]); r = hesap({ i: b({ red: 200 }) }); assert.deepEqual([r.x, r.y], [1000, 1000]);
  r = hesap({ i: b({ ok: 200 }) }); assert.deepEqual([r.x, r.y], [1600, 400]); assert.equal(r.h.i.kalan, 600); assert.equal(borcDurumu(b({ ok: 200 }), r.h.i), 'acik');
});
test('borç: verenin coini yetmezse geçersizdir, toplam coin hep aynı kalır', () => {
  let r = hesap({ i: b({ n: 1001, ok: 200 }) }); assert.deepEqual([r.x, r.y], [1000, 1000]); assert.equal(borcDurumu(b({ ok: 200 }), r.h.i), 'gecersiz');
  r = hesap({ i: b({ ok: 200 }), j: b({ ok: 201 }) }); assert.deepEqual([r.x, r.y], [1600, 400]); assert.equal(r.h.j.gecerli, false);
});
test('borç: parça parça ödenir, kalandan fazlası ve silindikten sonraki ödeme alınmaz', () => {
  let r = hesap({ i: b({ ok: 200, o: { p: { n: 250, z: 300 } } }) }); assert.deepEqual([r.x, r.y, r.h.i.kalan], [1350, 650, 350]);
  r = hesap({ i: b({ ok: 200, o: { p: { n: 250, z: 300 }, q: { n: 600, z: 301 } } }) }); assert.deepEqual([r.x, r.y, r.h.i.kalan], [1000, 1000, 0]); assert.equal(borcDurumu(b({ ok: 200 }), r.h.i), 'odendi');
  r = hesap({ i: b({ ok: 200, sil: 250, o: { p: { n: 250, z: 300 } } }) }); assert.deepEqual([r.x, r.y], [1600, 400]); assert.equal(borcDurumu(b({ ok: 200, sil: 250 }), r.h.i), 'silindi');
});
test('borç: özet her iki tarafa doğru listeyi verir', () => {
  const borc = { i: b(), j: b({ y: 'y' }), k: b({ ok: 200, n: 100 }), l: b({ red: 5 }), m: { ...b(), a: 'p', v: 'q', y: 'p' } }; const h = defter({ borc }).borc; const X = borcOzeti(borc, h, 'x'); const Y = borcOzeti(borc, h, 'y'); const id = (l) => l.map((q) => q.id);
  assert.deepEqual([id(X.giden), id(X.cevapla), id(X.borcum), id(X.alacak), id(X.biten)], [['i'], ['j'], ['k'], [], ['l']]); assert.deepEqual([id(Y.giden), id(Y.cevapla), id(Y.borcum), id(Y.alacak)], [['j'], ['i'], [], ['k']]); assert.deepEqual([X.toplamBorc, Y.toplamAlacak], [100, 100]);
  assert.deepEqual([borcTutar('1.000'), borcTutar('9'), borcTutar('5001'), borcTutar('-50'), borcTutar('3', 300, 1), borcTutar('301', 300, 1), borcTutar('1,5')], [1000, null, null, null, 3, null, null]);
});
test('kasa: oyuncuların uçuşlarda kaybettiği kadar artar, kazandığı kadar azalır; süren uçuş sayılmaz', () => {
  assert.equal(defter({}).kasaNet, 0); const a = 1798100000000; const son = a + 3600_000; const turlar = {}; const kasa = { x: {}, y: {} };
  for (let n = 1; n <= 40; n++) { const t = turAdi('yi', n); const z = a + n * 60_000; turlar[t] = { n, a: z, k: z + 6000 }; kasa.x[girisAdi(t, 1)] = { o: 'yi', t, b: 20, hedef: 0, z: z + 1 }; kasa.y[girisAdi(t, 1)] = { o: 'yi', t, b: 10, hedef: 150, z: z + 2 }; }
  const d = defter({ kasa, turlar, simdi: son }); assert.notEqual(d.kasaNet, 0); assert.equal(d.kasaNet, 2000 - d.uye('x').bakiye - d.uye('y').bakiye);
  const t = turAdi('yi', 1); const suren = defter({ kasa: { x: { [girisAdi(t, 1)]: kasa.x[girisAdi(t, 1)] } }, turlar: { [t]: turlar[t] }, simdi: turlar[t].k + 1 }); assert.equal(suren.kasaNet, 0); assert.equal(suren.uye('x').bakiye, 980);
});

const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8')); const TS = { '.sv': 'timestamp' };
const kur = () => new Benzetim(K, { uyeler: { a: { ad: 'A', yonetici: true }, b: { ad: 'B' }, c: { ad: 'C' } }, uidler: { ua: 'a', ub: 'b', uc: 'c' } });
const istek = (ek = {}) => ({ a: 'b', v: 'c', n: 500, y: 'b', z: TS, ...ek });
test('borç kuralı: istek, onay, ödeme, silme normal akışta çalışır', () => {
  const d = kur(); assert.ok(d.yaz('ub', 'borc/i', istek({ m: 'yarın veririm' }))); assert.ok(d.yaz('uc', 'borc/i/ok', TS)); assert.ok(d.yaz('ub', 'borc/i/o/p', { n: 200, z: TS })); assert.ok(d.yaz('uc', 'borc/i/sil', TS));
  assert.ok(d.yaz('uc', 'borc/j', istek({ y: 'c' }))); assert.ok(d.yaz('ub', 'borc/j/ok', TS)); assert.ok(d.yaz('ub', 'borc/k', istek())); assert.ok(d.yaz('ub', 'borc/k/red', TS)); assert.ok(d.yaz('ub', 'borc/l', istek())); assert.ok(d.yaz('uc', 'borc/l/red', TS));
});
test('borç kuralı: başkası adına yazılamaz, kendi isteğini onaylayamaz, kayıt değişmez', () => {
  const d = kur(); const hayir = (...x) => assert.equal(d.yaz(...x), false, JSON.stringify(x));
  hayir('ua', 'borc/i', istek()); hayir('ua', 'borc/i', istek({ y: 'a' })); hayir('ub', 'borc/i', istek({ v: 'b' })); hayir('ub', 'borc/i', istek({ v: 'yok' })); hayir('ub', 'borc/i', istek({ n: 5 })); hayir('ub', 'borc/i', istek({ n: 5001 })); hayir('ub', 'borc/i', istek({ n: 50.5 })); hayir('ub', 'borc/i', istek({ z: 5 }));
  hayir('ub', 'borc/i', istek({ ok: TS })); hayir('ub', 'borc/i', istek({ red: TS })); hayir('ub', 'borc/i', istek({ sil: TS })); hayir('ub', 'borc/i', istek({ o: { p: { n: 5, z: TS } } })); hayir('ub', 'borc/i', istek({ m: 'x'.repeat(61) })); hayir('ub', 'borc/i', istek({ fazla: 1 }));
  assert.ok(d.yaz('ub', 'borc/i', istek())); hayir('ub', 'borc/i', istek({ n: 900 })); hayir('ub', 'borc/i', null); hayir('ub', 'borc/i/n', 10); hayir('ub', 'borc/i/ok', TS); hayir('ua', 'borc/i/ok', TS); hayir('uc', 'borc/i/ok', 5); hayir('ua', 'borc/i/red', TS); hayir('ub', 'borc/i/o/p', { n: 5, z: TS }); hayir('uc', 'borc/i/sil', TS);
  assert.ok(d.yaz('uc', 'borc/i/ok', TS)); hayir('uc', 'borc/i/red', TS); hayir('ub', 'borc/i/red', TS); hayir('uc', 'borc/i/ok', TS); hayir('ub', 'borc/i/sil', TS); hayir('uc', 'borc/i/o/p', { n: 5, z: TS }); hayir('ub', 'borc/i/o/p', { n: -5, z: TS }); hayir('ub', 'borc/i/o/p', { n: 501, z: TS });
  assert.ok(d.yaz('ub', 'borc/i/o/p', { n: 5, z: TS })); hayir('ub', 'borc/i/o/p', { n: 6, z: TS }); hayir('ub', 'borc/i/o/p', null); assert.ok(d.yaz('uc', 'borc/i/sil', TS)); hayir('ub', 'borc/i/o/q', { n: 5, z: TS });
  assert.ok(d.yaz('ub', 'borc/r', istek())); assert.ok(d.yaz('uc', 'borc/r/red', TS)); hayir('uc', 'borc/r/ok', TS);
});
