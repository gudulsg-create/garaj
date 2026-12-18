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
test('kasa: bahis sonradan değişmez, başkası adına oynanmaz, saat sunucunun', () => {
  const d = kur(); const h = (...x) => assert.equal(d.yaz(...x), false, x[1]); const slot = (ek = {}) => ({ o: 'slot', b: 50, z: TS, ...ek });
  assert.ok(d.yaz('ub', 'kasa/b/1', slot())); assert.ok(d.yaz('ub', 'kasa/b/2', { o: 'rulet', s: { n17: 10, kir: 50 }, z: TS })); assert.ok(d.yaz('ub', 'kasa/b/3', { o: 'bj', b: 10, z: TS })); assert.ok(d.yaz('ub', 'kasa/b/3/h/0', { k: 'c', z: TS })); assert.ok(d.yaz('ub', 'kasa/b/3/h/1', { k: 'k', z: TS }));
  h('ub', 'kasa/b/1', slot()); h('ub', 'kasa/b/1', null); h('ub', 'kasa/b/1/b', 10); h('ub', 'kasa/a/4', slot()); h('ub', 'kasa/b/4', slot({ z: 5 })); h('ub', 'kasa/b/4', slot({ b: 501 })); h('ub', 'kasa/b/4', slot({ b: 10.5 })); h('ub', 'kasa/b/4', slot({ odeme: 9 })); h('ub', 'kasa/b/4', { o: 'rulet', s: { n17: 9999 }, z: TS });
  h('ub', 'kasa/b/3/h/0', { k: 'k', z: TS }); h('ua', 'kasa/b/3/h/2', { k: 'k', z: TS }); h('ub', 'kasa/b/3/h/2', { k: 'x', z: TS }); h('ub', 'kasa/b/3/h/2', { k: 'c', z: 7 }); h('ub', 'kasa/b/1/h/0', { k: 'c', z: TS }); h('ub', 'kasa/b/5', { o: 'bj', b: 10, z: TS, h: { 0: { k: 'c', z: TS } } });
  assert.ok(d.oku('ua', 'kasa')); assert.equal(d.oku('ux', 'kasa'), false);
});
test('sohbet: kendi adına yazılır, değiştirilemez, yalnız yönetici siler', () => {
  const d = kur(); const m = (u, ek = {}) => ({ u, m: 'Selam', z: TS, ...ek }); const h = (...x) => assert.equal(d.yaz(...x), false, x[1]);
  assert.ok(d.yaz('ub', 'sohbet/salon/1', m('b'))); h('ub', 'sohbet/salon/2', m('a')); h('ux', 'sohbet/salon/2', m('b')); h('ub', 'sohbet/salon/2', m('b', { m: '' })); h('ub', 'sohbet/salon/2', m('b', { m: 'x'.repeat(201) })); h('ub', 'sohbet/salon/2', m('b', { z: 3 }));
  h('ub', 'sohbet/salon/1', m('b', { m: 'Başka' })); h('ua', 'sohbet/salon/1', m('a')); h('ub', 'sohbet/salon/1', null); assert.ok(d.yaz('ua', 'sohbet/salon/1', null)); assert.ok(d.oku('uc', 'sohbet/salon')); assert.equal(d.oku('ux', 'sohbet/salon'), false);
});
test('çok kişilik masa: oturma, dağıtım, gizli kartlar', () => {
  const d = kur(); const h = (...x) => assert.equal(d.yaz(...x), false, x[1]); const oku = (u, p, b) => assert.equal(d.oku(u, p), b, `${u} ${p}`); const ot = (u) => ({ u, z: TS });
  assert.ok(d.yaz('ua', 'kmasa/m', { oyun: 'batak', bahis: 50, sure: 120, ek: 1, kurucu: 'a', z: TS, oyuncu: { 0: ot('a') } }));
  h('ua', 'kmasa/n', { oyun: 'batak', bahis: 50, sure: 120, ek: 1, kurucu: 'a', z: TS, oyuncu: { 0: ot('b') } }); h('ub', 'kmasa/m/oyuncu/0', ot('b')); h('ub', 'kmasa/m/oyuncu/1', ot('c')); h('ub', 'kmasa/m/oyuncu/10', ot('b')); h('ub', 'kmasa/m/basla', { z: TS }); h('ua', 'kart/m/1', { d: 'a', z: TS, e: { 0: [1] } });
  assert.ok(d.yaz('ub', 'kmasa/m/oyuncu/1', ot('b'))); assert.ok(d.yaz('uc', 'kmasa/m/oyuncu/2', ot('c'))); h('ua', 'kmasa/m/oyuncu/2', null); assert.ok(d.yaz('uc', 'kmasa/m/oyuncu/2', null)); assert.ok(d.yaz('ub', 'kmasa/m/basla', { z: TS }));
  h('uc', 'kmasa/m/oyuncu/2', ot('c')); h('ub', 'kmasa/m/oyuncu/1', null); h('ua', 'kmasa/m/iptal', TS); h('uc', 'kart/m/1', { d: 'c', z: TS, e: { 0: [1] } }); h('ua', 'kmasa/m/bahis', 1);
  assert.ok(d.yaz('ua', 'kart/m/1', { d: 'a', z: TS, e: { 0: [5, 6], 1: [7, 8] }, p: [9, 10, 11] })); h('ub', 'kart/m/1', { d: 'b', z: TS, e: { 1: [1, 2] } }); h('ua', 'kart/m/1/e/0/0', 12);
  oku('ua', 'kart/m/1/e/0', true); oku('ub', 'kart/m/1/e/0', false); oku('uc', 'kart/m/1/e/1', false); oku('ub', 'kart/m/1/e/1', true); oku('ua', 'kart/m/1', false); oku('ua', 'kart/m', false); oku('ua', 'kart/m/1/e', false); oku('ua', 'kart/m/1/p', false); oku('ua', 'kart/m/1/p/0', false); oku('uc', 'kart/m/1/z', true);
  h('uc', 'kacek/m/1/0', 'c'); h('ua', 'kacek/m/1/0', 'b'); assert.ok(d.yaz('ua', 'kacek/m/1/0', 'a')); h('ub', 'kacek/m/1/0', 'b'); oku('ua', 'kart/m/1/p/0', true); oku('ub', 'kart/m/1/p/0', false); assert.ok(d.yaz('ub', 'kacek/m/1/1', '*')); oku('uc', 'kart/m/1/p/1', true);
  h('ub', 'acik/m/1/e/1/0', 8); h('ub', 'acik/m/1/e/0/0', 5); assert.ok(d.yaz('ub', 'acik/m/1/e/1/0', 7)); h('ub', 'acik/m/1/p/0', 9); h('ua', 'acik/m/1/p/0', 10); assert.ok(d.yaz('ua', 'acik/m/1/p/0', 9)); oku('uc', 'acik/m', true);
  assert.ok(d.yaz('ua', 'khamle/m/0', { h: 'p', u: 'a', z: TS })); h('ub', 'khamle/m/0', { h: 'p', u: 'b', z: TS }); h('uc', 'khamle/m/1', { h: 'p', u: 'c', z: TS }); h('ub', 'khamle/m/1', { h: 'p', u: 'a', z: TS });
  h('uc', 'kmasa/m/sonuc', { pay: { c: 100 }, neden: 'puan', yazan: 'c', z: TS }); assert.ok(d.yaz('ub', 'kmasa/m/sonuc', { pay: { a: 100 }, neden: 'puan', yazan: 'b', z: TS })); h('ub', 'kmasa/m/sonuc', { pay: { b: 100 }, neden: 'puan', yazan: 'b', z: TS }); h('ua', 'khamle/m/1', { h: 'p', u: 'a', z: TS });
});
test('haftanın 11’i ve logolar', () => {
  const d = kur(); const h = (...x) => assert.equal(d.yaz(...x), false, x[1]); const L = 'data:image/jpeg;base64,AAAA';
  assert.ok(d.yaz('ub', 'onbir/oy/h16/b', { k: 'x', z: TS })); assert.ok(d.yaz('ub', 'onbir/oy/h16/b', { k: 'y', z: TS })); h('ub', 'onbir/oy/h16/a', { k: 'x', z: TS }); h('ub', 'onbir/oy/h16/b', { k: 'x', z: 5 }); h('ub', 'onbir/oy/h16/b', null); h('ub', 'onbir/kadro/gs-x', { gizli: true }); assert.ok(d.yaz('ua', 'onbir/kadro/gs-x', { gizli: true })); assert.ok(d.yaz('ua', 'onbir/kadro/gs-x', null));
  h('ub', 'logolar/salon', L); h('ua', 'logolar/salon', 'http://x'); assert.ok(d.yaz('ua', 'logolar/salon', L)); assert.ok(d.yaz('ua', 'logolar/salon', null)); assert.ok(d.oku('ux', 'logolar')); assert.equal(d.oku('ux', 'onbir/oy'), false);
});

