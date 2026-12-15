import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Benzetim } from './kural-benzetim.js';

const K = JSON.parse(readFileSync(new URL('../../firebase/database.rules.json', import.meta.url), 'utf8'));
const TS = { '.sv': 'timestamp' };
const kur = () => new Benzetim(K, { uyeler: { a: { ad: 'A', yonetici: true }, b: { ad: 'B' }, c: { ad: 'C' } }, uidler: { ua: 'a', ub: 'b', uc: 'c' } });
const masa = (ek = {}) => ({ oyun: 'dama', bahis: 100, sure: 600, kurucu: 'a', olusturma: TS, ...ek });
const otur = (u) => ({ uye: u, zaman: TS });

test('masa: açma, oturma, hamle, sonuç normal akışta çalışır', () => {
  const d = kur();
  assert.ok(d.yaz('ua', 'masalar/m', masa())); assert.ok(d.yaz('ub', 'masalar/m/katilim', otur('b')));
  assert.ok(d.yaz('ua', 'hamleler/m/0', { h: 'a3-a4', u: 'a', z: TS })); assert.ok(d.yaz('ub', 'hamleler/m/1', { h: 'a6-a5', u: 'b', z: TS }));
  assert.ok(d.yaz('ub', 'masalar/m/teklif/b', 2)); assert.ok(d.yaz('ua', 'masalar/m/sonuc', { kazanan: 'berabere', neden: 'anlasma', yazan: 'a', zaman: TS }));
  assert.ok(d.yaz('ua', 'masalar/n', masa())); assert.ok(d.yaz('ua', 'masalar/n/iptal', TS));
});
test('masa: başkası adına iş yapılamaz, kayıt değiştirilemez', () => {
  const d = kur(); const hayir = (...x) => assert.equal(d.yaz(...x), false, x[1]);
  hayir('ub', 'masalar/m', masa()); hayir('ux', 'masalar/m', masa()); hayir(null, 'masalar/m', masa()); hayir('ua', 'masalar/m', masa({ bahis: -5 })); hayir('ua', 'masalar/m', masa({ bahis: 1.5 })); hayir('ua', 'masalar/m', masa({ katilim: otur('b') })); hayir('ua', 'masalar/m', masa({ sonuc: { kazanan: 'a', neden: 'mat', yazan: 'a', zaman: TS } })); hayir('ua', 'masalar/m', masa({ olusturma: 5 }));
  d.yaz('ua', 'masalar/m', masa());
  hayir('ua', 'masalar/m', masa({ bahis: 900 })); hayir('ua', 'masalar/m', null); hayir('ub', 'masalar/m/bahis', 900); hayir('ua', 'masalar/m/bahis', 1);
  hayir('ua', 'masalar/m/katilim', otur('a')); hayir('uc', 'masalar/m/katilim', otur('b')); hayir('ub', 'masalar/m/katilim', { uye: 'b', zaman: 5 }); hayir('ub', 'masalar/m/iptal', TS); hayir('ua', 'masalar/m/sonuc', { kazanan: 'a', neden: 'mat', yazan: 'a', zaman: TS }); hayir('ua', 'hamleler/m/0', { h: 'x', u: 'a', z: TS });
  d.yaz('ub', 'masalar/m/katilim', otur('b'));
  hayir('uc', 'masalar/m/katilim', otur('c')); hayir('ua', 'masalar/m/iptal', TS); hayir('uc', 'hamleler/m/0', { h: 'x', u: 'c', z: TS }); hayir('ua', 'hamleler/m/0', { h: 'x', u: 'b', z: TS }); hayir('ua', 'hamleler/m/0', { h: 'x', u: 'a', z: 5 }); hayir('uc', 'masalar/m/sonuc', { kazanan: 'a', neden: 'mat', yazan: 'c', zaman: TS }); hayir('ua', 'masalar/m/sonuc', { kazanan: 'c', neden: 'mat', yazan: 'a', zaman: TS }); hayir('ua', 'masalar/m/teklif/b', 1);
  d.yaz('ua', 'hamleler/m/0', { h: 'x', u: 'a', z: TS }); hayir('ua', 'hamleler/m/0', { h: 'y', u: 'a', z: TS }); hayir('ua', 'hamleler/m/0', null);
  d.yaz('ub', 'masalar/m/sonuc', { kazanan: 'a', neden: 'cekildi', yazan: 'b', zaman: TS }); hayir('ub', 'masalar/m/sonuc', { kazanan: 'b', neden: 'mat', yazan: 'b', zaman: TS }); hayir('ub', 'hamleler/m/1', { h: 'x', u: 'b', z: TS });
});
test('günlük coin: yalnız kendine, günde bir, sunucu saatiyle', () => {
  const d = kur(); assert.ok(d.yaz('ua', 'coin/gunluk/a/20803', TS));
  for (const x of [['ua', 'coin/gunluk/a/20803', TS], ['ua', 'coin/gunluk/b/20803', TS], ['ub', 'coin/gunluk/b/20803', 12345], ['ub', 'coin/gunluk/b/abc', TS]]) assert.equal(d.yaz(...x), false);
});
test('iddaa kuponu ve yönetici girişi; eski kurallar bozulmadı', () => {
  const d = kur(); const k = (ek = {}) => ({ yatir: 50, zaman: TS, sec: { 317919: { s: 'MS1', o: 1.58 } }, ...ek });
  assert.ok(d.yaz('ub', 'iddaa/kuponlar/h16/b/x', k()));
  for (const x of [['ub', 'iddaa/kuponlar/h16/b/x', k()], ['ub', 'iddaa/kuponlar/h16/b/x', null], ['ub', 'iddaa/kuponlar/h16/a/y', k()], ['ub', 'iddaa/kuponlar/h16/b/y', k({ zaman: 5 })], ['ub', 'iddaa/kuponlar/h16/b/y', k({ yatir: 5 })], ['ub', 'iddaa/yonetim/1', { skor: { ev: 1, dep: 0 } }]]) assert.equal(d.yaz(...x), false);
  assert.ok(d.yaz('ua', 'iddaa/yonetim/1', { skor: { ev: 1, dep: 0 } })); assert.ok(d.yaz('ub', 'tahminler/1/b', { sonuc: 'X' })); assert.equal(d.yaz('ub', 'uyeler/b', { yonetici: true }), false);
  for (const p of ['masalar', 'hamleler/m', 'coin/gunluk', 'iddaa/kuponlar', 'iddaa/yonetim', 'tahminler']) { assert.ok(d.oku('ub', p), p); assert.equal(d.oku('ux', p), false, p); }
});