test('lobi çağrısı yalnız kurucudan, açık oda için ve sunucu zamanıyla kabul edilir', () => {
  const d = kur();
  assert.ok(d.yaz('ua', 'odalar/ABCD', { kurucu: 'a', durum: 'lobi', oyun: 'kapis' }));
  const c = { kimden: 'a', oyun: 'kapis', zaman: TS };
  assert.ok(!d.yaz('ub', 'cagrilar/ABCD', c));
  assert.ok(!d.yaz('ua', 'cagrilar/ABCD', { ...c, zaman: 1 }));
  assert.ok(!d.yaz('ua', 'cagrilar/ABCD', { ...c, oyun: 'baska' }));
  assert.ok(d.yaz('ua', 'cagrilar/ABCD', c));
  assert.ok(d.yaz('ua', 'odalar/ABCD/durum', 'oyun'));
  assert.ok(!d.yaz('ua', 'cagrilar/ABCD', c));
});

test('İrtifa: giriş sabit, yalnız sahibi sunucu saatiyle bir kez alabilir', () => {
  const d=kur(), p='kasa/a/ucus', z=1800000000000;
  const k={o:'irtifa',b:50,hedef:200,z:TS};
  for(const ek of [{b:11},{b:0},{hedef:999},{al:TS},{odeme:500},{z:1}]) assert.ok(!d.yaz('ua',p,{...k,...ek},z));
  assert.ok(d.yaz('ua',p,k,z));
  assert.ok(!d.yaz('ua',p+'/hedef',150,z+1));
  assert.ok(!d.yaz('ua',p+'/al',TS,z+100));
  assert.ok(!d.yaz('ub',p+'/al',TS,z+2000));
  assert.ok(!d.yaz('ua',p+'/al',z+1500,z+2000));
  assert.ok(d.yaz('ua',p+'/al',TS,z+2000));
  assert.ok(!d.yaz('ua',p+'/al',TS,z+2100));
});

test('Ortak uçuşta tek giriş, tek damga, geç giriş ve çift ödeme yok', () => {
  const d=kur(), t=1800000000000, id='u'+t, p='kasa/a/'+id, g='ucuslar/'+id;
  const k={o:'ucus',tur:t,z:TS,b:10,hedef:0};
  assert.ok(!d.yaz('ua',p+'x',k,t));
  assert.ok(d.yaz('ua',p,k,t+9000));
  assert.ok(!d.yaz('ua',p,k,t+9200));
  assert.ok(!d.yaz('ua',g,TS,t+9900));
  assert.ok(!d.yaz('ub','kasa/b/'+id,k,t+10000));
  assert.ok(!d.yaz('ub',g,TS,t+11000));
  assert.ok(d.yaz('ua',g,TS,t+11500));
  assert.ok(!d.yaz('ua',g,TS,t+12000));
  assert.ok(!d.yaz('ua',p+'/al',TS,t+13000));
  assert.ok(d.yaz('ua',p+'/al',TS,t+15000));
  assert.ok(!d.yaz('ua',p+'/al',TS,t+16000));
});
